// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.MdxVault;

/// <summary>One thing the shop sells. Prices, daily limit, tag and whether it is for sale can be changed in the game (`mu_plugins.shop_price`).</summary>
/// <param name="Id">group-number-level-variant-days, or vip-days.</param>
/// <param name="Days">Days a rented item stays, or a VIP lasts; 0 is for good.</param>
/// <param name="Daily">How many an account may take a day; 0 is no limit.</param>
/// <param name="Classes">Bit per class family: DW DK Elf MG DL Summoner RF.</param>
internal sealed record ShopProduct(string Id, string Category, ItemDefinition? Item, byte Level, string Variant, int Days, int Price, int Daily, int Classes, string Tag, bool Featured)
{
    /// <summary>`Price` of what MD Coins do not buy.</summary>
    public const int NotForCoins = -1;

    public bool OnSale { get; init; } = true;

    /// <summary>MD Coins on top of `Price` for the top level, for luck and for an excellent option.</summary>
    public int HighPrice { get; init; }

    public int LuckPrice { get; init; }

    public int ExcellentPrice { get; init; }

    /// <summary>Master Resets it costs, 0 where they do not buy it: for each option of gear that can be excellent, for the whole of anything else.</summary>
    public int MasterPrice { get; init; }

    public ShopChoice Choice => this.Item is { } item && this.Days == 0 && this.Category != "pets" ? ShopBuild.ChoiceOf(item) : ShopChoice.None;

    public long CoinsFor(ShopBuild build) =>
        (long)this.Price + (build.Level > 0 ? this.HighPrice : 0) + (build.Luck ? this.LuckPrice : 0) + (build.Options.Count > 0 ? this.ExcellentPrice : 0);

    /// <summary>Master Resets a character must have done before coins buy the piece: plain, at the top level, with an excellent option.</summary>
    public int[] Needs => this.Item is not { } item || this.Choice is ShopChoice.None ? [0, 0, 0]
        : this.Choice is ShopChoice.ThirdWing ? [5, 5, 5]
        : item.Group == 12 && ShopCatalogue.SecondWings.Contains(item.Number) ? [1, 2, 3]
        : [0, ShopCatalogue.TierOf(item) - 1, this.Choice is ShopChoice.Excellent ? ShopCatalogue.TierOf(item) : 0];

    public int NeedOf(ShopBuild build) => this.Needs[build.Options.Count > 0 ? 2 : build.Level > 0 ? 1 : 0];

    public ShopProduct With(ShopChange change) => this with
    {
        Price = change.Price, Daily = change.Daily, Tag = change.Tag, OnSale = change.OnSale,
        HighPrice = change.High ?? this.HighPrice, LuckPrice = change.Luck ?? this.LuckPrice,
        ExcellentPrice = change.Excellent ?? this.ExcellentPrice, MasterPrice = change.Master ?? this.MasterPrice,
    };
}

/// <summary>Everything the MD Shop has, read from the game's own item table; the values here are only the first ones.</summary>
internal static class ShopCatalogue
{
    private const int AllClasses = 0b111_1111;
    private const int LevelCap = 380;

    /// <summary>What a third wing costs in Master Resets, whatever its options.</summary>
    private const int ThirdWingMasters = 10;

    /// <summary>The ten items of the class quests: number and level in group 14, and whose quest asks for it.</summary>
    private static readonly (short Number, byte Level, int Classes)[] QuestItems =
    [
        (23, 0, 0b010_0111), (24, 0, 0b000_0010), (25, 0, 0b000_0100), (26, 0, 0b000_0001), (68, 0, 0b010_0000),
        (23, 1, 0b010_0111), (24, 1, 0b000_0010), (65, 0, AllClasses), (66, 0, AllClasses), (67, 0, AllClasses),
    ];

    /// <summary>Rented pets: number in group 13, variant, days, price.</summary>
    private static readonly (short Number, string Variant, int Days, int Price, string Tag)[] Pets =
    [
        (37, "red", 15, 500, ""), (37, "red", 30, 1000, ""), (37, "blue", 15, 750, ""), (37, "blue", 30, 1500, ""),
        (37, "black", 15, 1000, ""), (37, "black", 30, 2000, "new"), (37, "gold", 15, 1500, "limited"), (37, "gold", 30, 3000, "limited"),
        (64, "", 15, 500, ""), (64, "", 30, 1000, ""), (65, "", 15, 400, ""), (65, "", 30, 750, ""),
        (80, "", 15, 500, "new"), (80, "", 30, 1000, "new"), (106, "", 15, 500, ""), (106, "", 30, 1000, ""), (123, "", 15, 500, ""), (123, "", 30, 1000, ""),
        (0, "", 0, 100, ""), (1, "", 0, 100, ""), (2, "", 0, 100, ""), (3, "", 0, 500, ""), (4, "", 0, 1000, ""), (5, "", 0, 1000, ""),
    ];

    private static readonly Dictionary<(byte, short), int> Jewels = new()
    {
        [(14, 13)] = 20, [(14, 14)] = 20, [(12, 15)] = 10, [(14, 16)] = 50, [(14, 22)] = 40, [(14, 31)] = 50,
        [(14, 41)] = 30, [(14, 42)] = 80, [(14, 43)] = 20, [(14, 44)] = 40,
    };

    /// <summary>The packs of ten, by number in group 12, and the jewel in them: ten for the price of nine.</summary>
    private static readonly Dictionary<short, (byte, short)> Packs = new()
    {
        [30] = (14, 13), [31] = (14, 14), [136] = (14, 16), [137] = (14, 22), [138] = (14, 31),
        [139] = (14, 41), [140] = (14, 42), [141] = (12, 15), [142] = (14, 43), [143] = (14, 44),
    };

    private static readonly Dictionary<short, int> Wings = new()
    {
        [0] = 1000, [1] = 1000, [2] = 1000, [41] = 1000, [3] = 3000, [4] = 3000, [5] = 3000, [6] = 3000, [42] = 3000, [49] = 3000,
    };

    /// <summary>What makes room, by number in group 14: the inventory expansion and the vault expansion (MdxVault/VaultPlugIns.cs).</summary>
    private static readonly Dictionary<short, int> Expansions = new() { [162] = 1000, [163] = 1000 };

    /// <summary>Not for sale: event rewards that open an event by themselves, the game master's box, and what has no use without its season.</summary>
    private static readonly HashSet<(byte, short)> Left = [(13, 19), (14, 51), (14, 52), (14, 99), (13, 67), (13, 39), (13, 40), (13, 41), (14, 63)];

    private static readonly HashSet<string> Shown =
        ["vip-30", "vip-7", "14-162-0--0", "14-163-0--0", "13-37-0-black-30", "13-37-0-gold-30", "13-80-0--30", "13-64-0--30", "12-5-0--0", "12-4-0--0", "12-3-0--0", "14-13-0--0", "14-14-0--0", "14-16-0--0"];

    internal static readonly HashSet<short> SecondWings = [3, 4, 5, 6, 42, 49];

    /// <summary>How good a piece is, 1 to 3: what an option of it costs in Master Resets, and how many one must have done to buy it.</summary>
    internal static int TierOf(ItemDefinition item) => item.MaximumSockets > 0 || item.DropLevel >= 100 ? 3 : item.DropLevel >= 60 ? 2 : 1;

    public static List<ShopProduct> Build(GameConfiguration configuration)
    {
        var items = configuration.Items.GroupBy(i => (i.Group, i.Number)).ToDictionary(g => g.Key, g => g.First());
        var products = new List<ShopProduct>
        {
            Product("vip", null, 0, string.Empty, 7, 500, 0, AllClasses, string.Empty, "vip-7"),
            Product("vip", null, 0, string.Empty, 30, 1500, 0, AllClasses, "new", "vip-30"),
        };

        foreach (var (number, level, classes) in QuestItems)
        {
            if (items.Remove((14, number), out var item) || (item = products.FirstOrDefault(p => p.Item is { Group: 14 } i && i.Number == number)?.Item) is not null)
            {
                products.Add(Product("quest", item, level, string.Empty, 0, 0, 5, classes));
            }
        }

        foreach (var (number, variant, days, price, tag) in Pets)
        {
            var known = products.FirstOrDefault(p => p.Item is { Group: 13 } i && i.Number == number)?.Item;
            if (known is not null || items.Remove((13, number), out known))
            {
                products.Add(Product("pets", known, 0, variant, days, price, 0, ClassesOf(known), tag));
            }
        }

        foreach (var item in items.Values.OrderBy(i => i.Group).ThenBy(i => i.Number))
        {
            if (item.IsQuestItem || item.IsBoundToCharacter || GmSkins.Is(item) || Left.Contains((item.Group, item.Number)) || string.IsNullOrWhiteSpace(item.Name.ToString())
                || (!ShopBuild.IsThirdWing(item) && item.Requirements.Any(r => Equals(r.Attribute, Stats.Level) && r.MinimumValue >= LevelCap)))
            {
                continue;
            }

            products.Add(Default(item));
        }

        return products.Select(FirstPrices).ToList();
    }

    private static ShopProduct Product(string category, ItemDefinition? item, byte level, string variant, int days, int price, int daily, int classes, string tag = "", string? id = null)
    {
        id ??= $"{item!.Group}-{item.Number}-{level}-{variant}-{days}";
        return new ShopProduct(id, category, item, level, variant, days, price, daily, classes, tag, Shown.Contains(id));
    }

    /// <summary>
    /// The first prices of the choices, for coins of which a Master Reset gives a thousand. The top level and luck cost by the tier; with an
    /// excellent option at the top level a piece comes to 900 a tier, a little under the Master Resets the same option costs at +15.
    /// </summary>
    private static ShopProduct FirstPrices(ShopProduct product)
    {
        if (product.Choice is ShopChoice.None)
        {
            return product;
        }

        if (product.Choice is ShopChoice.ThirdWing)
        {
            return product with { MasterPrice = ThirdWingMasters, HighPrice = 4000, LuckPrice = 1000, ExcellentPrice = 3000 };
        }

        var tier = TierOf(product.Item!);
        var high = product.Category == "wings" ? product.Price / 2 : 250 * tier;
        var excellent = product.Choice is ShopChoice.Excellent;
        return product with
        {
            HighPrice = high,
            LuckPrice = 100 * tier,
            ExcellentPrice = excellent ? Math.Max(50, (900 * tier) - product.Price - high) : 0,
            MasterPrice = excellent ? tier : 0,
        };
    }

    private static ShopProduct Default(ItemDefinition item)
    {
        var classes = ClassesOf(item);
        if (ShopBuild.IsThirdWing(item))
        {
            return Product("wings", item, 0, string.Empty, 0, ShopProduct.NotForCoins, 0, classes);
        }

        if (item.Group == 14 && Expansions.TryGetValue(item.Number, out var expansion))
        {
            return Product("others", item, 0, string.Empty, 0, expansion, 0, AllClasses, "new");
        }

        if (Jewels.TryGetValue((item.Group, item.Number), out var jewel))
        {
            return Product("upgrade", item, 0, string.Empty, 0, jewel, 0, AllClasses);
        }

        if (item.Group == 12 && Packs.TryGetValue(item.Number, out var packed))
        {
            return Product("upgrade", item, 0, string.Empty, 0, Jewels[packed] * 9, 0, AllClasses);
        }

        if ((item.Group == 12 && Wings.ContainsKey(item.Number)) || item is { Group: 13, Number: 30 })
        {
            return Product("wings", item, 0, string.Empty, 0, item.Group == 12 ? Wings[item.Number] : 3000, 0, classes);
        }

        if (item.Skill is not null && item.ItemSlot is null && item.Group is 12 or 15)
        {
            return Product("spells", item, 0, string.Empty, 0, 0, 1, classes);
        }

        var worth = 100 + ((item.DropLevel * 7 / 50) * 50) + (item.MaximumSockets > 0 ? 600 : 0);
        if (item.Group <= 5 && item.ItemSlot is not null)
        {
            return Product("weapons", item, 0, string.Empty, 0, item.IsAmmunition ? 10 : worth, 0, classes);
        }

        if (item.Group is >= 6 and <= 11)
        {
            return Product("armors", item, 0, string.Empty, 0, worth, 0, classes);
        }

        return item.ItemSlot is not null
            ? Product("jewelry", item, 0, string.Empty, 0, 300, 0, classes)
            : Product("others", item, 0, string.Empty, 0, item.ConsumeEffect is not null || item is { Group: 14, Number: <= 10 } ? 10 : 100, 0, classes);
    }

    internal static int ClassesOf(ItemDefinition item)
    {
        var mask = item.QualifiedCharacters.Aggregate(0, (bits, c) => bits | (1 << (c.Number >> 2)));
        return mask == 0 ? AllClasses : mask & AllClasses;
    }
}
