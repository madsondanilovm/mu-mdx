// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

using System.Collections.Concurrent;
using System.Reflection;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Bots;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.Persistence;

/// <summary>What we use of OpenMU's bots that it keeps internal. Looked up once at start, so a renamed member fails loudly there.</summary>
internal static class BotInternals
{
    private const BindingFlags Hidden = BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public;

    private static readonly Type GeneratorType = typeof(BotPlayer).Assembly.GetType("MUnique.OpenMU.GameLogic.Bots.BotGenerator", true)!;
    private static readonly Type NavigatorType = typeof(BotPlayer).Assembly.GetType("MUnique.OpenMU.GameLogic.Bots.BotNavigator", true)!;
    private static readonly MethodInfo Create = Need(GeneratorType.GetMethod("CreateCharacter", Hidden), "BotGenerator.CreateCharacter");
    private static readonly FieldInfo Navigator = Need(typeof(BotPlayer).GetField("_navigator", Hidden), "BotPlayer._navigator");
    private static readonly FieldInfo LastWarp = Need(NavigatorType.GetField("_lastWarpUtc", Hidden), "BotNavigator._lastWarpUtc");
    private static readonly FieldInfo HasDestination = Need(NavigatorType.GetField("_hasDestination", Hidden), "BotNavigator._hasDestination");
    private static readonly FieldInfo TravelPath = Need(NavigatorType.GetField("_travelPath", Hidden), "BotNavigator._travelPath");
    private static readonly PropertyInfo PendingActions = Need(typeof(OfflinePlayer).GetProperty("PendingBotActions", Hidden), "OfflinePlayer.PendingBotActions");
    private static readonly PropertyInfo Invite = Need(typeof(OfflinePlayer).GetProperty("PendingPartyInvite", Hidden), "OfflinePlayer.PendingPartyInvite");
    private static readonly PropertyInfo Shopping = Need(typeof(OfflinePlayer).GetProperty("IsOnShoppingTrip", Hidden), "OfflinePlayer.IsOnShoppingTrip");
    private static readonly PropertyInfo LastAttack = Need(typeof(OfflinePlayer).GetProperty("LastAttackUtc", Hidden), "OfflinePlayer.LastAttackUtc");
    private static readonly MethodInfo Aggressor = Need(typeof(OfflinePlayer).GetMethod("RegisterAggressor", Hidden), "OfflinePlayer.RegisterAggressor");

    public static object NewGenerator(IGameContext context, ILogger logger) => Activator.CreateInstance(GeneratorType, context, logger)!;

    public static void CreateCharacter(object generator, IPlayerContext context, Account account, string name, CharacterClass characterClass, int level, byte slot, long[] experienceTable)
        => Create.Invoke(generator, [context, account, name, characterClass, level, slot, experienceTable, 0, null]);

    /// <summary>Keeps OpenMU's own map choice waiting: we say where these bots go.</summary>
    public static void HoldMapChoice(BotPlayer bot)
    {
        if (Navigator.GetValue(bot) is { } navigator)
        {
            LastWarp.SetValue(navigator, DateTime.UtcNow);
        }
    }

    public static void ForgetRoute(BotPlayer bot)
    {
        if (Navigator.GetValue(bot) is { } navigator)
        {
            HasDestination.SetValue(navigator, false);
            TravelPath.SetValue(navigator, null);
        }
    }

    /// <summary>Runs in the bot's own tick, the only place where its attributes and map may change safely.</summary>
    public static void Enqueue(BotPlayer bot, Func<ValueTask> action) => ((ConcurrentQueue<Func<ValueTask>>)PendingActions.GetValue(bot)!).Enqueue(action);

    public static bool HasInvite(BotPlayer bot) => Invite.GetValue(bot) is not null;

    public static void DropInvite(BotPlayer bot)
    {
        Invite.SetValue(bot, null);
        bot.LastPartyRequester = null;
    }

    public static bool IsShopping(BotPlayer bot) => (bool)Shopping.GetValue(bot)!;

    public static DateTime LastAttackUtc(BotPlayer bot) => (DateTime)LastAttack.GetValue(bot)!;

    public static void ResetLastAttack(BotPlayer bot) => LastAttack.SetValue(bot, DateTime.UtcNow);

    public static void Hunt(BotPlayer bot, Player target) => Aggressor.Invoke(bot, [target]);

    private static T Need<T>(T? member, string name)
        where T : class
        => member ?? throw new InvalidOperationException($"OpenMU no longer has {name}; the MDx bots need an update.");
}
