// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxEvents;

using System.Collections;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.MiniGames;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The rewards of Devil Square, Blood Castle and Chaos Castle, straight into the bag, and the Blood Castle which got stuck
/// when its gate fell before the bridge was open. What goes to whom is in <see cref="EventPrizes"/>.
/// </summary>
[PlugIn]
[Display(Name = "MDx event rewards", Description = "Jewels and zen for Devil Square, Blood Castle and Chaos Castle, by event level and place.")]
[Guid("6f0c1b9e-3a52-4d87-9c14-b7e25a08d3f1")]
public class MdxEventRewardsPlugIn : IPeriodicTaskPlugIn, IAttackableGotKilledPlugIn
{
    private const short CastleGate = 131;
    private const BindingFlags Hidden = BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public;

    private static readonly PropertyInfo WinnerOf = Member(typeof(MiniGameContext).GetProperty("Winner", Hidden));
    private static readonly PropertyInfo NextEventOf = Member(typeof(MiniGameContext).GetProperty("NextEvent", Hidden));
    private static readonly MethodInfo CountKill = Member(typeof(MiniGameContext).GetMethod("CheckKillForEventChanges", Hidden));

    /// <summary>Games already paid, and gates which fell; both go with their game.</summary>
    private static readonly ConditionalWeakTable<MiniGameContext, object> Paid = new();
    private static readonly ConditionalWeakTable<MiniGameContext, IAttackable> Gates = new();

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        var games = (await gameContext.GetPlayersAsync().ConfigureAwait(false))
            .Where(p => p.CurrentMiniGame is not null)
            .GroupBy(p => p.CurrentMiniGame!)
            .ToList();
        foreach (var game in games)
        {
            try
            {
                if (game.Key.State == MiniGameState.Playing)
                {
                    OpenStuckCastle(game.Key);
                }
                else if (game.Key.State == MiniGameState.Ended && Paid.TryAdd(game.Key, game.Key))
                {
                    await PayAsync(game.Key, game.ToList()).ConfigureAwait(false);
                }
                else
                {
                    // Not started yet, or paid.
                }
            }
            catch (Exception ex)
            {
                game.First().Logger.LogError(ex, "MDx event rewards failed for {Event}.", game.Key.Definition.Name);
            }
        }
    }

    /// <inheritdoc />
    public void ForceStart()
    {
        // Runs with the events.
    }

    /// <inheritdoc />
    public ValueTask AttackableGotKilledAsync(IAttackable killed, IAttacker? killer)
    {
        if (killed is NPC.Destructible { Definition.Number: CastleGate } && (killer as Player ?? (killer as IPlayerSurrogate)?.Owner)?.CurrentMiniGame is { } game)
        {
            Gates.AddOrUpdate(game, killed);
        }

        return ValueTask.CompletedTask;
    }

    /// <summary>OpenMU counts the gate only while it waits for it, and it never comes back: shot over the bridge too early, the castle could not be won.</summary>
    private static void OpenStuckCastle(MiniGameContext game)
    {
        if (Gates.TryGetValue(game, out var gate)
            && NextEventOf.GetValue(game) is { } next
            && Member(next.GetType().GetProperty("Definition", Hidden)).GetValue(next) is MiniGameChangeEvent { TargetDefinition.Number: CastleGate })
        {
            Gates.Remove(game);
            CountKill.Invoke(game, [gate]);
        }
    }

    private static async ValueTask PayAsync(MiniGameContext game, List<Player> players)
    {
        var level = game.Definition.GameLevel;
        var present = players.Where(p => p is not OfflinePlayer && p.IsAlive && p.CurrentMap == game.Map).ToList();
        if (game.Definition.Type == MiniGameType.BloodCastle)
        {
            if (WinnerOf.GetValue(game) is not Player winner)
            {
                foreach (var player in present)
                {
                    await player.ShowBlueMessageAsync("Blood Castle: ninguem entregou a arma ao Arcanjo, entao nao ha premio desta vez.").ConfigureAwait(false);
                }

                return;
            }

            foreach (var player in present)
            {
                var won = player == winner || (player.Party is { } party && party == winner.Party);
                await GiveAsync(player, game, won ? "voces venceram!" : "obrigado por participar.", EventPrizes.BloodCastle(level, won, player == winner)).ConfigureAwait(false);
            }

            return;
        }

        if (game.Definition.Type is not (MiniGameType.DevilSquare or MiniGameType.ChaosCastle))
        {
            return;
        }

        var scores = Scores(game);
        var place = 0;
        foreach (var (player, score) in present.Select(p => (p, scores.GetValueOrDefault(p.Name))).OrderByDescending(p => p.Item2))
        {
            place++;
            if (score <= 0)
            {
                await player.ShowBlueMessageAsync($"{game.Definition.Name}: sem abates, sem premio.").ConfigureAwait(false);
                continue;
            }

            var prize = game.Definition.Type == MiniGameType.DevilSquare ? EventPrizes.DevilSquare(level, place) : EventPrizes.ChaosCastle(level, place);
            await GiveAsync(player, game, $"{place}o lugar, {score} pontos.", prize).ConfigureAwait(false);
        }
    }

    /// <summary>What each one scored: `_gameStates` of the event's own class, by the name of the character.</summary>
    private static Dictionary<string, int> Scores(MiniGameContext game)
    {
        var states = (IDictionary)Member(game.GetType().GetField("_gameStates", Hidden)).GetValue(game)!;
        var result = new Dictionary<string, int>();
        foreach (DictionaryEntry state in states)
        {
            result[(string)state.Key] = (int)Member(state.Value!.GetType().GetProperty("Score", Hidden)).GetValue(state.Value)!;
        }

        return result;
    }

    private static async ValueTask GiveAsync(Player player, MiniGameContext game, string why, EventPrize prize)
    {
        var onGround = false;
        var given = new List<string>();
        foreach (var (group, number, count, name) in prize.Items)
        {
            if (count <= 0 || player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == group && i.Number == number) is not { } definition)
            {
                continue;
            }

            for (var i = 0; i < count; i++)
            {
                onGround |= !await HandOverAsync(player, game, new TemporaryItem { Definition = definition, Durability = 1 }).ConfigureAwait(false);
            }

            given.Add($"{count} {name}");
        }

        // No more than the bag can count.
        var zen = (int)Math.Clamp((long)player.GameContext.Configuration.MaximumInventoryMoney - player.Money, 0, prize.Zen);
        if (zen > 0 && player.TryAddMoney(zen))
        {
            given.Add($"{zen / 1_000_000d:0.#} milhoes de zen");
        }

        await player.ShowBlueMessageAsync($"{game.Definition.Name}: {why}").ConfigureAwait(false);
        await player.ShowBlueMessageAsync($"Premio: {string.Join(", ", given)}.").ConfigureAwait(false);
        if (onGround)
        {
            await player.ShowBlueMessageAsync("Inventario cheio: o resto do premio esta no chao, pegue antes de sair!").ConfigureAwait(false);
        }

        await player.SaveProgressAsync().ConfigureAwait(false);
        player.Logger.LogInformation("MDx event reward: {Player} in {Event}: {Prize}", player.Name, game.Definition.Name, string.Join(", ", given));
    }

    /// <summary>Into the bag; false when it is full and the item lies at the feet of its owner instead.</summary>
    private static async ValueTask<bool> HandOverAsync(Player player, MiniGameContext game, Item item)
    {
        if (player.Inventory is { } inventory && inventory.CheckInvSpace(item) is { } slot && await inventory.AddItemAsync((byte)slot, item).ConfigureAwait(false))
        {
            if (inventory.GetItem((byte)slot) is { } added)
            {
                await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(p => p.ItemAppearAsync(added)).ConfigureAwait(false);
            }

            return true;
        }

        await game.Map.AddAsync(new DroppedItem(item, player.Position, game.Map, player, [player])).ConfigureAwait(false);
        return false;
    }

    private static T Member<T>(T? member)
        where T : MemberInfo => member ?? throw new MissingMemberException($"OpenMU renamed a {typeof(T).Name} the MDx event rewards need.");
}
