// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.MdxMaster;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>
/// The MD Shop: sells the game's items, rented pets and VIP for MD Coins, gives the class quest items and the
/// spells away each day and sends coins to a player by name. Coins come from Master Resets, never from money
/// (<see cref="SellsCoins"/>).
/// The client half is `src/modules/mdx_shop`. See ../../../readme.md.
/// </summary>
[PlugIn]
[Display(Name = "MD Shop", Description = "The shop for MD Coins, which come from Master Resets: items, rented pets, VIP and transfers.")]
[Guid("7c5e0b7e-9f35-4d0c-8a53-1f6f3a0f4e21")]
public sealed class MdxShopPlugIn : IModulePacketPlugIn, IPlayerStateChangedPlugIn, IPeriodicTaskPlugIn
{
    private const float VipExperience = 0.5f;
    private const int MaxAtOnce = 10;
    private const int MaxTransfer = 10_000_000;
    private const int MaxOpenOrders = 5;
    private const int RowsPerPacket = 200;
    private const int MaxPrice = 1_000_000;
    private const int MaxMasters = 1_000;

    /// <summary>Zen a bag is filled up to: a little under what it can count.</summary>
    private const long MaxZen = 2_000_000_000;

    /// <summary>Whether coins are sold for Pix (<see cref="BitFlow"/>). Off: the game is not pay to win.</summary>
    private static readonly bool SellsCoins = false;

    /// <summary>Coin packages: coins with the bonus in them, bonus, price in cents.</summary>
    private static readonly (int Coins, int Bonus, int Cents)[] Packages = [(500, 0, 500), (1000, 0, 1000), (2750, 250, 2500), (5750, 750, 5000), (12000, 2000, 10000)];
    private static readonly HashSet<string> Tags = ["", "new", "promo", "limited", "best"];
    private static readonly TimeSpan CheckEvery = TimeSpan.FromSeconds(8);
    private static readonly JsonSerializerOptions Json = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    private static readonly ConditionalWeakTable<Player, Visitor> Visitors = new();
    private static readonly SemaphoreSlim CatalogueGate = new(1);
    private static Dictionary<string, ShopProduct>? catalogue;
    private static long nextCheckTicks;
    private static int checking;
    private static int rounds;

    /// <inheritdoc />
    public string Key => "mdx_shop";

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 512 || player is OfflinePlayer || player.CurrentMap is null || player.Account is not IIdentifiable account)
        {
            return;
        }

        var visitor = Visitors.GetValue(player, _ => new Visitor());
        await visitor.Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            using var document = JsonDocument.Parse(payload);
            var ask = document.RootElement;
            var op = Text(ask, "op");
            await using var db = await ShopStore.OpenAsync().ConfigureAwait(false);
            var error = op switch
            {
                "open" => await SendCatalogueAsync(player, db).ConfigureAwait(false),
                "buy" => await BuyAsync(player, account.Id, db, ask).ConfigureAwait(false),
                "collect" => await CollectAsync(player, account.Id, db, Number(ask, "purchase")).ConfigureAwait(false),
                "history" => await SendHistoryAsync(player, account.Id, db).ConfigureAwait(false),
                "send" => await SendCoinsAsync(player, account.Id, db, ask).ConfigureAwait(false),
                "pix" => await ChargeAsync(player, account.Id, db, visitor, Number(ask, "pack")).ConfigureAwait(false),
                "price" => await ChangeAsync(player, db, ask).ConfigureAwait(false),
                "exchange" => await ExchangeAsync(player, account.Id, db, ask).ConfigureAwait(false),
                "rate" => await ChangeRateAsync(player, db, Number(ask, "coins")).ConfigureAwait(false),
                "wallet" => string.Empty,
                _ => null,
            };
            if (error is null)
            {
                return;
            }

            await SendWalletAsync(player, account.Id, db).ConfigureAwait(false);
            await AnswerAsync(player, new { op = "result", what = op, error }).ConfigureAwait(false);
        }
        catch (JsonException)
        {
            // Not from our client.
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MD Shop failed for {Player}.", player.Name);
            await AnswerAsync(player, new { op = "result", what = string.Empty, error = "failed" }).ConfigureAwait(false);
        }
        finally
        {
            visitor.Gate.Release();
        }
    }

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        // A VIP's experience: added when a character enters, worth nothing until the account is known to be VIP.
        if (previousState == PlayerState.CharacterSelection && currentState == PlayerState.EnteredWorld && player is not OfflinePlayer
            && player.Attributes is { } attributes && player.Account is IIdentifiable account)
        {
            var visitor = Visitors.GetValue(player, _ => new Visitor());
            visitor.Experience = new SimpleElement(0, AggregateType.AddRaw);
            attributes.AddElement(visitor.Experience, Stats.BonusExperienceRate);
            _ = Task.Run(() => RefreshVipAsync(player, account.Id));
        }

        return ValueTask.CompletedTask;
    }

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        // One server asks BitFlow for all of them.
        if (gameContext is not IGameServerContext { Id: 0 } || DateTime.UtcNow.Ticks < Volatile.Read(ref nextCheckTicks) || Interlocked.Exchange(ref checking, 1) == 1)
        {
            return;
        }

        try
        {
            Volatile.Write(ref nextCheckTicks, (DateTime.UtcNow + CheckEvery).Ticks);
            var round = rounds++;
            await using var db = await ShopStore.OpenAsync().ConfigureAwait(false);
            if (BitFlow.IsReady)
            {
                await CheckOrdersAsync(gameContext, db, round % 40 == 0).ConfigureAwait(false);
            }

            if (round % 8 == 0)
            {
                await TakeBackRentedAsync(gameContext, db).ConfigureAwait(false);
            }
        }
        catch (Exception ex)
        {
            gameContext.LoggerFactory.CreateLogger<MdxShopPlugIn>().LogError(ex, "MD Shop: the round failed.");
        }
        finally
        {
            Volatile.Write(ref checking, 0);
        }
    }

    /// <inheritdoc />
    public void ForceStart()
    {
        Volatile.Write(ref nextCheckTicks, 0);
    }

    private static async ValueTask CheckOrdersAsync(GameContext gameContext, NpgsqlConnection db, bool old)
    {
        foreach (var (id, account, coins) in await ShopStore.OpenOrdersAsync(db, old).ConfigureAwait(false))
        {
            try
            {
                switch (await BitFlow.StatusAsync(id).ConfigureAwait(false))
                {
                    case "paid" when await ShopStore.PaidAsync(db, id, account, coins).ConfigureAwait(false):
                        gameContext.LoggerFactory.CreateLogger<MdxShopPlugIn>().LogInformation("MD Shop: Pix {Id} paid, {Coins} MD Coins.", id, coins);
                        foreach (var player in (await gameContext.GetPlayersAsync().ConfigureAwait(false)).Where(p => p is not OfflinePlayer && p.Account is IIdentifiable a && a.Id == account))
                        {
                            await SendWalletAsync(player, account, db).ConfigureAwait(false);
                            await AnswerAsync(player, new { op = "paid", id, coins }).ConfigureAwait(false);
                            await player.ShowBlueMessageAsync($"Pix confirmado: +{coins} MD Coins.").ConfigureAwait(false);
                        }

                        break;
                    case "dead":
                        await ShopStore.CloseOrderAsync(db, id).ConfigureAwait(false);
                        break;
                    default:
                        break;
                }
            }
            catch (Exception ex)
            {
                gameContext.LoggerFactory.CreateLogger<MdxShopPlugIn>().LogWarning("MD Shop: Pix {Id} could not be checked: {Reason}", id, ex.Message);
            }
        }
    }

    /// <summary>A rented item whose days are over goes from the bag it is in; one in a vault goes when it comes out.</summary>
    private static async ValueTask TakeBackRentedAsync(GameContext gameContext, NpgsqlConnection db)
    {
        var expired = await ShopStore.ExpiredAsync(db).ConfigureAwait(false);
        foreach (var player in await gameContext.GetPlayersAsync().ConfigureAwait(false))
        {
            if (player is OfflinePlayer || player.PlayerState.CurrentState != PlayerState.EnteredWorld || player.Account is not IIdentifiable account)
            {
                continue;
            }

            await RefreshVipAsync(player, account.Id).ConfigureAwait(false);
            foreach (var item in expired.Count == 0 ? [] : player.Inventory?.Items.Where(i => i is IIdentifiable known && expired.Contains(known.Id)).ToList() ?? [])
            {
                var id = ((IIdentifiable)item).Id;
                await player.DestroyInventoryItemAsync(item).ConfigureAwait(false);
                await player.SaveProgressAsync().ConfigureAwait(false);
                await ShopStore.ReturnedAsync(db, id).ConfigureAwait(false);
                await player.ShowBlueMessageAsync($"O aluguel terminou: {item.Definition?.Name}.").ConfigureAwait(false);
            }
        }
    }

    private static async Task RefreshVipAsync(Player player, Guid account)
    {
        try
        {
            await using var db = await ShopStore.OpenAsync().ConfigureAwait(false);
            var vip = await ShopStore.VipUntilAsync(db, account).ConfigureAwait(false) != default;
            if (Visitors.TryGetValue(player, out var visitor) && visitor.Experience is { } experience && experience.Value > 0 != vip)
            {
                experience.Value = vip ? VipExperience : 0;
            }
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MD Shop: the VIP of {Player} could not be read.", player.Name);
        }
    }

    internal static async ValueTask<Dictionary<string, ShopProduct>> CatalogueAsync(Player player, NpgsqlConnection db)
    {
        if (Volatile.Read(ref catalogue) is { } known)
        {
            return known;
        }

        await CatalogueGate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (catalogue is null)
            {
                var changes = await ShopStore.ChangesAsync(db).ConfigureAwait(false);
                Volatile.Write(ref catalogue, ShopCatalogue.Build(player.GameContext.Configuration)
                    .Select(p => changes.TryGetValue(p.Id, out var c) ? p.With(c) : p).ToDictionary(p => p.Id));
            }

            return catalogue!;
        }
        finally
        {
            CatalogueGate.Release();
        }
    }

    private static async ValueTask<string?> SendCatalogueAsync(Player player, NpgsqlConnection db)
    {
        var owner = MdxOwner.Is(player);
        var products = (await CatalogueAsync(player, db).ConfigureAwait(false)).Values.Where(p => p.OnSale || owner).ToList();
        var parts = products.Chunk(RowsPerPacket).ToList();
        for (var part = 0; part < parts.Count; part++)
        {
            await AnswerAsync(player, new { op = "catalogue", part, parts = parts.Count, rows = parts[part].Select(Row) }).ConfigureAwait(false);
        }

        await AnswerAsync(player, new { op = "packages", rows = Packages.Where(_ => SellsCoins).Select(p => new[] { p.Coins, p.Bonus, p.Cents }), pix = SellsCoins && BitFlow.IsReady }).ConfigureAwait(false);
        return string.Empty;
    }

    private static object[] Row(ShopProduct p) =>
        [p.Id, p.Category, p.Price, p.Daily, p.Classes, p.Tag, p.Featured ? 1 : 0, p.Item?.Width ?? 0, p.Item?.Height ?? 0, p.OnSale ? 1 : 0,
            p.HighPrice, p.LuckPrice, p.ExcellentPrice, p.MasterPrice, (int)p.Choice, p.Item is { } item && p.Choice is not ShopChoice.None ? ShopBuild.TopOf(item) : 0,
            p.Item is { } lucky && ShopBuild.LuckOf(lucky) is not null ? 1 : 0, p.Needs[0], p.Needs[1], p.Needs[2]];

    private static async ValueTask SendWalletAsync(Player player, Guid account, NpgsqlConnection db)
    {
        var until = await ShopStore.VipUntilAsync(db, account).ConfigureAwait(false);
        var owner = MdxOwner.Is(player);
        await AnswerAsync(player, new
        {
            op = "wallet",
            coins = await ShopStore.CoinsAsync(db, account).ConfigureAwait(false),
            rate = await ShopStore.RateAsync(db).ConfigureAwait(false),
            infinite = owner,
            owner,
            gives = MdxOwner.Gives(player),
            vip = until == default ? 0 : new DateTimeOffset(until).ToUnixTimeMilliseconds(),
            taken = await ShopStore.TakenTodayAsync(db, account).ConfigureAwait(false),
        }).ConfigureAwait(false);
    }

    private static async ValueTask<string?> SendHistoryAsync(Player player, Guid account, NpgsqlConnection db)
    {
        var rows = (await ShopStore.PurchasesAsync(db, account).ConfigureAwait(false)).Select(p => new
        {
            id = p.Id,
            product = p.Product,
            build = p.Build,
            price = p.Price,
            masters = p.Masters,
            at = new DateTimeOffset(p.At).ToUnixTimeMilliseconds(),
            delivered = p.Delivered,
            until = p.Until is { } until ? new DateTimeOffset(until).ToUnixTimeMilliseconds() : 0,
        });
        await AnswerAsync(player, new { op = "history", rows }).ConfigureAwait(false);
        return string.Empty;
    }

    private static async ValueTask<string?> SendCoinsAsync(Player player, Guid account, NpgsqlConnection db, JsonElement ask)
    {
        var amount = Number(ask, "amount");
        return Text(ask, "to") is { } name ? await SendCoinsAsync(player, account, db, name, amount).ConfigureAwait(false) : "amount";
    }

    /// <summary>Sends coins to a player by name; empty when they went, else why not. `/coins` sends through here too.</summary>
    internal static async ValueTask<string> SendCoinsAsync(Player player, Guid account, NpgsqlConnection db, string name, long amount)
    {
        if (amount is < 1 or > MaxTransfer || name.Length is < 1 or > 10)
        {
            return "amount";
        }

        if (await ShopStore.FindAsync(db, name).ConfigureAwait(false) is not { } target)
        {
            return "nobody";
        }

        if (target.Account == account)
        {
            return "self";
        }

        if (!await ShopStore.SendAsync(db, account, player.Name, target.Account, target.Name, amount, MdxOwner.Gives(player)).ConfigureAwait(false))
        {
            return "coins";
        }

        player.Logger.LogInformation("MD Shop: {From} sent {Amount} MD Coins to {To}.", player.Name, amount, target.Name);
        foreach (var receiver in (await player.GameContext.GetPlayersAsync().ConfigureAwait(false)).Where(p => p is not OfflinePlayer && p.Account is IIdentifiable a && a.Id == target.Account))
        {
            await using var own = await ShopStore.OpenAsync().ConfigureAwait(false);
            await SendWalletAsync(receiver, target.Account, own).ConfigureAwait(false);
            await receiver.ShowBlueMessageAsync($"{player.Name} enviou {amount} MD Coins para voce.").ConfigureAwait(false);
        }

        return string.Empty;
    }

    /// <summary>Trades saved Master Resets of the character for MD Coins of the account. What was done stays done: strength and `Needs` do not change.</summary>
    private static async ValueTask<string?> ExchangeAsync(Player player, Guid account, NpgsqlConnection db, JsonElement ask)
    {
        var count = Number(ask, "count");
        if (count is < 1 or > MaxMasters || player.SelectedCharacter is not IIdentifiable character)
        {
            return "amount";
        }

        // What the player saw is what he gets.
        var rate = await ShopStore.RateAsync(db).ConfigureAwait(false);
        if (Number(ask, "rate") != rate)
        {
            return "price";
        }

        if (!await ShopStore.ExchangeAsync(db, account, character.Id, (int)count, rate).ConfigureAwait(false))
        {
            return "masters";
        }

        player.Logger.LogInformation("MD Shop: {Player} traded {Count} Master Resets for {Coins} MD Coins.", player.Name, count, count * rate);
        return string.Empty;
    }

    private static async ValueTask<string?> ChangeRateAsync(Player player, NpgsqlConnection db, long coins)
    {
        if (!MdxOwner.Is(player))
        {
            return "denied";
        }

        if (coins is < 1 or > MaxPrice)
        {
            return "amount";
        }

        await ShopStore.ChangeRateAsync(db, (int)coins).ConfigureAwait(false);
        player.Logger.LogInformation("MD Shop: {Player} set a Master Reset to {Coins} MD Coins.", player.Name, coins);
        return string.Empty;
    }

    private static async ValueTask<string?> ChargeAsync(Player player, Guid account, NpgsqlConnection db, Visitor visitor, long pack)
    {
        if (!SellsCoins || !BitFlow.IsReady)
        {
            return "nopix";
        }

        if (pack < 0 || pack >= Packages.Length)
        {
            return "failed";
        }

        if (DateTime.UtcNow < visitor.NextChargeUtc || await ShopStore.OrdersTodayAsync(db, account).ConfigureAwait(false) >= MaxOpenOrders)
        {
            return "slow";
        }

        visitor.NextChargeUtc = DateTime.UtcNow.AddSeconds(5);
        var (coins, _, cents) = Packages[pack];
        try
        {
            var (id, code) = await BitFlow.ChargeAsync(cents, $"MU MDx - {coins} MD Coins").ConfigureAwait(false);
            await ShopStore.OrderAsync(db, id, account, coins, cents).ConfigureAwait(false);
            await AnswerAsync(player, new { op = "pix", id, code, cents, coins }).ConfigureAwait(false);
            return string.Empty;
        }
        catch (Exception ex) when (ex is HttpRequestException or InvalidOperationException or TaskCanceledException or JsonException)
        {
            player.Logger.LogError("MD Shop: no Pix for {Player}: {Reason}", player.Name, ex.Message);
            return "pixfailed";
        }
    }

    private static async ValueTask<string?> ChangeAsync(Player player, NpgsqlConnection db, JsonElement ask)
    {
        var products = await CatalogueAsync(player, db).ConfigureAwait(false);
        if (!MdxOwner.Is(player) || Text(ask, "id") is not { } id || !products.TryGetValue(id, out var product))
        {
            return "denied";
        }

        var (price, daily, tag) = (Number(ask, "price"), Number(ask, "daily"), Text(ask, "tag") ?? string.Empty);
        var extras = new[] { "high", "luck", "exc", "mr" }.Select(name => Number(ask, name)).ToArray();
        if (price is < ShopProduct.NotForCoins or > MaxPrice || !ask.TryGetProperty("price", out _) || daily is < 0 or > 100 || !Tags.Contains(tag)
            || extras.Take(3).Any(e => e is < 0 or > MaxPrice) || extras[3] is < 0 or > MaxMasters)
        {
            return "amount";
        }

        var change = new ShopChange((int)price, (int)daily, tag, Number(ask, "sale") != 0, (int)extras[0], (int)extras[1], (int)extras[2], (int)extras[3]);
        await ShopStore.ChangeAsync(db, id, change).ConfigureAwait(false);
        product = product.With(change);
        await CatalogueGate.WaitAsync().ConfigureAwait(false);
        try
        {
            Volatile.Write(ref catalogue, new Dictionary<string, ShopProduct>(catalogue!) { [id] = product });
        }
        finally
        {
            CatalogueGate.Release();
        }

        player.Logger.LogInformation("MD Shop: {Player} set {Product} to {Change}.", player.Name, id, change);
        await AnswerAsync(player, new { op = "changed", row = Row(product) }).ConfigureAwait(false);
        return string.Empty;
    }

    private static string? Text(JsonElement ask, string name) =>
        ask.ValueKind == JsonValueKind.Object && ask.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString()?.Trim() : null;

    private static long Number(JsonElement ask, string name) =>
        ask.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.Number && value.TryGetInt64(out var number) ? number : -1;

    private static ValueTask AnswerAsync(Player player, object answer)
    {
        var bytes = JsonSerializer.SerializeToUtf8Bytes(answer, Json);
        return player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync("mdx_shop", bytes));
    }

    private static async ValueTask<string?> BuyAsync(Player player, Guid account, NpgsqlConnection db, JsonElement ask)
    {
        var count = Number(ask, "count");
        if (count is < 1 or > MaxAtOnce || Text(ask, "id") is not { } id
            || !(await CatalogueAsync(player, db).ConfigureAwait(false)).TryGetValue(id, out var product) || !product.OnSale
            || ShopBuild.Parse(Text(ask, "build")) is not { } build || !build.IsFor(product.Choice is ShopChoice.None ? null : product.Item))
        {
            return "gone";
        }

        // Gear with options goes for Master Resets on their own page, by the option (MasterResetPlugIn).
        var payer = Text(ask, "pay") == "mr" ? (player.SelectedCharacter as IIdentifiable)?.Id : null;
        if (payer is null ? product.Price < 0 : product.MasterPrice == 0 || product.Choice is ShopChoice.Excellent or ShopChoice.ThirdWing)
        {
            return "gone";
        }

        // Good gear takes Master Resets done, whoever has the coins.
        if (payer is null && product.NeedOf(build) is > 0 and var need && !MdxOwner.Is(player))
        {
            await using var books = await MasterStore.OpenAsync().ConfigureAwait(false);
            if (player.SelectedCharacter is not IIdentifiable buyer || (await MasterStore.ReadAsync(books, buyer.Id).ConfigureAwait(false)).Done < need)
            {
                return "need";
            }
        }

        // What the player saw is what he pays: a price changed meanwhile is shown first.
        if (Number(ask, "price") != (payer is null ? product.CoinsFor(build) : product.MasterPrice))
        {
            await AnswerAsync(player, new { op = "changed", row = Row(product) }).ConfigureAwait(false);
            return "price";
        }

        var (purchases, error) = await ShopStore.BuyAsync(db, account, product, build, (int)count, MdxOwner.Is(player), payer).ConfigureAwait(false);
        if (error.Length > 0)
        {
            return error;
        }

        player.Logger.LogInformation("MD Shop: {Player} bought {Count} x {Product} {Build} for {Price} {Currency}.", player.Name, count, id, build, payer is null ? product.CoinsFor(build) : product.MasterPrice, payer is null ? "coins" : "Master Resets");
        var kept = string.Empty;
        foreach (var purchase in purchases)
        {
            if (await HandOverAsync(player, account, db, product, build, purchase).ConfigureAwait(false) is { Length: > 0 } reason)
            {
                kept = reason == "bag" ? "kept" : reason;
            }
        }

        return kept;
    }

    private static async ValueTask<string?> CollectAsync(Player player, Guid account, NpgsqlConnection db, long purchase)
    {
        var (id, ordered) = await ShopStore.ProductOfAsync(db, account, purchase).ConfigureAwait(false);
        if (id is null || !(await CatalogueAsync(player, db).ConfigureAwait(false)).TryGetValue(id, out var product) || ShopBuild.Parse(ordered) is not { } build)
        {
            return "gone";
        }

        var error = await HandOverAsync(player, account, db, product, build, purchase).ConfigureAwait(false);
        await SendHistoryAsync(player, account, db).ConfigureAwait(false);
        return error;
    }

    /// <summary>Puts a purchase into the bag, or leaves it waiting in "Minhas compras".</summary>
    private static async ValueTask<string> HandOverAsync(Player player, Guid account, NpgsqlConnection db, ShopProduct product, ShopBuild build, long purchase)
    {
        if (product.Zen > 0)
        {
            // What does not fit waits in "Minhas compras", as an item does.
            if (player.PlayerState.CurrentState != PlayerState.EnteredWorld || (long)player.Money + product.Zen > MaxZen)
            {
                return "bag";
            }

            if (!await ShopStore.ClaimAsync(db, account, purchase).ConfigureAwait(false))
            {
                return "gone";
            }

            player.Money += product.Zen;
            if (await player.SaveProgressAsync().ConfigureAwait(false))
            {
                return string.Empty;
            }

            player.Money -= product.Zen;
            await ShopStore.UnclaimAsync(db, purchase).ConfigureAwait(false);
            return "bag";
        }

        if (product.Item is null)
        {
            if (!await ShopStore.ClaimAsync(db, account, purchase).ConfigureAwait(false))
            {
                return "gone";
            }

            await ShopStore.AddVipAsync(db, account, product.Days).ConfigureAwait(false);
            await RefreshVipAsync(player, account).ConfigureAwait(false);
            return string.Empty;
        }

        // This server's own definition: the catalogue may have been read by another one.
        if (player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == product.Item.Group && i.Number == product.Item.Number) is not { } definition)
        {
            return "bag";
        }

        // Never while a trade, a vault or a crafting has the bag open.
        if (player.Inventory is not { } inventory || player.PlayerState.CurrentState != PlayerState.EnteredWorld
            || inventory.CheckInvSpace(new Item { Definition = definition, Durability = 1 }) is not { } slot)
        {
            return "bag";
        }

        if (definition.StorageLimitPerCharacter > 0
            && inventory.Items.Count(i => Equals(i.Definition, definition) && i.Level == product.Level) >= definition.StorageLimitPerCharacter)
        {
            return "bag";
        }

        if (!await ShopStore.ClaimAsync(db, account, purchase).ConfigureAwait(false))
        {
            return "gone";
        }

        var item = NewItem(player, definition, product, build);
        item.ItemSlot = slot;
        if (!await inventory.AddItemAsync(slot, item).ConfigureAwait(false))
        {
            await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            await ShopStore.UnclaimAsync(db, purchase).ConfigureAwait(false);
            return "bag";
        }

        if (product.Days > 0)
        {
            await ShopStore.RentAsync(db, purchase, ((IIdentifiable)item).Id, product.Days).ConfigureAwait(false);
        }

        if (!await player.SaveProgressAsync().ConfigureAwait(false))
        {
            await inventory.RemoveItemAsync(item).ConfigureAwait(false);
            await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            await ShopStore.UnclaimAsync(db, purchase).ConfigureAwait(false);
            return "bag";
        }

        await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(p => p.ItemAppearAsync(item)).ConfigureAwait(false);
        return string.Empty;
    }

    private static Item NewItem(Player player, ItemDefinition definition, ShopProduct product, ShopBuild build)
    {
        var item = player.PersistenceContext.CreateNew<Item>();
        item.Definition = definition;
        item.Level = Math.Max(product.Level, build.Level);
        item.HasSkill = definition.Skill is not null && definition.ItemSlot is not null;
        var options = definition.PossibleItemOptions.SelectMany(o => o.PossibleOptions).ToList();
        var wanted = product.Variant switch
        {
            "black" => options.Where(o => Equals(o.OptionType, ItemOptionTypes.BlackFenrir)),
            "blue" => options.Where(o => Equals(o.OptionType, ItemOptionTypes.BlueFenrir)),
            "gold" => options.Where(o => Equals(o.OptionType, ItemOptionTypes.GoldFenrir)),
            "red" => [],
            _ => options.Where(o => Equals(o.OptionType, ItemOptionTypes.DarkHorse))
                .Concat(build.Luck && ShopBuild.LuckOf(definition) is { } luck ? [luck] : [])
                .Concat(build.Options.Select(o => ShopBuild.OptionOf(definition, o)!).Where(o => o is not null)),
        };
        foreach (var option in wanted)
        {
            var link = player.PersistenceContext.CreateNew<ItemOptionLink>();
            link.ItemOption = option;
            item.ItemOptions.Add(link);
        }

        item.Durability = definition.ItemSlot is null ? Math.Max((byte)1, definition.Durability) : item.GetMaximumDurabilityOfOnePiece();
        return item;
    }

    private sealed class Visitor
    {
        public SemaphoreSlim Gate { get; } = new(1);

        public SimpleElement? Experience { get; set; }

        public DateTime NextChargeUtc { get; set; }
    }
}
