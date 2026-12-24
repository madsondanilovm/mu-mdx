// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.Bots;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Character;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Gives OpenMU's bots a life: newbies on the starting maps, veterans on the hard ones and the rest levelling
/// their way up; and shop keepers in the towns (<see cref="ShopKeepers"/>). They never speak and never attack
/// first; OpenMU's own self defense and revenge hit back who attacks them. The hunters run only with MU_BOTS=on and the keepers only with MU_SHOPS=on, beside
/// OpenMU's own bot feature, which stays off: that one would spread them over all game servers.
/// See ../../../readme.md.
/// </summary>
[PlugIn]
[Display(Name = "MDx Bots", Description = "The server's bots and their shops: names, maps and goods (MU_BOTS, MU_SHOPS).")]
[Guid("c1f2a6de-54b7-4b0e-9c39-0a7e6d2f8b15")]
public class MdxBotsPlugIn : IPeriodicTaskPlugIn, IPlayerStateChangedPlugIn
{
    private const int NewbieLevelCap = 60;
    /// <summary>Who is this many levels below a leveling bot keeps the spot.</summary>
    private const int BeginnerGap = 20;
    private const int SeenRange = 12;

    private static readonly TimeSpan Barren = TimeSpan.FromMinutes(3);

    private static readonly TimeSpan StartupDelay = TimeSpan.FromSeconds(20);
    private static readonly TimeSpan RollCall = TimeSpan.FromMinutes(1);

    private static readonly bool HasHunters = Environment.GetEnvironmentVariable("MU_BOTS") == "on";
    private static readonly bool HasShops = Environment.GetEnvironmentVariable("MU_SHOPS") == "on";

    private readonly ConditionalWeakTable<BotPlayer, Mind> _minds = new();
    private readonly BotManager _manager = new();
    private readonly ShopKeepers _shops = new();
    private readonly DateTime _startUtc = DateTime.UtcNow + StartupDelay;
    private DateTime _nextRollCallUtc;
    private bool _created;
    private int _running;

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        // All of them on the first game server, the one the players are on.
        if (!(HasHunters || HasShops) || gameContext is not IGameServerContext { Id: 0 } || DateTime.UtcNow < this._startUtc
            || Interlocked.CompareExchange(ref this._running, 1, 0) != 0)
        {
            return;
        }

        var logger = gameContext.LoggerFactory.CreateLogger<MdxBotsPlugIn>();
        try
        {
            if (HasHunters)
            {
                await this.CallRollAsync(gameContext, logger).ConfigureAwait(false);
            }

            var players = await gameContext.GetPlayersAsync().ConfigureAwait(false);
            if (HasShops)
            {
                await this._shops.TickAsync(gameContext, players, logger).ConfigureAwait(false);
            }

            foreach (var bot in players.OfType<BotPlayer>())
            {
                if (this.MindOf(bot) is { } mind && bot.IsAlive && bot.CurrentMap is not null && bot.PlayerState.CurrentState == PlayerState.EnteredWorld)
                {
                    try
                    {
                        await LiveAsync(bot, mind).ConfigureAwait(false);
                    }
                    catch (Exception ex)
                    {
                        logger.LogError(ex, "MDx bots: {Name} stumbled.", bot.Name);
                    }
                }
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "MDx bots failed.");
        }
        finally
        {
            Interlocked.Exchange(ref this._running, 0);
        }
    }

    /// <inheritdoc />
    public void ForceStart()
    {
        // Runs every second anyway.
    }

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (previousState == PlayerState.CharacterSelection && currentState == PlayerState.EnteredWorld
            && player is BotPlayer bot && this.MindOf(bot) is { } mind)
        {
            Pardon(bot);
            bot.Attributes?.AddElement(mind.Pace, Stats.ExperienceRate);
        }

        return ValueTask.CompletedTask;
    }

    /// <summary>A bot is never an outlaw: hitting back costs it nothing, and who was one before is one no more.</summary>
    private static bool Pardon(BotPlayer bot)
    {
        if (bot.SelectedCharacter is not { } character || (character.State == HeroState.Normal && character.PlayerKillCount == 0))
        {
            return false;
        }

        character.State = HeroState.Normal;
        character.StateRemainingSeconds = 0;
        character.PlayerKillCount = 0;
        return true;
    }

    /// <summary>Creates the missing accounts once, then brings in who is not online and restarts who got stuck.</summary>
    private async ValueTask CallRollAsync(GameContext gameContext, ILogger logger)
    {
        if (DateTime.UtcNow < this._nextRollCallUtc)
        {
            return;
        }

        this._nextRollCallUtc = DateTime.UtcNow + RollCall;
        if (!this._created)
        {
            await BotCreator.EnsureAsync(gameContext, logger).ConfigureAwait(false);
            this._created = true;
        }

        foreach (var stuck in this._manager.Bots.Where(b => b.AwaitsFaultRestart))
        {
            stuck.AwaitsFaultRestart = false;
            await this._manager.RestartBotAsync(gameContext, stuck).ConfigureAwait(false);
        }

        for (var index = 0; index < BotRoster.All.Length; index++)
        {
            var login = BotRoster.LoginName(index / BotRoster.PerAccount);
            var slot = (byte)(index % BotRoster.PerAccount);
            if (!this._manager.IsActive(login, slot))
            {
                await this._manager.SpawnBotAsync(gameContext, login, slot).ConfigureAwait(false);
            }
        }
    }

    private Mind? MindOf(BotPlayer bot)
    {
        if (this._minds.TryGetValue(bot, out var known))
        {
            return known;
        }

        return bot.Account?.LoginName is { } login && bot.SelectedCharacter is { } character && BotRoster.Find(login, character.CharacterSlot) is { } profile
            ? this._minds.GetValue(bot, _ => new Mind(profile))
            : null;
    }

    private static async ValueTask LiveAsync(BotPlayer bot, Mind mind)
    {
        if (Pardon(bot))
        {
            await bot.ForEachWorldObserverAsync<IUpdateCharacterHeroStatePlugIn>(p => p.UpdateCharacterHeroStateAsync(bot), false).ConfigureAwait(false);
        }

        var withPlayer = bot.Party?.PartyList.Any(m => m is Player and not OfflinePlayer) == true;
        if (bot.Party is { } party && !withPlayer)
        {
            // OpenMU groups its bots by level; ours each go their own way.
            await party.KickMySelfAsync(bot).ConfigureAwait(false);
        }

        if (mind.Role != BotRole.Veteran && BotInternals.HasInvite(bot))
        {
            BotInternals.DropInvite(bot);
        }

        if (mind.Role == BotRole.Regular && mind.IsDone("yield", TimeSpan.FromSeconds(5))
            && bot.CurrentMap!.GetAttackablesInRange(bot.Position, SeenRange).OfType<Player>().Any(p => p is not OfflinePlayer && p.IsAlive
                && p.Level + BeginnerGap < bot.Level && !p.IsAtSafezone() && p.SelectedCharacter is { CharacterStatus: < CharacterStatus.GameMaster })
            && mind.IsDone("yielded", TimeSpan.FromMinutes(2)))
        {
            // The spot belongs to the beginner: hunt elsewhere.
            mind.NextMoveUtc = DateTime.UtcNow.AddSeconds(3);
        }

        if (!withPlayer)
        {
            BotInternals.HoldMapChoice(bot);
            MoveOn(bot, mind);
        }

        if (mind.Role == BotRole.Newbie && mind.Pace.Value > 0 && bot.Level >= NewbieLevelCap)
        {
            BotInternals.Enqueue(bot, () =>
            {
                mind.Pace.Value = 0;
                return ValueTask.CompletedTask;
            });
        }
    }

    /// <summary>The hardest few of the grounds the level allows, so a bot moves up as it grows.</summary>
    private static List<BotGround> LevelingGrounds(int level) => BotRoster.LevelingGrounds.Where(g => g.MinLevel <= Math.Max(level, 1)).TakeLast(4).ToList();

    private static void MoveOn(BotPlayer bot, Mind mind)
    {
        // Back in a starting town, dead or done shopping: the strong ones leave before they swing at its gates.
        if (mind.Role != BotRole.Newbie && bot.CurrentMap!.MapId is 0 or 3 && !BotInternals.IsShopping(bot) && mind.IsDone("leave town", TimeSpan.FromSeconds(20)))
        {
            mind.NextMoveUtc = DateTime.UtcNow;
        }

        var barren = DateTime.UtcNow - BotInternals.LastAttackUtc(bot) > Barren;
        if ((DateTime.UtcNow < mind.NextMoveUtc && !(barren && DateTime.UtcNow - mind.LastMoveUtc > Barren))
            || bot.CurrentMiniGame is not null || BotInternals.IsShopping(bot))
        {
            return;
        }

        var level = bot.Level;
        var here = bot.CurrentMap!.Definition;
        var grounds = BotRoster.Levels(mind.Role) ? LevelingGrounds(barren ? level - 40 : level)
            : (mind.Role == BotRole.Newbie ? BotRoster.NewbieGrounds : barren ? BotRoster.EasierGrounds : BotRoster.StrongGrounds).Where(g => g.MinLevel <= level).ToList();
        var warps = bot.GameContext.Configuration.WarpList;
        ExitGate? GateOf(BotGround ground) => warps.FirstOrDefault(w => string.Equals(w.Name.ToString(), ground.Warp, StringComparison.OrdinalIgnoreCase))?.Gate;

        var gates = grounds.Select(GateOf).OfType<ExitGate>().ToList();
        var others = gates.Where(g => !Equals(g.Map, here)).ToList();
        var choice = others.Count > 0 ? others : gates;
        mind.LastMoveUtc = DateTime.UtcNow;
        mind.NextMoveUtc = DateTime.UtcNow.AddMinutes(Random.Shared.Next(20, 45));
        BotInternals.ResetLastAttack(bot);
        if (choice.Count == 0)
        {
            return;
        }

        var gate = choice[Random.Shared.Next(choice.Count)];
        BotInternals.Enqueue(bot, async () =>
        {
            if (bot.IsAlive && bot.PlayerState.CurrentState == PlayerState.EnteredWorld)
            {
                BotInternals.ForgetRoute(bot);
                bot.Logger.LogInformation("MDx bots: {Name} ({Level}) goes to {Map}.", bot.Name, bot.Level, gate.Map?.Name);
                await bot.WarpToAsync(gate).ConfigureAwait(false);
            }
        });
    }

    /// <summary>What a bot has in mind; gone with the bot.</summary>
    private sealed class Mind(BotProfile profile)
    {
        private readonly Dictionary<string, DateTime> _until = new();

        public BotRole Role => profile.Role;

        /// <summary>Slows the levelling: at the server's rate the newbies would outgrow the starting maps in a day.</summary>
        public SimpleElement Pace { get; } = new(profile.Role == BotRole.Newbie ? 0.05f : 0.3f, AggregateType.Multiplicate);

        /// <summary>The bots come up together; they leave for their maps one after another.</summary>
        public DateTime NextMoveUtc { get; set; } = DateTime.UtcNow.AddSeconds(Random.Shared.Next(5, 90));

        public DateTime LastMoveUtc { get; set; } = DateTime.UtcNow;

        /// <summary>True once per <paramref name="every"/>.</summary>
        public bool IsDone(string what, TimeSpan every)
        {
            if (this._until.TryGetValue(what, out var until) && until > DateTime.UtcNow)
            {
                return false;
            }

            this._until[what] = DateTime.UtcNow + every;
            return true;
        }
    }
}
