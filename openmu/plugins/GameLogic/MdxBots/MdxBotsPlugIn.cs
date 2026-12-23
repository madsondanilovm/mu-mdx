// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

using System.Collections.Concurrent;
using System.ComponentModel;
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
using MUnique.OpenMU.GameLogic.Views;
using MUnique.OpenMU.GameLogic.Views.Character;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Gives OpenMU's bots a character: ten newbies on the starting maps, five outlaws who pick fights, five
/// good ones who hunt the outlaws and twenty who only level; and shop keepers in the towns (<see cref="ShopKeepers"/>). OpenMU's bots do the hunting; this says who they are, where they go, whom they
/// fight and what they say. Runs only with MU_BOTS=on, beside OpenMU's own bot feature, which stays off:
/// that one would spread them over all game servers. See ../../../readme.md.
/// </summary>
[PlugIn]
[Display(Name = "MDx Bots", Description = "The server's bots and their shops: names, maps, chat, fights and goods (MU_BOTS).")]
[Guid("c1f2a6de-54b7-4b0e-9c39-0a7e6d2f8b15")]
public class MdxBotsPlugIn : IPeriodicTaskPlugIn, IPlayerStateChangedPlugIn, IChatMessageReceivedPlugIn, IAttackableGotKilledPlugIn
{
    /// <summary>Players below this level only get talked to, never attacked first.</summary>
    private const int MinVictimLevel = 60;
    private const int NewbieLevelCap = 60;
    /// <summary>Who is this many levels below a leveling bot keeps the spot.</summary>
    private const int BeginnerGap = 20;
    private const int TalkRange = 9;
    private const int WarnRange = 5;
    private const int FightRange = 12;

    private static readonly TimeSpan FightTimeout = TimeSpan.FromSeconds(45);
    private static readonly TimeSpan Barren = TimeSpan.FromMinutes(3);

    private static readonly TimeSpan StartupDelay = TimeSpan.FromSeconds(20);
    private static readonly TimeSpan RollCall = TimeSpan.FromMinutes(1);

    private static readonly bool IsOn = Environment.GetEnvironmentVariable("MU_BOTS") == "on";

    private readonly ConditionalWeakTable<BotPlayer, Mind> _minds = new();
    private readonly BotManager _manager = new();
    private readonly ShopKeepers _shops = new();
    private readonly Queue<string> _recent = new();
    private readonly DateTime _startUtc = DateTime.UtcNow + StartupDelay;
    private DateTime _nextRollCallUtc;
    private bool _created;
    private int _running;

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        // All of them on the first game server, the one the players are on.
        if (!IsOn || gameContext is not IGameServerContext { Id: 0 } || DateTime.UtcNow < this._startUtc
            || Interlocked.CompareExchange(ref this._running, 1, 0) != 0)
        {
            return;
        }

        var logger = gameContext.LoggerFactory.CreateLogger<MdxBotsPlugIn>();
        try
        {
            await this.CallRollAsync(gameContext, logger).ConfigureAwait(false);
            var players = await gameContext.GetPlayersAsync().ConfigureAwait(false);
            await this._shops.TickAsync(gameContext, players, logger).ConfigureAwait(false);
            foreach (var bot in players.OfType<BotPlayer>())
            {
                if (this.MindOf(bot) is { } mind && bot.IsAlive && bot.CurrentMap is not null && bot.PlayerState.CurrentState == PlayerState.EnteredWorld)
                {
                    try
                    {
                        await this.LiveAsync(bot, mind, players).ConfigureAwait(false);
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
            MarkOutlaw(bot, mind);
            bot.Attributes?.AddElement(mind.Pace, Stats.ExperienceRate);
        }

        return ValueTask.CompletedTask;
    }

    /// <inheritdoc />
    public void ChatMessageReceived(Player sender, string message, CancelEventArgs cancelEventArgs)
    {
        if (sender is OfflinePlayer || message.Length == 0 || "/~@$#".Contains(message[0]) || sender.CurrentMap is not { } map)
        {
            return;
        }

        var cue = BotTalk.Understand(message);
        var listeners = map.GetAttackablesInRange(sender.Position, TalkRange).OfType<BotPlayer>()
            .Where(b => b.IsAlive && this.MindOf(b) is not null)
            .OrderBy(b => b.GetDistanceTo(sender)).ToList();
        var said = false;
        foreach (var bot in listeners.Take(2))
        {
            // The nearest one answers what was said to it; small talk only now and then, a second voice rarely.
            var chance = said ? 20 : cue == BotCue.Chatter ? 25 : 90;
            if (Random.Shared.Next(100) < chance && this.MindOf(bot) is { } mind && DateTime.UtcNow >= mind.DeafUntil)
            {
                mind.DeafUntil = DateTime.UtcNow.AddSeconds(8);
                this.SayLater(bot, mind, cue, sender.Name, 1500, 4000);
                said = true;
            }
        }
    }

    /// <inheritdoc />
    public ValueTask AttackableGotKilledAsync(IAttackable killed, IAttacker? killer)
    {
        if (killed is Player victim && killer is Player winner && victim != winner)
        {
            if (winner is BotPlayer bot && this.MindOf(bot) is { } mind)
            {
                this.SayLater(bot, mind, BotCue.Kill, victim.Name, 600, 1800);
                mind.Leave(victim.Name, victim is BotPlayer ? TimeSpan.FromMinutes(3) : TimeSpan.FromMinutes(10));
                StopFight(bot, mind);
            }

            if (victim is BotPlayer fallen && this.MindOf(fallen) is { } fallenMind)
            {
                StopFight(fallen, fallenMind);
                this.SayLater(fallen, fallenMind, BotCue.Death, winner.Name, 3500, 6000);
            }
        }

        return ValueTask.CompletedTask;
    }

    private static bool IsOutlaw(Player player) => player.SelectedCharacter?.State >= HeroState.PlayerKiller1stStage;

    private static bool IsReachable(BotPlayer bot, Player target, int range) =>
        target.IsAlive && ReferenceEquals(target.CurrentMap, bot.CurrentMap) && !target.IsAtSafezone() && !bot.IsAtSafezone() && bot.GetDistanceTo(target) <= range;

    /// <summary>An outlaw by trade: red name, fair game for everybody, and no kill count that would follow it.</summary>
    private static bool MarkOutlaw(BotPlayer bot, Mind mind)
    {
        if (mind.Role != BotRole.Killer || bot.SelectedCharacter is not { } character)
        {
            return false;
        }

        character.StateRemainingSeconds = 7200;
        character.PlayerKillCount = 0;
        if (character.State == HeroState.PlayerKiller2ndStage)
        {
            return false;
        }

        character.State = HeroState.PlayerKiller2ndStage;
        return true;
    }

    private static void StopFight(BotPlayer bot, Mind mind)
    {
        if (mind.Victim is { } victim)
        {
            bot.GameContext.SelfDefenseState.TryRemove((victim, bot), out _);
        }

        mind.Victim = null;
        mind.Fighting = false;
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

    private async ValueTask LiveAsync(BotPlayer bot, Mind mind, IList<Player> players)
    {
        if (MarkOutlaw(bot, mind))
        {
            await bot.ForEachWorldObserverAsync<IUpdateCharacterHeroStatePlugIn>(p => p.UpdateCharacterHeroStateAsync(bot), false).ConfigureAwait(false);
        }

        var withPlayer = bot.Party?.PartyList.Any(m => m is Player and not OfflinePlayer) == true;
        if (bot.Party is { } party && !withPlayer)
        {
            // OpenMU groups its bots by level, which would tie an outlaw to the one hunting it.
            await party.KickMySelfAsync(bot).ConfigureAwait(false);
        }

        if (mind.Role != BotRole.Guardian && BotInternals.HasInvite(bot))
        {
            this.SayLater(bot, mind, BotCue.AskedParty, bot.LastPartyRequester?.Name ?? string.Empty, 800, 2000);
            BotInternals.DropInvite(bot);
        }

        var near = bot.CurrentMap!.GetAttackablesInRange(bot.Position, FightRange).OfType<Player>()
            .Where(p => p != bot && p.IsAlive && p.SelectedCharacter is { CharacterStatus: < CharacterStatus.GameMaster }).ToList();
        if (mind.Role == BotRole.Killer)
        {
            this.PickFight(bot, mind, near);
        }
        else if (mind.Role == BotRole.Guardian)
        {
            this.HuntOutlaw(bot, mind, near);
        }
        else if (near.FirstOrDefault(IsOutlaw) is { } outlaw && mind.IsDone("rival", TimeSpan.FromMinutes(4)))
        {
            this.SayLater(bot, mind, BotCue.Rival, outlaw.Name, 500, 2500);
        }

        if (BotRoster.Levels(mind.Role) && near.FirstOrDefault(p => p is not OfflinePlayer && p.Level + BeginnerGap < bot.Level && !p.IsAtSafezone()) is { } beginner
            && mind.IsDone("yield", TimeSpan.FromMinutes(2)))
        {
            // The spot belongs to the beginner: say so and hunt elsewhere.
            this.SayLater(bot, mind, BotCue.Yield, beginner.Name, 0, 800);
            mind.NextMoveUtc = DateTime.UtcNow.AddSeconds(3);
        }

        // Nobody talks to an empty map.
        if (DateTime.UtcNow >= mind.NextIdleUtc)
        {
            mind.NextIdleUtc = DateTime.UtcNow.AddSeconds(Random.Shared.Next(70, 200));
            if (near.Any(p => p is not OfflinePlayer))
            {
                this.SayLater(bot, mind, BotCue.Idle, string.Empty, 0, 1500);
            }
        }

        if (!withPlayer)
        {
            BotInternals.HoldMapChoice(bot);
            this.MoveOn(bot, mind, players);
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

    /// <summary>Warns who comes close, then attacks some of them. Never a player who is still small.</summary>
    private void PickFight(BotPlayer bot, Mind mind, List<Player> near)
    {
        if (mind.Victim is { } victim)
        {
            if (!IsReachable(bot, victim, FightRange) || (mind.Fighting && DateTime.UtcNow - mind.FightSinceUtc > FightTimeout))
            {
                mind.Leave(victim.Name, TimeSpan.FromMinutes(3));
                if (victim.IsAlive)
                {
                    this.SayLater(bot, mind, BotCue.Spared, victim.Name, 500, 1500);
                }

                StopFight(bot, mind);
            }
            else if (mind.Fighting)
            {
                Strike(bot, victim);
            }
            else if (DateTime.UtcNow >= mind.DecideAtUtc)
            {
                var small = victim is not OfflinePlayer && victim.Level < MinVictimLevel;
                if (small || Random.Shared.Next(100) >= 65)
                {
                    mind.Leave(victim.Name, TimeSpan.FromMinutes(4));
                    this.SayLater(bot, mind, BotCue.Spared, victim.Name, 0, 1000);
                    StopFight(bot, mind);
                }
                else
                {
                    mind.Fighting = true;
                    mind.FightSinceUtc = DateTime.UtcNow;
                    this.SayLater(bot, mind, BotCue.Attack, victim.Name, 0, 500);
                    Strike(bot, victim);
                }
            }

            return;
        }

        var next = near.Where(p => !mind.IsLeft(p.Name) && IsReachable(bot, p, WarnRange) && !(p is BotPlayer other && this.MindOf(other)?.Role != BotRole.Guardian))
            .OrderBy(p => bot.GetDistanceTo(p)).FirstOrDefault();
        if (next is not null)
        {
            mind.Victim = next;
            mind.DecideAtUtc = DateTime.UtcNow.AddSeconds(Random.Shared.Next(6, 12));
            this.SayLater(bot, mind, next is BotPlayer ? BotCue.Rival : BotCue.Warning, next.Name, 0, 1000);
        }
    }

    /// <summary>OpenMU lets a bot hit only who attacked it. For the length of a fight, the victim counts as that.</summary>
    private static void Strike(BotPlayer bot, Player victim)
    {
        bot.GameContext.SelfDefenseState[(victim, bot)] = DateTime.UtcNow.AddMinutes(1);
        BotInternals.Hunt(bot, victim);
    }

    private void HuntOutlaw(BotPlayer bot, Mind mind, List<Player> near)
    {
        var outlaw = near.Where(p => IsOutlaw(p) && !mind.IsLeft(p.Name) && IsReachable(bot, p, FightRange)).OrderBy(p => bot.GetDistanceTo(p)).FirstOrDefault();
        if (outlaw is null)
        {
            return;
        }

        BotInternals.Hunt(bot, outlaw);
        if (mind.IsDone("hunt:" + outlaw.Name, TimeSpan.FromMinutes(2)))
        {
            this.SayLater(bot, mind, Random.Shared.Next(2) == 0 ? BotCue.Attack : BotCue.Rival, outlaw.Name, 300, 1500);
        }
    }

    /// <summary>The hardest few of the grounds the level allows, so a bot moves up as it grows.</summary>
    private static List<BotGround> LevelingGrounds(int level) => BotRoster.LevelingGrounds.Where(g => g.MinLevel <= Math.Max(level, 1)).TakeLast(4).ToList();

    private void MoveOn(BotPlayer bot, Mind mind, IList<Player> players)
    {
        var barren = DateTime.UtcNow - BotInternals.LastAttackUtc(bot) > Barren;
        if ((DateTime.UtcNow < mind.NextMoveUtc && !(barren && DateTime.UtcNow - mind.LastMoveUtc > Barren))
            || mind.Victim is not null || bot.CurrentMiniGame is not null || BotInternals.IsShopping(bot))
        {
            return;
        }

        var level = bot.Level;
        var here = bot.CurrentMap!.Definition;
        var grounds = BotRoster.Levels(mind.Role) ? LevelingGrounds(barren ? level - 40 : level)
            : (mind.Role == BotRole.Newbie ? BotRoster.NewbieGrounds : barren ? BotRoster.EasierGrounds : BotRoster.StrongGrounds).Where(g => g.MinLevel <= level).ToList();
        var warps = bot.GameContext.Configuration.WarpList;
        ExitGate? GateOf(BotGround ground) => warps.FirstOrDefault(w => string.Equals(w.Name.ToString(), ground.Warp, StringComparison.OrdinalIgnoreCase))?.Gate;

        // Half of the time a good one goes where an outlaw is.
        var trail = mind.Role == BotRole.Guardian && Random.Shared.Next(2) == 0
            ? players.OfType<BotPlayer>().Where(b => IsOutlaw(b) && b.CurrentMap is not null).Select(b => b.CurrentMap!.Definition).ToList()
            : [];
        var gates = grounds.Select(GateOf).OfType<ExitGate>().ToList();
        var wanted = gates.Where(g => trail.Contains(g.Map!)).ToList();
        var others = gates.Where(g => !Equals(g.Map, here)).ToList();
        var choice = wanted.Count > 0 ? wanted : others.Count > 0 ? others : gates;
        mind.LastMoveUtc = DateTime.UtcNow;
        mind.NextMoveUtc = DateTime.UtcNow.AddMinutes(mind.Role is BotRole.Killer or BotRole.Guardian ? Random.Shared.Next(6, 13) : Random.Shared.Next(20, 45));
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

    private void SayLater(BotPlayer bot, Mind mind, BotCue cue, string other, int fromMs, int toMs)
    {
        if (cue is BotCue.Idle or BotCue.Rival && DateTime.UtcNow - mind.LastLineUtc < TimeSpan.FromSeconds(15))
        {
            return;
        }

        string? line;
        lock (this._recent)
        {
            // Shared by all of them, so two bots side by side do not say the same.
            line = BotTalk.Pick(mind.Role, cue, other, this._recent, Random.Shared);
        }

        if (line is null)
        {
            return;
        }

        mind.LastLineUtc = DateTime.UtcNow;
        _ = SpeakAsync();

        async Task SpeakAsync()
        {
            try
            {
                await Task.Delay(Random.Shared.Next(fromMs, toMs + 1)).ConfigureAwait(false);
                await bot.ForEachWorldObserverAsync<IChatViewPlugIn>(p => p.ChatMessageAsync(line, bot.Name, ChatMessageType.Normal), false).ConfigureAwait(false);
                bot.Logger.LogDebug("MDx bots: {Name} says {Line}.", bot.Name, line);
            }
            catch (Exception ex)
            {
                bot.Logger.LogDebug(ex, "MDx bots: {Name} could not speak.", bot.Name);
            }
        }
    }

    /// <summary>What a bot has in mind; gone with the bot.</summary>
    private sealed class Mind(BotProfile profile)
    {
        private readonly ConcurrentDictionary<string, DateTime> _until = new();

        public BotRole Role => profile.Role;

        /// <summary>Slows the levelling: at the server's rate the newbies would outgrow the starting maps in a day.</summary>
        public SimpleElement Pace { get; } = new(profile.Role == BotRole.Newbie ? 0.05f : 0.3f, AggregateType.Multiplicate);

        public DateTime LastLineUtc { get; set; }

        public DateTime DeafUntil { get; set; }

        public DateTime NextIdleUtc { get; set; } = DateTime.UtcNow.AddSeconds(Random.Shared.Next(30, 150));

        /// <summary>The bots come up together; they leave for their maps one after another.</summary>
        public DateTime NextMoveUtc { get; set; } = DateTime.UtcNow.AddSeconds(Random.Shared.Next(5, 90));

        public DateTime LastMoveUtc { get; set; } = DateTime.UtcNow;

        public Player? Victim { get; set; }

        public bool Fighting { get; set; }

        public DateTime FightSinceUtc { get; set; }

        public DateTime DecideAtUtc { get; set; }

        public void Leave(string name, TimeSpan time) => this._until[name] = DateTime.UtcNow + time;

        public bool IsLeft(string name) => this._until.TryGetValue(name, out var until) && until > DateTime.UtcNow;

        /// <summary>True once per <paramref name="every"/>.</summary>
        public bool IsDone(string what, TimeSpan every)
        {
            if (this.IsLeft(what))
            {
                return false;
            }

            this.Leave(what, every);
            return true;
        }
    }
}
