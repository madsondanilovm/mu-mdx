// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxEvents;

/// <summary>Zen and items (group, number, how many, name).</summary>
public sealed record EventPrize(int Zen, params (byte Group, short Number, int Count, string Name)[] Items);

/// <summary>
/// What an event is worth. A reset costs 10 million zen and an hour online gives one Bless, so a good place is worth a few of
/// either. No equipment: that is what Master Resets are for. Chaos Castle runs each hour, Blood Castle each two, Devil Square each four.
/// </summary>
public static class EventPrizes
{
    private const int Million = 1_000_000;

    /// <summary>How likely a feather is for who brought the weapon back, for each tier.</summary>
    private const double FeatherChance = 0.1;

    /// <summary>By the place in monsters killed.</summary>
    public static EventPrize DevilSquare(int level, int place)
    {
        var tier = Tier(level);
        return place switch
        {
            1 => new(level * 6 * Million, Bless(2 + tier), Soul(2 + tier), Life(tier), Creation(tier - 2), Chaos(2)),
            2 => new(level * 4 * Million, Bless(1 + tier), Soul(1 + tier), Life(tier - 1), Chaos(1)),
            3 => new(level * 3 * Million, Bless(tier), Soul(1 + tier), Chaos(1)),
            _ => new(level * Million, Bless(1), Soul(1), Chaos(1)),
        };
    }

    /// <summary>For the party which brought the weapon back, and something for the others.</summary>
    public static EventPrize BloodCastle(int level, bool won, bool broughtTheWeapon)
    {
        var tier = Tier(level);
        var feather = broughtTheWeapon && Rand.NextRandomBool(FeatherChance * tier) ? 1 : 0;
        return won
            ? new(level * 4 * Million, Bless(1 + tier), Soul(1 + tier), Life((tier + 1) / 2), Chaos(2), (13, 14, feather, "Loch's Feather"))
            : new(level * Million, Soul(1), Chaos(1));
    }

    /// <summary>For the last one standing, or the most kills when the time is up; the others left alive get a jewel.</summary>
    public static EventPrize ChaosCastle(int level, int place)
    {
        var tier = Tier(level);
        return place == 1
            ? new(level * 3 * Million, Bless(tier), Soul(tier), Life((tier + 1) / 2), Creation(tier - 2), Chaos(1))
            : new(level * Million / 2, Soul(1));
    }

    /// <summary>Levels 1 and 2 are the first tier, 7 and 8 the fourth.</summary>
    private static int Tier(int level) => Math.Clamp((level + 1) / 2, 1, 4);

    private static (byte Group, short Number, int Count, string Name) Bless(int count) => (14, 13, count, "Bless");

    private static (byte Group, short Number, int Count, string Name) Soul(int count) => (14, 14, count, "Soul");

    private static (byte Group, short Number, int Count, string Name) Life(int count) => (14, 16, count, "Life");

    private static (byte Group, short Number, int Count, string Name) Creation(int count) => (14, 22, count, "Creation");

    private static (byte Group, short Number, int Count, string Name) Chaos(int count) => (12, 15, count, "Chaos");
}
