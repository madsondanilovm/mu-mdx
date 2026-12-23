// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlayerActions.PlayerStore;
using MUnique.OpenMU.GameLogic.Views;
using MUnique.OpenMU.Interfaces;
using MUnique.OpenMU.Pathfinding;

/// <summary>What a shop sells.</summary>
public enum ShopGoods
{
    Jewels,
    Wings,
    Sets,
    Weapons,
}

/// <summary>One shop: its keeper, where it stands (the nearest free tile is taken), its title and its goods.</summary>
public sealed record ShopProfile(string Name, byte Class, ushort Map, byte X, byte Y, string Title, ShopGoods Goods, bool English);

/// <summary>A character that stands with its store open and does nothing else.</summary>
internal sealed class ShopKeeper(IGameContext gameContext, ShopProfile profile) : OfflinePlayer(gameContext)
{
    public ShopProfile Profile { get; } = profile;

    public DateTime NextStockUtc { get; set; } = DateTime.MinValue;

    public DateTime NextLineUtc { get; set; } = DateTime.UtcNow.AddSeconds(Random.Shared.Next(30, 200));

    /// <inheritdoc />
    protected override void StartIntelligence()
    {
        // Neither hunts nor walks.
    }
}

/// <summary>
/// The shops in the towns: ordinary player stores, so buying, prices and titles are the game's own.
/// The goods are few and dear on purpose; a shop fills up again only every <see cref="StockEvery"/>.
/// </summary>
internal sealed class ShopKeepers
{
    private const string LoginPrefix = "loja";
    private const int PerAccount = 4;
    private const int KeeperLevel = 60;
    private const int SeenRange = 14;
    private const int TalkRange = 7;

    private const byte DarkWizard = 0;
    private const byte DarkKnight = 4;
    private const byte FairyElf = 8;
    private const byte Summoner = 20;

    private const ushort Lorencia = 0;
    private const ushort Devias = 2;
    private const ushort LorenMarket = 79;

    private static readonly TimeSpan StockEvery = TimeSpan.FromHours(6);
    private static readonly TimeSpan RollCall = TimeSpan.FromMinutes(1);

    private static readonly ShopProfile[] All =
    [
        new("seuzedaloj", DarkKnight, Lorencia, 147, 122, "joias baratinhas confia", ShopGoods.Jewels, false),
        new("mike", DarkWizard, Lorencia, 147, 128, "exc sets cheap!!", ShopGoods.Sets, true),
        new("donacleide", FairyElf, Lorencia, 134, 121, "vendo asa lvl 1 e pena", ShopGoods.Wings, false),
        new("sarah", Summoner, Lorencia, 134, 130, "WTS exc weapons", ShopGoods.Weapons, true),
        new("tonhao", DarkKnight, Devias, 204, 40, "set ecelente barato vem ve", ShopGoods.Sets, false),
        new("lukas", DarkWizard, Devias, 209, 40, "jewels, good price", ShopGoods.Jewels, true),
        new("zefinha", Summoner, Devias, 213, 43, "arma ecelente so as boa", ShopGoods.Weapons, false),
        new("hannah", FairyElf, Devias, 209, 46, "lvl1 wings + feathers", ShopGoods.Wings, true),
        new("ricardao", DarkKnight, LorenMarket, 122, 128, "joia e aki msm, bless soul life", ShopGoods.Jewels, false),
        new("alex", DarkWizard, LorenMarket, 127, 130, "best exc sets in town", ShopGoods.Sets, true),
        new("neidinha", FairyElf, LorenMarket, 122, 122, "azas e penas presso bom", ShopGoods.Wings, false),
        new("chris", DarkKnight, LorenMarket, 128, 122, "exc weapons, zen only", ShopGoods.Weapons, true),
    ];

    /// <summary>Jewels and feathers: group, number, price in zen, how many a full shop has.</summary>
    private static readonly (byte Group, short Number, int Price, int Count)[] JewelGoods =
        [(14, 13, 12_000_000, 4), (14, 14, 9_000_000, 4), (12, 15, 4_000_000, 3), (14, 16, 60_000_000, 2), (14, 22, 50_000_000, 1)];

    private static readonly (byte Group, short Number, int Price, int Count)[] WingGoods =
        [(12, 0, 45_000_000, 1), (12, 1, 45_000_000, 1), (12, 2, 45_000_000, 1), (12, 41, 45_000_000, 1), (13, 14, 90_000_000, 2)];

    private static readonly string[] Lines =
        ["olha a promocao galera", "vem ve a lojinha, so coisa boa", "to vendendo barato pq preciso de zen", "chega mais freguesia", "n eh caro n, eh investimento kkk", "qm compra hj upa mais rapido", "aki eh so zen, fiado so amanha", "repuz a loja agora poko, da uma olhada"];

    private static readonly string[] EnglishLines =
        ["check my shop!", "cheap stuff here", "selling fast, take a look", "good prices, zen only", "best deals in town", "need zen, buy something lol", "fresh stock today"];

    private readonly OpenStoreAction _open = new();
    private readonly CloseStoreAction _close = new();
    private readonly Dictionary<string, ShopKeeper> _keepers = new();
    private DateTime _nextRollCallUtc;

    public async ValueTask TickAsync(IGameContext gameContext, IList<Player> players, ILogger logger)
    {
        if (DateTime.UtcNow >= this._nextRollCallUtc)
        {
            this._nextRollCallUtc = DateTime.UtcNow + RollCall;
            await this.CallRollAsync(gameContext, players, logger).ConfigureAwait(false);
        }

        await this.TestBuyAsync(players, logger).ConfigureAwait(false);
        foreach (var keeper in this._keepers.Values)
        {
            if (keeper.CurrentMap is not { } map || !players.Any(p => p is not OfflinePlayer && ReferenceEquals(p.CurrentMap, map) && p.GetDistanceTo(keeper) <= TalkRange)
                || DateTime.UtcNow < keeper.NextLineUtc)
            {
                continue;
            }

            keeper.NextLineUtc = DateTime.UtcNow.AddSeconds(Random.Shared.Next(150, 420));
            var lines = keeper.Profile.English ? EnglishLines : Lines;
            var line = lines[Random.Shared.Next(lines.Length)];
            await keeper.ForEachWorldObserverAsync<IChatViewPlugIn>(p => p.ChatMessageAsync(line, keeper.Name, ChatMessageType.Normal), false).ConfigureAwait(false);
        }
    }

    private int _bought;
    private async ValueTask TestBuyAsync(IList<Player> players, ILogger logger)
    {
        if (this._bought >= this._keepers.Count || this._keepers.Values.Any(k => k.ShopStorage?.StoreOpen != true)) return;
        var keeper = this._keepers.Values.ElementAt(this._bought++);
        foreach (var i in keeper.ShopStorage!.Items) logger.LogInformation("TESTE vitrine {Shop}: {Item} por {Price}", keeper.Name, i, i.StorePrice);
        var safe = keeper.IsAtSafezone();
        var buyer = players.OfType<MUnique.OpenMU.GameLogic.Bots.BotPlayer>().Skip(this._bought).First();
        buyer.TryAddMoney(500_000_000);
        var (money, count) = (buyer.Money, buyer.Inventory!.Items.Count());
        var item = keeper.ShopStorage.Items.First();
        var price = item.StorePrice;
        await new BuyRequestAction().BuyItemAsync(buyer, keeper, item.ItemSlot).ConfigureAwait(false);
        logger.LogInformation("TESTE compra {Shop} segura={Safe} titulo={Title}: preco {Price}, pagou {Paid}, itens {A}->{B}, zen da loja {Zen}, aberta {Open}", keeper.Name, safe, keeper.SelectedCharacter?.StoreName, price, money - buyer.Money, count, buyer.Inventory.Items.Count(), keeper.Money, keeper.ShopStorage.StoreOpen);
        var restored = await buyer.SaveProgressAsync().ConfigureAwait(false) && await keeper.SaveProgressAsync().ConfigureAwait(false);
        logger.LogInformation("TESTE salvou {Ok}", restored);
    }

    private static string LoginName(int index) => $"{LoginPrefix}{(index / PerAccount) + 1:D3}";

    /// <summary>The account with its four keepers, made once; and every keeper back on its own tile.</summary>
    private static async ValueTask PrepareAsync(IGameContext gameContext, int first, ILogger logger)
    {
        using var context = gameContext.PersistenceContextProvider.CreateNewPlayerContext(gameContext.Configuration);
        var login = LoginName(first);
        var account = await context.GetAccountByLoginNameAsync(login).ConfigureAwait(false);
        if (account is null)
        {
            account = context.CreateNew<Account>();
            account.LoginName = login;
            account.PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString(), 4);
            account.IsBot = true;
            account.Vault = context.CreateNew<ItemStorage>();
            var generator = BotInternals.NewGenerator(gameContext, logger);
            for (byte slot = 0; slot < PerAccount; slot++)
            {
                var profile = All[first + slot];
                var characterClass = gameContext.Configuration.CharacterClasses.First(c => c.Number == profile.Class);
                var name = await BotCreator.FreeNameAsync(context, profile.Name).ConfigureAwait(false);
                BotInternals.CreateCharacter(generator, context, account, name, characterClass, KeeperLevel, slot, gameContext.ExperienceTable);
                BotCreator.GearUp(gameContext, account.Characters.First(c => c.CharacterSlot == slot), 7, 0);
            }

            logger.LogInformation("MDx shops: created {Login}.", login);
        }

        foreach (var character in account.Characters.Where(c => c.CharacterSlot < PerAccount))
        {
            var profile = All[first + character.CharacterSlot];
            if (await gameContext.GetMapAsync(profile.Map).ConfigureAwait(false) is { } map)
            {
                var place = FreeTile(map, profile.X, profile.Y);
                character.CurrentMap = gameContext.Configuration.Maps.First(m => m.Number == profile.Map && m.Discriminator == 0);
                character.PositionX = place.X;
                character.PositionY = place.Y;
            }
        }

        await context.SaveChangesAsync().ConfigureAwait(false);
    }

    /// <summary>The nearest tile one can stand on, in the safe zone where the map has one there, with walkable ground around it.</summary>
    private static Point FreeTile(GameMap map, byte x, byte y)
    {
        var (walk, safe) = (map.Terrain.WalkMap, map.Terrain.SafezoneMap);
        bool Open(int px, int py) => px is > 1 and < 254 && py is > 1 and < 254 && walk[px, py];
        var tiles = from dx in Enumerable.Range(-12, 25)
                    from dy in Enumerable.Range(-12, 25)
                    let px = x + dx
                    let py = y + dy
                    where Open(px, py) && Open(px + 1, py) && Open(px - 1, py) && Open(px, py + 1) && Open(px, py - 1)
                    orderby safe[px, py] ? 0 : 1, (dx * dx) + (dy * dy)
                    select new Point((byte)px, (byte)py);
        return tiles.FirstOrDefault(new Point(x, y));
    }

    private async ValueTask CallRollAsync(IGameContext gameContext, IList<Player> players, ILogger logger)
    {
        for (var index = 0; index < All.Length; index++)
        {
            var profile = All[index];
            var slot = (byte)(index % PerAccount);
            var key = $"{LoginName(index)}:{slot}";
            try
            {
                if (!this._keepers.TryGetValue(key, out var keeper) || keeper.PlayerState.CurrentState != PlayerState.EnteredWorld)
                {
                    if (slot == 0 || keeper is not null)
                    {
                        await PrepareAsync(gameContext, index - slot, logger).ConfigureAwait(false);
                    }

                    keeper = await this.BringInAsync(gameContext, key, profile, LoginName(index), slot).ConfigureAwait(false);
                    if (keeper is null)
                    {
                        continue;
                    }

                    logger.LogInformation("MDx shops: {Name} stands at {Map} {Position}.", keeper.Name, keeper.CurrentMap?.Definition.Name, keeper.Position);
                }

                // Never while somebody could be looking at the goods: the slots would change under them.
                var watched = players.Any(p => p is not OfflinePlayer && ReferenceEquals(p.CurrentMap, keeper.CurrentMap) && p.GetDistanceTo(keeper) <= SeenRange);
                if (DateTime.UtcNow >= keeper.NextStockUtc && !watched)
                {
                    await this.StockAsync(keeper, logger).ConfigureAwait(false);
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "MDx shops: {Name} failed.", profile.Name);
            }
        }
    }

    private async ValueTask<ShopKeeper?> BringInAsync(IGameContext gameContext, string key, ShopProfile profile, string login, byte slot)
    {
        if (this._keepers.Remove(key, out var gone))
        {
            await gone.DisposeAsync().ConfigureAwait(false);
        }

        var keeper = new ShopKeeper(gameContext, profile);
        var account = await keeper.PersistenceContext.GetAccountByLoginNameAsync(login).ConfigureAwait(false);
        var name = account?.Characters.FirstOrDefault(c => c.CharacterSlot == slot)?.Name;
        if (name is null || !await keeper.InitializeAsync(login, name).ConfigureAwait(false))
        {
            await keeper.DisposeAsync().ConfigureAwait(false);
            return null;
        }

        keeper.Rotation = Direction.South;
        this._keepers[key] = keeper;
        return keeper;
    }

    /// <summary>Closes the shop, puts in what is missing, takes the earned zen out of the world and opens again.</summary>
    private async ValueTask StockAsync(ShopKeeper keeper, ILogger logger)
    {
        if (keeper.ShopStorage is not { } shop)
        {
            return;
        }

        await this._close.CloseStoreAsync(keeper).ConfigureAwait(false);
        var added = 0;
        foreach (var (item, price) in this.MissingGoods(keeper, shop.Items.ToList()))
        {
            item.StorePrice = price;
            if (await shop.AddItemAsync(item).ConfigureAwait(false))
            {
                added++;
            }
            else
            {
                await keeper.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            }
        }

        keeper.TryRemoveMoney(keeper.Money);
        keeper.NextStockUtc = DateTime.UtcNow + StockEvery;
        await this._open.OpenStoreAsync(keeper, keeper.Profile.Title).ConfigureAwait(false);
        await keeper.SaveProgressAsync().ConfigureAwait(false);
        logger.LogInformation("MDx shops: {Name} has {Count} goods ({Added} new).", keeper.Name, shop.Items.Count(), added);
    }

    private IEnumerable<(Item Item, int Price)> MissingGoods(ShopKeeper keeper, List<Item> there)
    {
        if (keeper.Profile.Goods is ShopGoods.Jewels or ShopGoods.Wings)
        {
            foreach (var (group, number, price, count) in keeper.Profile.Goods == ShopGoods.Jewels ? JewelGoods : WingGoods)
            {
                var definition = keeper.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == group && d.Number == number);
                for (var n = there.Count(i => Equals(i.Definition, definition)); definition is not null && n < count; n++)
                {
                    var item = NewItem(keeper, definition);
                    if (definition.ItemSlot is not null)
                    {
                        AddOption(keeper, item, ItemOptionTypes.Luck, 0);
                    }

                    yield return (item, price);
                }
            }

            yield break;
        }

        // Excellent pieces an average player can wear; the best of the game stay a matter of luck.
        var weapons = keeper.Profile.Goods == ShopGoods.Weapons;
        var pieces = keeper.GameContext.Configuration.Items
            .Where(d => d.DropsFromMonsters && d.MaximumSockets == 0 && !d.IsAmmunition && d.DropLevel is >= 30 and <= 92
                && (weapons ? d.Group <= 5 : d.Group is >= 7 and <= 11)
                && d.PossibleItemOptions.Any(o => o.PossibleOptions.Any(p => Equals(p.OptionType, ItemOptionTypes.Excellent))))
            .ToList();
        if (weapons)
        {
            for (var n = there.Count; n < 5 && pieces.Count > 0; n++)
            {
                yield return Excellent(keeper, pieces[Random.Shared.Next(pieces.Count)]);
            }

            yield break;
        }

        // One whole set, piece by piece, once the last one is gone.
        if (there.Count == 0)
        {
            var sets = pieces.GroupBy(d => d.Number).Where(g => g.Count() == 5).ToList();
            foreach (var piece in sets.Count == 0 ? [] : sets[Random.Shared.Next(sets.Count)].ToList())
            {
                yield return Excellent(keeper, piece);
            }
        }
    }

    private static (Item Item, int Price) Excellent(ShopKeeper keeper, ItemDefinition definition)
    {
        var item = NewItem(keeper, definition);
        item.Level = (byte)Random.Shared.Next(0, 5);
        item.HasSkill = item.CanHaveSkill();
        if (Random.Shared.Next(2) == 0)
        {
            AddOption(keeper, item, ItemOptionTypes.Luck, 0);
        }

        AddOption(keeper, item, ItemOptionTypes.Excellent, 0);
        if (Random.Shared.Next(4) == 0)
        {
            AddOption(keeper, item, ItemOptionTypes.Excellent, 0);
        }

        item.Durability = item.GetMaximumDurabilityOfOnePiece();
        var worth = (15_000_000 + (definition.DropLevel * definition.DropLevel * 12_000.0)) * (1 + (item.Level * 0.08))
            * (item.ItemOptions.Count(o => Equals(o.ItemOption?.OptionType, ItemOptionTypes.Excellent)) > 1 ? 1.6 : 1);
        return (item, (int)(worth / 500_000) * 500_000);
    }

    private static Item NewItem(ShopKeeper keeper, ItemDefinition definition)
    {
        var item = keeper.PersistenceContext.CreateNew<Item>();
        item.Definition = definition;
        item.Durability = definition.Durability;
        return item;
    }

    /// <summary>One option of the type the item does not have yet, if it can have any.</summary>
    private static void AddOption(ShopKeeper keeper, Item item, ItemOptionType type, int level)
    {
        var options = item.Definition!.PossibleItemOptions.SelectMany(o => o.PossibleOptions)
            .Where(o => Equals(o.OptionType, type) && item.ItemOptions.All(has => !Equals(has.ItemOption, o))).ToList();
        if (options.Count > 0)
        {
            var link = keeper.PersistenceContext.CreateNew<ItemOptionLink>();
            link.ItemOption = options[Random.Shared.Next(options.Count)];
            link.Level = level;
            item.ItemOptions.Add(link);
        }
    }
}
