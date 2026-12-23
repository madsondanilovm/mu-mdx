// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using Npgsql;

/// <summary>A purchase as "Minhas compras" lists it.</summary>
internal sealed record ShopPurchase(long Id, string Product, int Price, DateTime At, bool Delivered, DateTime? Until);

/// <summary>What the owner changed about a product.</summary>
internal sealed record ShopChange(int Price, int Daily, string Tag, bool OnSale);

/// <summary>The shop's books: MD Coins, purchases, rentals, VIP, Pix orders and the owner's prices. Every coin moves with a line in `coin_log`.</summary>
internal static class ShopStore
{
    private const string Today = "(now() AT TIME ZONE 'America/Sao_Paulo')::date";
    private static readonly SemaphoreSlim Gate = new(1);
    private static bool ready;

    public static async ValueTask<NpgsqlConnection> OpenAsync()
    {
        var db = await MdxDb.OpenAsync().ConfigureAwait(false);
        if (Volatile.Read(ref ready))
        {
            return db;
        }

        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (!ready)
            {
                await db.RunAsync("""
                    CREATE SCHEMA IF NOT EXISTS mu_plugins;
                    CREATE TABLE IF NOT EXISTS mu_plugins.coin_wallet (account_id uuid PRIMARY KEY, coins bigint NOT NULL DEFAULT 0 CHECK (coins >= 0));
                    CREATE TABLE IF NOT EXISTS mu_plugins.coin_log (
                        id bigserial PRIMARY KEY, account_id uuid NOT NULL, amount bigint NOT NULL, reason text NOT NULL, detail text NOT NULL DEFAULT '', at timestamptz NOT NULL DEFAULT now());
                    CREATE TABLE IF NOT EXISTS mu_plugins.shop_purchase (
                        id bigserial PRIMARY KEY, account_id uuid NOT NULL, product text NOT NULL, price integer NOT NULL,
                        at timestamptz NOT NULL DEFAULT now(), day date NOT NULL, delivered boolean NOT NULL DEFAULT false, item_id uuid, until timestamptz);
                    CREATE INDEX IF NOT EXISTS shop_purchase_account ON mu_plugins.shop_purchase(account_id, day);
                    CREATE INDEX IF NOT EXISTS shop_purchase_until ON mu_plugins.shop_purchase(until) WHERE item_id IS NOT NULL AND until IS NOT NULL;
                    CREATE TABLE IF NOT EXISTS mu_plugins.shop_price (
                        product text PRIMARY KEY, price integer NOT NULL CHECK (price >= 0), daily integer NOT NULL, tag text NOT NULL, on_sale boolean NOT NULL);
                    CREATE TABLE IF NOT EXISTS mu_plugins.vip (account_id uuid PRIMARY KEY, until timestamptz NOT NULL);
                    CREATE TABLE IF NOT EXISTS mu_plugins.pix_order (
                        id text PRIMARY KEY, account_id uuid NOT NULL, coins integer NOT NULL, cents integer NOT NULL, status text NOT NULL DEFAULT 'pending',
                        at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz);
                    """).ConfigureAwait(false);
                Volatile.Write(ref ready, true);
            }

            return db;
        }
        catch
        {
            await db.DisposeAsync().ConfigureAwait(false);
            throw;
        }
        finally
        {
            Gate.Release();
        }
    }

    public static ValueTask<long> CoinsAsync(NpgsqlConnection db, Guid account) =>
        db.OneAsync<long>("SELECT coins FROM mu_plugins.coin_wallet WHERE account_id=@a", ("a", account));

    public static ValueTask<DateTime> VipUntilAsync(NpgsqlConnection db, Guid account) =>
        db.OneAsync<DateTime>("SELECT until FROM mu_plugins.vip WHERE account_id=@a AND until > now()", ("a", account));

    /// <summary>How many of each product the account took today, Brazilian time.</summary>
    public static async ValueTask<Dictionary<string, int>> TakenTodayAsync(NpgsqlConnection db, Guid account) =>
        (await db.ListAsync($"SELECT product, count(*)::int FROM mu_plugins.shop_purchase WHERE account_id=@a AND day={Today} GROUP BY product",
            r => KeyValuePair.Create(r.GetString(0), r.GetInt32(1)), ("a", account)).ConfigureAwait(false)).ToDictionary();

    public static async ValueTask<Dictionary<string, ShopChange>> ChangesAsync(NpgsqlConnection db) =>
        (await db.ListAsync("SELECT product, price, daily, tag, on_sale FROM mu_plugins.shop_price",
            r => KeyValuePair.Create(r.GetString(0), new ShopChange(r.GetInt32(1), r.GetInt32(2), r.GetString(3), r.GetBoolean(4)))).ConfigureAwait(false)).ToDictionary();

    public static ValueTask<int> ChangeAsync(NpgsqlConnection db, string product, ShopChange change) => db.RunAsync("""
        INSERT INTO mu_plugins.shop_price(product, price, daily, tag, on_sale) VALUES (@p,@c,@d,@t,@s)
        ON CONFLICT (product) DO UPDATE SET price=EXCLUDED.price, daily=EXCLUDED.daily, tag=EXCLUDED.tag, on_sale=EXCLUDED.on_sale
        """, ("p", product), ("c", change.Price), ("d", change.Daily), ("t", change.Tag), ("s", change.OnSale));

    /// <summary>Takes the coins and writes the purchases, all or nothing. Empty with the reason when it cannot be.</summary>
    public static async ValueTask<(List<long> Ids, string Error)> BuyAsync(NpgsqlConnection db, Guid account, ShopProduct product, int count, bool infinite)
    {
        await using var transaction = await db.BeginTransactionAsync().ConfigureAwait(false);

        // The wallet row is the lock: two purchases of one account wait for each other.
        await LockAsync(db, account).ConfigureAwait(false);
        if (product.Daily > 0)
        {
            var taken = await db.OneAsync<long>($"SELECT count(*) FROM mu_plugins.shop_purchase WHERE account_id=@a AND product=@p AND day={Today}", ("a", account), ("p", product.Id)).ConfigureAwait(false);
            if (taken + count > product.Daily)
            {
                return ([], "daily");
            }
        }

        var total = (long)product.Price * count;
        if (!infinite && total > 0 && !await TakeAsync(db, account, total, "buy", product.Id).ConfigureAwait(false))
        {
            return ([], "coins");
        }

        var ids = await db.ListAsync($"INSERT INTO mu_plugins.shop_purchase(account_id, product, price, day) SELECT @a,@p,@c,{Today} FROM generate_series(1,@n) RETURNING id",
            r => r.GetInt64(0), ("a", account), ("p", product.Id), ("c", product.Price), ("n", count)).ConfigureAwait(false);
        await transaction.CommitAsync().ConfigureAwait(false);
        return (ids, string.Empty);
    }

    /// <summary>Marks it handed over before it is, so that no crash can hand it over twice. False when it already was.</summary>
    public static async ValueTask<bool> ClaimAsync(NpgsqlConnection db, Guid account, long purchase) =>
        await db.RunAsync("UPDATE mu_plugins.shop_purchase SET delivered=true WHERE id=@i AND account_id=@a AND NOT delivered", ("i", purchase), ("a", account)).ConfigureAwait(false) == 1;

    public static ValueTask<int> UnclaimAsync(NpgsqlConnection db, long purchase) =>
        db.RunAsync("UPDATE mu_plugins.shop_purchase SET delivered=false, item_id=NULL, until=NULL WHERE id=@i", ("i", purchase));

    public static ValueTask<int> RentAsync(NpgsqlConnection db, long purchase, Guid item, int days) =>
        db.RunAsync("UPDATE mu_plugins.shop_purchase SET item_id=@g, until=now() + make_interval(days => @d) WHERE id=@i", ("i", purchase), ("g", item), ("d", days));

    public static async ValueTask<string?> ProductOfAsync(NpgsqlConnection db, Guid account, long purchase) =>
        await db.OneAsync<string>("SELECT product FROM mu_plugins.shop_purchase WHERE id=@i AND account_id=@a AND NOT delivered", ("i", purchase), ("a", account)).ConfigureAwait(false);

    public static ValueTask<List<ShopPurchase>> PurchasesAsync(NpgsqlConnection db, Guid account) => db.ListAsync("""
        SELECT id, product, price, at, delivered, until FROM mu_plugins.shop_purchase WHERE account_id=@a ORDER BY delivered, id DESC LIMIT 60
        """, r => new ShopPurchase(r.GetInt64(0), r.GetString(1), r.GetInt32(2), r.GetDateTime(3), r.GetBoolean(4), r.IsDBNull(5) ? null : r.GetDateTime(5)), ("a", account));

    /// <summary>A VIP bought while one runs is added to its end.</summary>
    public static ValueTask<int> AddVipAsync(NpgsqlConnection db, Guid account, int days) => db.RunAsync("""
        INSERT INTO mu_plugins.vip(account_id, until) VALUES (@a, now() + make_interval(days => @d))
        ON CONFLICT (account_id) DO UPDATE SET until = GREATEST(vip.until, now()) + make_interval(days => @d)
        """, ("a", account), ("d", days));

    /// <summary>The items whose rent ran out and that nobody has handed back yet.</summary>
    public static async ValueTask<HashSet<Guid>> ExpiredAsync(NpgsqlConnection db) =>
        (await db.ListAsync("SELECT item_id FROM mu_plugins.shop_purchase WHERE item_id IS NOT NULL AND until < now()", r => r.GetGuid(0)).ConfigureAwait(false)).ToHashSet();

    public static ValueTask<int> ReturnedAsync(NpgsqlConnection db, Guid item) =>
        db.RunAsync("UPDATE mu_plugins.shop_purchase SET item_id=NULL WHERE item_id=@g", ("g", item));

    /// <summary>The account behind a character's name: the exact one, or the only one that differs just in case. Never a bot's.</summary>
    public static async ValueTask<(Guid Account, string Name)?> FindAsync(NpgsqlConnection db, string name)
    {
        var found = await db.ListAsync("""
            SELECT c."AccountId", c."Name" FROM data."Character" c JOIN data."Account" a ON a."Id" = c."AccountId"
            WHERE lower(c."Name") = lower(@n) AND NOT a."IsBot"
            """, r => (Account: r.GetGuid(0), Name: r.GetString(1)), ("n", name)).ConfigureAwait(false);
        var exact = found.Where(f => f.Name == name).ToList();
        return exact.Count == 1 ? exact[0] : found.Count == 1 ? found[0] : null;
    }

    public static async ValueTask<bool> SendAsync(NpgsqlConnection db, Guid from, string fromName, Guid to, string toName, long amount, bool infinite)
    {
        await using var transaction = await db.BeginTransactionAsync().ConfigureAwait(false);

        // Always in the same order, so that two who send to each other cannot lock each other out.
        foreach (var account in new[] { from, to }.Order())
        {
            await LockAsync(db, account).ConfigureAwait(false);
        }

        if (!infinite && !await TakeAsync(db, from, amount, "sent", toName).ConfigureAwait(false))
        {
            return false;
        }

        await GiveAsync(db, to, amount, "received", fromName).ConfigureAwait(false);
        await transaction.CommitAsync().ConfigureAwait(false);
        return true;
    }

    public static ValueTask<int> OrderAsync(NpgsqlConnection db, string id, Guid account, int coins, int cents) =>
        db.RunAsync("INSERT INTO mu_plugins.pix_order(id, account_id, coins, cents) VALUES (@i,@a,@c,@v)", ("i", id), ("a", account), ("c", coins), ("v", cents));

    /// <summary>Charges to ask about: the fresh ones each time, the older ones (up to two days) every tenth.</summary>
    public static ValueTask<List<(string Id, Guid Account, int Coins)>> OpenOrdersAsync(NpgsqlConnection db, bool old) => db.ListAsync($"""
        SELECT id, account_id, coins FROM mu_plugins.pix_order WHERE status='pending' AND at > now() - interval '{(old ? "2 days" : "30 minutes")}' ORDER BY at DESC LIMIT 50
        """, r => (r.GetString(0), r.GetGuid(1), r.GetInt32(2)));

    public static ValueTask<long> OrdersTodayAsync(NpgsqlConnection db, Guid account) =>
        db.OneAsync<long>("SELECT count(*) FROM mu_plugins.pix_order WHERE account_id=@a AND status='pending' AND at > now() - interval '1 hour'", ("a", account));

    public static ValueTask<int> CloseOrderAsync(NpgsqlConnection db, string id) =>
        db.RunAsync("UPDATE mu_plugins.pix_order SET status='expired' WHERE id=@i AND status='pending'", ("i", id));

    /// <summary>Credits a paid charge, once.</summary>
    public static async ValueTask<bool> PaidAsync(NpgsqlConnection db, string id, Guid account, int coins)
    {
        await using var transaction = await db.BeginTransactionAsync().ConfigureAwait(false);
        if (await db.RunAsync("UPDATE mu_plugins.pix_order SET status='paid', paid_at=now() WHERE id=@i AND status='pending'", ("i", id)).ConfigureAwait(false) != 1)
        {
            return false;
        }

        await LockAsync(db, account).ConfigureAwait(false);
        await GiveAsync(db, account, coins, "pix", id).ConfigureAwait(false);
        await transaction.CommitAsync().ConfigureAwait(false);
        return true;
    }

    private static async ValueTask LockAsync(NpgsqlConnection db, Guid account)
    {
        await db.RunAsync("INSERT INTO mu_plugins.coin_wallet(account_id) VALUES (@a) ON CONFLICT DO NOTHING", ("a", account)).ConfigureAwait(false);
        await db.OneAsync<long>("SELECT coins FROM mu_plugins.coin_wallet WHERE account_id=@a FOR UPDATE", ("a", account)).ConfigureAwait(false);
    }

    private static async ValueTask<bool> TakeAsync(NpgsqlConnection db, Guid account, long amount, string reason, string detail)
    {
        if (await db.RunAsync("UPDATE mu_plugins.coin_wallet SET coins = coins - @n WHERE account_id=@a AND coins >= @n", ("a", account), ("n", amount)).ConfigureAwait(false) != 1)
        {
            return false;
        }

        await LogAsync(db, account, -amount, reason, detail).ConfigureAwait(false);
        return true;
    }

    private static async ValueTask GiveAsync(NpgsqlConnection db, Guid account, long amount, string reason, string detail)
    {
        await db.RunAsync("UPDATE mu_plugins.coin_wallet SET coins = coins + @n WHERE account_id=@a", ("a", account), ("n", amount)).ConfigureAwait(false);
        await LogAsync(db, account, amount, reason, detail).ConfigureAwait(false);
    }

    private static ValueTask<int> LogAsync(NpgsqlConnection db, Guid account, long amount, string reason, string detail) =>
        db.RunAsync("INSERT INTO mu_plugins.coin_log(account_id, amount, reason, detail) VALUES (@a,@n,@r,@d)", ("a", account), ("n", amount), ("r", reason), ("d", detail));
}
