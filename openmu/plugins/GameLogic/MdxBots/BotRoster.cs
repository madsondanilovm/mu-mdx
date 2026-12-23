// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

/// <summary>What a bot does with its days. None of them speaks or attacks first.</summary>
public enum BotRole
{
    /// <summary>Stays on the starting maps.</summary>
    Newbie,

    /// <summary>Strong from the start, on the hard maps.</summary>
    Veteran,

    /// <summary>Starts average and levels for good.</summary>
    Regular,
}

/// <summary>One bot of ours: who it is and how strong it starts. Classes are OpenMU's class numbers.</summary>
public sealed record BotProfile(string Name, byte Class, int Level, BotRole Role);

/// <summary>A warp list entry a bot may hunt at, from the level it can live there.</summary>
public sealed record BotGround(string Warp, int MinLevel);

/// <summary>The sixty bots: twelve of OpenMU's bot accounts with five characters each, in this order.</summary>
public static class BotRoster
{
    public const int PerAccount = 5;

    private const byte DarkWizard = 0;
    private const byte DarkKnight = 4;
    private const byte FairyElf = 8;
    private const byte MagicGladiator = 12;
    private const byte DarkLord = 16;
    private const byte Summoner = 20;

    public static readonly BotProfile[] All =
    [
        new("Luquinhaas", DarkKnight, 14, BotRole.Newbie),
        new("ronaldo", DarkKnight, 27, BotRole.Newbie),
        new("Juninhu07", DarkWizard, 18, BotRole.Newbie),
        new("MariaElf", FairyElf, 22, BotRole.Newbie),
        new("TioZe", DarkKnight, 35, BotRole.Newbie),
        new("gabrielzin", DarkWizard, 31, BotRole.Newbie),
        new("VitinhoBR", FairyElf, 16, BotRole.Newbie),
        new("dudinha", Summoner, 25, BotRole.Newbie),
        new("ZeDoMu", DarkKnight, 38, BotRole.Newbie),
        new("Cleitinho", DarkWizard, 12, BotRole.Newbie),
        new("LipePK", DarkKnight, 225, BotRole.Veteran),
        new("xMataMatax", DarkWizard, 215, BotRole.Veteran),
        new("CoringaPK", MagicGladiator, 220, BotRole.Veteran),
        new("ReiDoPK", DarkLord, 230, BotRole.Veteran),
        new("DonoDoSpot", DarkKnight, 210, BotRole.Veteran),
        new("BrunaoBK", DarkKnight, 240, BotRole.Veteran),
        new("Marquinhos", FairyElf, 225, BotRole.Veteran),
        new("PaladinoBR", DarkLord, 235, BotRole.Veteran),
        new("LariSM", DarkWizard, 228, BotRole.Veteran),
        new("TioRafa", MagicGladiator, 232, BotRole.Veteran),
        new("thiaguin", DarkKnight, 62, BotRole.Regular),
        new("pedrinhoo", DarkWizard, 74, BotRole.Regular),
        new("aninhaelf", FairyElf, 85, BotRole.Regular),
        new("juaozin", DarkKnight, 96, BotRole.Regular),
        new("bielzinho", MagicGladiator, 118, BotRole.Regular),
        new("carol123", Summoner, 104, BotRole.Regular),
        new("nandinho", DarkWizard, 127, BotRole.Regular),
        new("matheusdk", DarkKnight, 139, BotRole.Regular),
        new("leozera", FairyElf, 146, BotRole.Regular),
        new("duduzera", DarkLord, 158, BotRole.Regular),
        new("jake", DarkKnight, 66, BotRole.Regular),
        new("emma", FairyElf, 79, BotRole.Regular),
        new("dylan", DarkWizard, 91, BotRole.Regular),
        new("kowalski", DarkKnight, 102, BotRole.Regular),
        new("ivan", MagicGladiator, 113, BotRole.Regular),
        new("oliver", DarkWizard, 121, BotRole.Regular),
        new("sofia", Summoner, 132, BotRole.Regular),
        new("liam", DarkKnight, 143, BotRole.Regular),
        new("noah", FairyElf, 152, BotRole.Regular),
        new("viktor", DarkLord, 164, BotRole.Regular),
        new("caiozera", DarkKnight, 68, BotRole.Regular),
        new("bia", FairyElf, 77, BotRole.Regular),
        new("wesley", DarkWizard, 88, BotRole.Regular),
        new("rafinha", MagicGladiator, 99, BotRole.Regular),
        new("isadora", Summoner, 110, BotRole.Regular),
        new("lucas", DarkKnight, 122, BotRole.Regular),
        new("camila", FairyElf, 133, BotRole.Regular),
        new("otavio", DarkLord, 148, BotRole.Regular),
        new("heitor", DarkWizard, 156, BotRole.Regular),
        new("mason", DarkKnight, 168, BotRole.Regular),
        new("ethan", DarkWizard, 176, BotRole.Regular),
        new("olivia", FairyElf, 184, BotRole.Regular),
        new("lucca", MagicGladiator, 195, BotRole.Regular),
        new("mateo", DarkLord, 206, BotRole.Regular),
        new("yasmin", Summoner, 215, BotRole.Regular),
        new("Arthur", DarkKnight, 245, BotRole.Veteran),
        new("Helena", FairyElf, 238, BotRole.Veteran),
        new("Samuel", DarkWizard, 250, BotRole.Veteran),
        new("Leandro", MagicGladiator, 242, BotRole.Veteran),
        new("Augusto", DarkLord, 255, BotRole.Veteran),
    ];

    /// <summary>The starting maps, where the newbies stay for good.</summary>
    public static readonly BotGround[] NewbieGrounds =
        [new("Noria", 1), new("Lorencia", 1), new("Elveland", 1), new("Devias2", 25), new("Devias3", 25), new("Elveland2", 20), new("Dungeon", 35)];

    /// <summary>Where the strong ones hunt; named twice, picked twice as often.</summary>
    public static readonly BotGround[] StrongGrounds =
        [new("Aida1", 150), new("Aida1", 150), new("Aida2", 150), new("Lorencia", 1), new("Devias2", 1), new("Tarkan", 140), new("Karutan1", 170), new("Noria", 1), new("Tarkan2", 200), new("KanturuRuins1", 220), new("KanturuRuins2", 230), new("Karutan2", 230), new("Vulcanus", 220), new("Elveland3", 80), new("Icarus", 200)];

    /// <summary>Where a strong one goes when it could not land a hit on its map.</summary>
    public static readonly BotGround[] EasierGrounds = [new("Atlans3", 90), new("LostTower5", 60), new("Atlans", 70), new("Devias3", 20)];

    /// <summary>The way up of those who only level: each hunts at one of the best few its level allows.</summary>
    public static readonly BotGround[] LevelingGrounds =
        [new("Devias2", 1), new("Devias3", 1), new("Dungeon", 50), new("Dungeon2", 60), new("LostTower", 65), new("Elveland3", 70), new("LostTower3", 80), new("Atlans", 90), new("LostTower5", 105), new("Atlans2", 115), new("Atlans3", 130),
         new("LostTower7", 150), new("Tarkan", 180), new("Aida1", 190), new("Icarus", 200), new("Tarkan2", 205), new("Karutan1", 220), new("Vulcanus", 225), new("Aida2", 230), new("KanturuRuins1", 250), new("KanturuRuins2", 270), new("Karutan2", 280)];

    public static int Accounts => All.Length / PerAccount;

    /// <summary>The profile behind a bot account's character, or null for a bot that is not ours.</summary>
    public static BotProfile? Find(string? loginName, byte slot)
    {
        if (loginName is not { Length: 7 } || !loginName.StartsWith("bot", StringComparison.Ordinal) || !int.TryParse(loginName.AsSpan(3), out var account))
        {
            return null;
        }

        var index = ((account - 1) * PerAccount) + slot;
        return slot < PerAccount && index >= 0 && index < All.Length ? All[index] : null;
    }

    /// <summary>The ones who only level: they start average, attack nobody and grow for good.</summary>
    public static bool Levels(BotRole role) => role == BotRole.Regular;

    public static string LoginName(int account) => $"bot{account + 1:D4}";
}
