// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using MUnique.OpenMU.GameLogic.MdxMaster;
using Npgsql;

/// <summary>A purchase as "Minhas compras" lists it.</summary>
internal sealed record ShopPurchase(long Id, string Product, string Build, int Price, bool Masters, DateTime At, bool Delivered, DateTime? Until);

/// <summary>What the owner changed about a product; null for what he never touched.</summary>
internal sealed record ShopChange(int Price, int Daily, string Tag, bool OnSale, int? High, int? Luck, int? Excellent, int? Master);

/// <summary>The shop's books: MD Coins, purchases, rentals, VIP, Pix orders and the owner's prices. Every coin moves with a line in `coin_log`.</summary>
internal static class ShopStore
{
    /// <summary>MD Coins for a Master Reset until the owner sets another number.</summary>
    internal const int MasterCoins = 1000;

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
                        product text PRIMARY KEY, price integer NOT NULL, daily integer NOT NULL, tag text NOT NULL, on_sale boolean NOT NULL);
                    CREATE TABLE IF NOT EXISTS mu_plugins.shop_setting (name text PRIMARY KEY, value integer NOT NULL);
                    CREATE TABLE IF NOT EXISTS mu_plugins.vip (account_id uuid PRIMARY KEY, until timestamptz NOT NULL);
                    CREATE TABLE IF NOT EXISTS mu_plugins.pix_order (
                        id text PRIMARY KEY, account_id uuid NOT NULL, coins integer NOT NULL, cents integer NOT NULL, status text NOT NULL DEFAULT 'pending',
                        at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz);
                    ALTER TABLE mu_plugins.shop_price DROP CONSTRAINT IF EXISTS shop_price_price_check;
                    ALTER TABLE mu_plugins.shop_price ADD COLUMN IF NOT EXISTS high integer, ADD COLUMN IF NOT EXISTS luck integer,
                        ADD COLUMN IF NOT EXISTS excellent integer, ADD COLUMN IF NOT EXISTS master integer;
                    ALTER TABLE mu_plugins.shop_purchase ADD COLUMN IF NOT EXISTS build text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS masters boolean NOT NULL DEFAULT false;
                    -- Gear was one product at +7 with luck; now the level and luck are the buyer's.
                    UPDATE mu_plugins.shop_purchase SET product = regexp_replace(product, '-7--0$', '-0--0'), build = '7l' WHERE product ~ '^([0-9]|1[01])-[0-9]+-7--0$';
                    UPDATE mu_plugins.shop_price SET product = regexp_replace(product, '-7--0$', '-0--0') WHERE product ~ '^([0-9]|1[01])-[0-9]+-7--0$';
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

    /// <summary>MD Coins for one Master Reset.</summary>
    public static async ValueTask<int> RateAsync(NpgsqlConnection db) =>
        await db.OneAsync<int>("SELECT value FROM mu_plugins.shop_setting WHERE name='master_coins'").ConfigureAwait(false) is > 0 and var rate ? rate : MasterCoins;

    public static ValueTask<int> ChangeRateAsync(NpgsqlConnection db, int coins) =>
        db.RunAsync("INSERT INTO mu_plugins.shop_setting VALUES ('master_coins', @v) ON CONFLICT (name) DO UPDATE SET value=EXCLUDED.value", ("v", coins));

    /// <summary>Takes the character's Master Resets and gives the account their coins, both or neither. False when it has too few.</summary>
    public static async ValueTask<bool> ExchangeAsync(NpgsqlConnection db, Guid account, Guid character, int count, int rate)
    {
        await MasterStore.EnsureAsync(db).ConfigureAwait(false);
        await using var transaction = await db.BeginTransactionAsync().ConfigureAwait(false);
        await LockAsync(db, account).ConfigureAwait(false);
        var spent = await MasterStore.SpendAsync(db, character, "coins", $"{rate}", count).ConfigureAwait(false);
        if (spent == 0)
        {
            return false;
        }

        await MasterStore.DeliveredAsync(db, spent).ConfigureAwait(false);
        await GiveAsync(db, account, (long)count * rate, "master", $"{count}").ConfigureAwait(false);
        await transaction.CommitAsync().ConfigureAwait(false);
        return true;
    }

    /// <summary>Gives an account coins for something other than money or a Master Reset.</summary>
    public static async ValueTask RewardAsync(NpgsqlConnection db, Guid account, int coins, string reason)
    {
        await using var transaction = await db.BeginTransactionAsync().ConfigureAwait(false);
        await LockAsync(db, account).ConfigureAwait(false);
        await GiveAsync(db, account, coins, reason, string.Empty).ConfigureAwait(false);
        await transaction.CommitAsync().ConfigureAwait(false);
    }

    public static ValueTask<DateTime> VipUntilAsync(NpgsqlConnection db, Guid account) =>
        db.OneAsync<DateTime>("SELECT until FROM mu_plugins.vip WHERE account_id=@a AND until > now()", ("a", account));

    /// <summary>How many of each product the account took today, Brazilian time.</summary>
    public static async ValueTask<Dictionary<string, int>> TakenTodayAsync(NpgsqlConnection db, Guid account) =>
        (await db.ListAsync($"SELECT product, count(*)::int FROM mu_plugins.shop_purchase WHERE account_id=@a AND day={Today} GROUP BY product",
            r => KeyValuePair.Create(r.GetString(0), r.GetInt32(1)), ("a", account)).ConfigureAwait(false)).ToDictionary();

    public static async ValueTask<Dictionary<string, ShopChange>> ChangesAsync(NpgsqlConnection db) =>
        (await db.ListAsync("SELECT product, price, daily, tag, on_sale, high, luck, excellent, master FROM mu_plugins.shop_price",
            r => KeyValuePair.Create(r.GetString(0), new ShopChange(r.GetInt32(1), r.GetInt32(2), r.GetString(3), r.GetBoolean(4), Maybe(r, 5), Maybe(r, 6), Maybe(r, 7), Maybe(r, 8)))).ConfigureAwait(false)).ToDictionary();

    public static ValueTask<int> ChangeAsync(NpgsqlConnection db, string product, ShopChange change) => db.RunAsync("""
        INSERT INTO mu_plugins.shop_price(product, price, daily, tag, on_sale, high, luck, excellent, master) VALUES (@p,@c,@d,@t,@s,@h,@l,@e,@m)
        ON CONFLICT (product) DO UPDATE SET price=EXCLUDED.price, daily=EXCLUDED.daily, tag=EXCLUDED.tag, on_sale=EXCLUDED.on_sale,
            high=EXCLUDED.high, luck=EXCLUDED.luck, excellent=EXCLUDED.excellent, master=EXCLUDED.master
        """, ("p", product), ("c", change.Price), ("d", change.Daily), ("t", change.Tag), ("s", change.OnSale), ("h", change.High), ("l", change.Luck), ("e", change.Excellent), ("m", change.Master));

    /// <summary>Takes the MD Coins, or the Master Resets of `payer`, and writes the purchases, all or nothing. Empty with the reason when it cannot be.</summary>
    public static async ValueTask<(List<long> Ids, string Error)> BuyAsync(NpgsqlConnection db, Guid account, ShopProduct product, ShopBuild build, int count, bool infinite, Guid? payer)
    {
        if (payer is not null)
        {
            await MasterStore.EnsureAsync(db).ConfigureAwait(false);
        }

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

        var price = payer is null ? product.CoinsFor(build) : product.MasterPrice;
        if (payer is { } character)
        {
            var spent = await MasterStore.SpendAsync(db, character, product.Id, "shop", product.MasterPrice * count).ConfigureAwait(false);
            if (spent == 0)
            {
                return ([], "masters");
            }

            await MasterStore.DeliveredAsync(db, spent).ConfigureAwait(false);
        }
        else if (!infinite && price > 0 && !await TakeAsync(db, account, price * count, "buy", product.Id).ConfigureAwait(false))
        {
            return ([], "coins");
        }

        var ids = await db.ListAsync($"INSERT INTO mu_plugins.shop_purchase(account_id, product, build, price, masters, day) SELECT @a,@p,@b,@c,@m,{Today} FROM generate_series(1,@n) RETURNING id",
            r => r.GetInt64(0), ("a", account), ("p", product.Id), ("b", build.ToString()), ("c", (int)price), ("m", payer is not null), ("n", count)).ConfigureAwait(false);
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

    public static async ValueTask<(string Product, string Build)> ProductOfAsync(NpgsqlConnection db, Guid account, long purchase) =>
        (await db.ListAsync("SELECT product, build FROM mu_plugins.shop_purchase WHERE id=@i AND account_id=@a AND NOT delivered",
            r => (r.GetString(0), r.GetString(1)), ("i", purchase), ("a", account)).ConfigureAwait(false)).FirstOrDefault();

    public static ValueTask<List<ShopPurchase>> PurchasesAsync(NpgsqlConnection db, Guid account) => db.ListAsync("""
        SELECT id, product, build, price, masters, at, delivered, until FROM mu_plugins.shop_purchase WHERE account_id=@a ORDER BY delivered, id DESC LIMIT 60
        """, r => new ShopPurchase(r.GetInt64(0), r.GetString(1), r.GetString(2), r.GetInt32(3), r.GetBoolean(4), r.GetDateTime(5), r.GetBoolean(6), r.IsDBNull(7) ? null : r.GetDateTime(7)), ("a", account));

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

    private static int? Maybe(NpgsqlDataReader row, int column) => row.IsDBNull(column) ? null : row.GetInt32(column);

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
