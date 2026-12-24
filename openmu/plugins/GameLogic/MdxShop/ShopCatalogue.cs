// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.GameLogic.Attributes;

/// <summary>One thing the shop sells. Price, daily limit, tag and whether it is for sale can be changed in the game (`mu_plugins.shop_price`).</summary>
/// <param name="Id">group-number-level-variant-days, or vip-days.</param>
/// <param name="Days">Days a rented item stays, or a VIP lasts; 0 is for good.</param>
/// <param name="Daily">How many an account may take a day; 0 is no limit.</param>
/// <param name="Classes">Bit per class family: DW DK Elf MG DL Summoner RF.</param>
internal sealed record ShopProduct(string Id, string Category, ItemDefinition? Item, byte Level, string Variant, int Days, int Price, int Daily, int Classes, string Tag, bool Featured)
{
    public bool OnSale { get; init; } = true;
}

/// <summary>Everything the MD Shop has, read from the game's own item table; the values here are only the first ones.</summary>
internal static class ShopCatalogue
{
    private const int AllClasses = 0b111_1111;
    private const int LevelCap = 380;
    private const byte GearLevel = 7;

    /// <summary>The ten items of the class quests: number and level in group 14, and whose quest asks for it.</summary>
    private static readonly (short Number, byte Level, int Classes)[] QuestItems =
    [
        (23, 0, 0b010_0111), (24, 0, 0b000_0010), (25, 0, 0b000_0100), (26, 0, 0b000_0001), (68, 0, 0b010_0000),
        (23, 1, 0b010_0111), (24, 1, 0b000_0010), (65, 0, AllClasses), (66, 0, AllClasses), (67, 0, AllClasses),
    ];

    /// <summary>Rented pets: number in group 13, variant, days, price.</summary>
    private static readonly (short Number, string Variant, int Days, int Price, string Tag)[] Pets =
    [
        (37, "red", 15, 600, ""), (37, "red", 30, 1000, ""), (37, "blue", 15, 900, ""), (37, "blue", 30, 1500, ""),
        (37, "black", 15, 1200, ""), (37, "black", 30, 2000, "new"), (37, "gold", 15, 2000, "limited"), (37, "gold", 30, 3800, "limited"),
        (64, "", 15, 700, ""), (64, "", 30, 1300, ""), (65, "", 15, 500, ""), (65, "", 30, 900, ""),
        (80, "", 15, 700, "new"), (80, "", 30, 1200, "new"), (106, "", 15, 700, ""), (106, "", 30, 1200, ""), (123, "", 15, 700, ""), (123, "", 30, 1200, ""),
        (0, "", 0, 100, ""), (1, "", 0, 100, ""), (2, "", 0, 150, ""), (3, "", 0, 600, ""), (4, "", 0, 1200, ""), (5, "", 0, 1200, ""),
    ];

    private static readonly Dictionary<(byte, short), int> Jewels = new()
    {
        [(14, 13)] = 60, [(14, 14)] = 50, [(12, 15)] = 30, [(14, 16)] = 150, [(14, 22)] = 120, [(14, 31)] = 150,
        [(14, 41)] = 80, [(14, 42)] = 200, [(14, 43)] = 60, [(14, 44)] = 120,
    };

    private static readonly Dictionary<short, int> Wings = new()
    {
        [0] = 1500, [1] = 1500, [2] = 1500, [41] = 1500, [3] = 3000, [4] = 3000, [5] = 3000, [6] = 3000, [42] = 3000, [49] = 2500,
    };

    /// <summary>Not for sale: event rewards that open an event by themselves, the game master's box, and what has no use without its season.</summary>
    private static readonly HashSet<(byte, short)> Left = [(13, 19), (14, 51), (14, 52), (14, 99), (13, 67), (13, 39), (13, 40), (13, 41), (14, 63)];

    private static readonly HashSet<string> Shown =
        ["vip-30", "vip-7", "13-37-0-black-30", "13-37-0-gold-30", "13-80-0--30", "13-64-0--30", "12-5-0--0", "12-4-0--0", "12-3-0--0", "14-13-0--0", "14-14-0--0", "14-16-0--0"];

    public static List<ShopProduct> Build(GameConfiguration configuration)
    {
        var items = configuration.Items.GroupBy(i => (i.Group, i.Number)).ToDictionary(g => g.Key, g => g.First());
        var products = new List<ShopProduct>
        {
            Product("vip", null, 0, string.Empty, 7, 600, 0, AllClasses, string.Empty, "vip-7"),
            Product("vip", null, 0, string.Empty, 30, 2000, 0, AllClasses, "new", "vip-30"),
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
            if (item.IsQuestItem || item.IsBoundToCharacter || Left.Contains((item.Group, item.Number)) || string.IsNullOrWhiteSpace(item.Name.ToString())
                || item.Requirements.Any(r => Equals(r.Attribute, Stats.Level) && r.MinimumValue >= LevelCap))
            {
                continue;
            }

            products.Add(Default(item));
        }

        return products;
    }

    private static ShopProduct Product(string category, ItemDefinition? item, byte level, string variant, int days, int price, int daily, int classes, string tag = "", string? id = null)
    {
        id ??= $"{item!.Group}-{item.Number}-{level}-{variant}-{days}";
        return new ShopProduct(id, category, item, level, variant, days, price, daily, classes, tag, Shown.Contains(id));
    }

    private static ShopProduct Default(ItemDefinition item)
    {
        var classes = ClassesOf(item);
        if (Jewels.TryGetValue((item.Group, item.Number), out var jewel))
        {
            return Product("upgrade", item, 0, string.Empty, 0, jewel, 0, AllClasses);
        }

        if (item.Name.ToString().StartsWith("Packed ", StringComparison.Ordinal))
        {
            // A pack of ten for the price of nine.
            return Product("upgrade", item, 0, string.Empty, 0, 450, 0, AllClasses);
        }

        if ((item.Group == 12 && Wings.ContainsKey(item.Number)) || item is { Group: 13, Number: 30 })
        {
            return Product("wings", item, 0, string.Empty, 0, item.Group == 12 ? Wings[item.Number] : 2500, 0, classes);
        }

        if (item.Skill is not null && item.ItemSlot is null && item.Group is 12 or 15)
        {
            return Product("spells", item, 0, string.Empty, 0, 0, 1, classes);
        }

        var worth = 100 + ((item.DropLevel * 7 / 50) * 50) + (item.MaximumSockets > 0 ? 600 : 0);
        if (item.Group <= 5 && item.ItemSlot is not null)
        {
            return Product("weapons", item, item.IsAmmunition ? (byte)0 : GearLevel, string.Empty, 0, item.IsAmmunition ? 10 : worth, 0, classes);
        }

        if (item.Group is >= 6 and <= 11)
        {
            return Product("armors", item, GearLevel, string.Empty, 0, worth, 0, classes);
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
