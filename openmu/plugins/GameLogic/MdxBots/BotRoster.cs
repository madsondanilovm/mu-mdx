// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

/// <summary>One bot of ours: who it is and how strong it starts. Classes are OpenMU's class numbers.</summary>
public sealed record BotProfile(string Name, byte Class, int Level, BotRole Role);

/// <summary>A warp list entry a bot may hunt at, from the level it can live there.</summary>
public sealed record BotGround(string Warp, int MinLevel);

/// <summary>The forty bots: eight of OpenMU's bot accounts with five characters each, in this order.</summary>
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
        new("LipePK", DarkKnight, 225, BotRole.Killer),
        new("xMataMatax", DarkWizard, 215, BotRole.Killer),
        new("CoringaPK", MagicGladiator, 220, BotRole.Killer),
        new("ReiDoPK", DarkLord, 230, BotRole.Killer),
        new("DonoDoSpot", DarkKnight, 210, BotRole.Killer),
        new("BrunaoBK", DarkKnight, 240, BotRole.Guardian),
        new("Marquinhos", FairyElf, 225, BotRole.Guardian),
        new("PaladinoBR", DarkLord, 235, BotRole.Guardian),
        new("LariSM", DarkWizard, 228, BotRole.Guardian),
        new("TioRafa", MagicGladiator, 232, BotRole.Guardian),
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
        new("jake", DarkKnight, 66, BotRole.Foreigner),
        new("emma", FairyElf, 79, BotRole.Foreigner),
        new("dylan", DarkWizard, 91, BotRole.Foreigner),
        new("kowalski", DarkKnight, 102, BotRole.Foreigner),
        new("ivan", MagicGladiator, 113, BotRole.Foreigner),
        new("oliver", DarkWizard, 121, BotRole.Foreigner),
        new("sofia", Summoner, 132, BotRole.Foreigner),
        new("liam", DarkKnight, 143, BotRole.Foreigner),
        new("noah", FairyElf, 152, BotRole.Foreigner),
        new("viktor", DarkLord, 164, BotRole.Foreigner),
    ];

    /// <summary>The starting maps, where the newbies stay for good.</summary>
    public static readonly BotGround[] NewbieGrounds =
        [new("Noria", 1), new("Lorencia", 1), new("Elveland", 1), new("Devias2", 25), new("Devias3", 25)];

    /// <summary>Where the strong ones hunt; named twice, picked twice as often.</summary>
    public static readonly BotGround[] StrongGrounds =
        [new("Aida1", 150), new("Aida1", 150), new("Aida2", 150), new("Lorencia", 1), new("Devias2", 1), new("Tarkan", 140), new("Karutan1", 170), new("Noria", 1)];

    /// <summary>Where a strong one goes when it could not land a hit on its map.</summary>
    public static readonly BotGround[] EasierGrounds = [new("Atlans3", 90), new("LostTower5", 60), new("Atlans", 70), new("Devias3", 20)];

    /// <summary>The way up of those who only level: each hunts at one of the best few its level allows.</summary>
    public static readonly BotGround[] LevelingGrounds =
        [new("Devias2", 1), new("Devias3", 1), new("Dungeon", 50), new("Dungeon2", 60), new("LostTower", 65), new("LostTower3", 80), new("Atlans", 90), new("LostTower5", 105), new("Atlans2", 115), new("Atlans3", 130),
         new("LostTower7", 150), new("Tarkan", 180), new("Aida1", 190), new("Tarkan2", 205), new("Karutan1", 220), new("Aida2", 230), new("KanturuRuins1", 250), new("KanturuRuins2", 270)];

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
    public static bool Levels(BotRole role) => role is BotRole.Regular or BotRole.Foreigner;

    public static string LoginName(int account) => $"bot{account + 1:D4}";
}
