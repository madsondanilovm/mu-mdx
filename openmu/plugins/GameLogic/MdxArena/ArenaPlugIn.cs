// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxArena;

using System.Collections.Concurrent;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The PvP city and its ranking: takes a player there, counts the kills on the sand, wakes the fallen in the stands and tells
/// the news. The client half is `src/modules/mdx_arena`.
/// </summary>
[PlugIn]
[Display(Name = "MDx Arena city", Description = "The PvP city in the coliseum of the Arena, with a ranking every month.")]
[Guid("c7d2f0a9-1b64-4f0c-8a35-6e9b2d4c7f18")]
public class ArenaPlugIn : IModulePacketPlugIn, IAttackableGotKilledPlugIn
{
    private const string Module = "mdx_arena";
    private const int Rows = 50;

    /// <summary>What a kill of the same rival is worth within <see cref="Memory"/>: the first in full, the fourth nothing.</summary>
    private static readonly double[] Again = [1, 0.5, 0.25];
    private static readonly TimeSpan Memory = TimeSpan.FromMinutes(30);
    private static readonly TimeSpan RespawnDelay = TimeSpan.FromSeconds(3);
    private static readonly TimeSpan Between = TimeSpan.FromSeconds(1);

    private static readonly ConcurrentDictionary<(Guid Winner, Guid Loser), List<DateTime>> Meetings = new();
    private static readonly ConditionalWeakTable<Player, object> Asked = new();

    /// <inheritdoc />
    public string Key => Module;

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 64 || player.CurrentMap is null || (Asked.TryGetValue(player, out var at) && DateTime.UtcNow - (DateTime)at < Between))
        {
            return;
        }

        Asked.AddOrUpdate(player, DateTime.UtcNow);
        try
        {
            using var document = JsonDocument.Parse(payload);
            var op = document.RootElement.ValueKind == JsonValueKind.Object && document.RootElement.TryGetProperty("op", out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;
            switch (op)
            {
                case "enter":
                    await EnterAsync(player).ConfigureAwait(false);
                    break;
                case "rank":
                    await SendRankingAsync(player).ConfigureAwait(false);
                    break;
                default:
                    // Not from our client.
                    break;
            }
        }
        catch (JsonException)
        {
            // Not from our client.
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx Arena failed for {Player}.", player.Name);
        }
    }

    /// <inheritdoc />
    public ValueTask AttackableGotKilledAsync(IAttackable killed, IAttacker? killer)
    {
        if (killed is not Player fallen || !ArenaCity.IsIn(fallen) || fallen.CurrentMiniGame is not null || fallen.DuelRoom is not null)
        {
            return ValueTask.CompletedTask;
        }

        var winner = killer as Player ?? (killer as IPlayerSurrogate)?.Owner;
        var gate = ArenaCity.Arrival(fallen.CurrentMap!.Definition, winner);
        _ = WakeAsync(fallen, gate);
        if (winner is not null && winner != fallen && ArenaCity.IsOnSand(fallen) && ArenaCity.IsOnSand(winner))
        {
            _ = CountAsync(winner, fallen);
        }

        return ValueTask.CompletedTask;
    }

    private static async ValueTask EnterAsync(Player player)
    {
        if (player.PlayerState.CurrentState != PlayerState.EnteredWorld || !player.IsAlive || player.CurrentMiniGame is not null || player.DuelRoom is not null
            || player.GameContext.Configuration.Maps.FirstOrDefault(m => m.Number == ArenaCity.Map) is not { } map)
        {
            await SendAsync(player, new { op = "busy" }).ConfigureAwait(false);
            return;
        }

        var gate = ArenaCity.Arrival(map, null);
        if (await MdxMapTravel.AllowedAsync(player, gate).ConfigureAwait(false))
        {
            await player.WarpToAsync(gate).ConfigureAwait(false);
        }
    }

    /// <summary>In place of OpenMU's own respawn, which would wake him among the Arena's monsters.</summary>
    private static async Task WakeAsync(Player player, ExitGate gate)
    {
        try
        {
            if (RespawnOf(player) is { } own)
            {
                await own.CancelAsync().ConfigureAwait(false);
            }

            await Task.Delay(RespawnDelay).ConfigureAwait(false);
            if (player.PlayerState.CurrentState != PlayerState.Dead || player.CurrentMap is null || player.Attributes is not { } attributes)
            {
                return;
            }

            if (player.Summon?.Item1 is { } summon)
            {
                await summon.CurrentMap.RemoveAsync(summon).ConfigureAwait(false);
                summon.Dispose();
            }

            await player.MagicEffectList.ClearEffectsAfterDeathAsync().ConfigureAwait(false);
            foreach (var regeneration in Stats.IntervalRegenerationAttributes)
            {
                attributes[regeneration.CurrentAttribute] = attributes[regeneration.MaximumAttribute];
            }

            await player.RespawnAtAsync(gate).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx Arena: {Player} could not wake up in the city.", player.Name);
        }
    }

    private static async Task CountAsync(Player winner, Player loser)
    {
        try
        {
            // A game master's fights are not for the ranking, nor are those of one account or one party.
            if (winner.SelectedCharacter is not IIdentifiable { } won || loser.SelectedCharacter is not IIdentifiable { } lost
                || winner.SelectedCharacter.CharacterStatus >= CharacterStatus.GameMaster || loser.SelectedCharacter.CharacterStatus >= CharacterStatus.GameMaster
                || winner.Account is null || Equals(winner.Account, loser.Account)
                || (winner.Party is { } party && party == loser.Party))
            {
                return;
            }

            var (winnerName, loserName) = (winner.Name, loser.Name);
            var result = await ArenaScore.WinAsync(won.Id, lost.Id, ShareOf(won.Id, lost.Id)).ConfigureAwait(false);
            var news = JsonSerializer.SerializeToUtf8Bytes(new { op = "win", winner = winnerName, loser = loserName, gain = result.Gain, streak = result.Streak >= ArenaScore.News ? result.Streak : 0 });
            var king = result.NewKing is { } name ? JsonSerializer.SerializeToUtf8Bytes(new { op = "king", name }) : null;
            await winner.GameContext.ForEachPlayerAsync(async player =>
            {
                if (ArenaCity.IsIn(player))
                {
                    await SendBytesAsync(player, news).ConfigureAwait(false);
                }

                if (king is not null)
                {
                    await SendBytesAsync(player, king).ConfigureAwait(false);
                }
            }).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            winner.Logger.LogError(ex, "MDx Arena: the win of {Player} was not counted.", winner.Name);
        }
    }

    private static double ShareOf(Guid winner, Guid loser)
    {
        var now = DateTime.UtcNow;
        var times = Meetings.GetOrAdd((winner, loser), _ => []);
        lock (times)
        {
            times.RemoveAll(at => now - at > Memory);
            times.Add(now);
            return times.Count <= Again.Length ? Again[times.Count - 1] : 0;
        }
    }

    private static async ValueTask SendRankingAsync(Player player)
    {
        if (player.SelectedCharacter is not IIdentifiable known)
        {
            return;
        }

        var fighting = 0;
        await player.GameContext.ForEachPlayerAsync(other =>
        {
            if (ArenaCity.IsIn(other))
            {
                Interlocked.Increment(ref fighting);
            }

            return Task.CompletedTask;
        }).ConfigureAwait(false);

        await using var db = await ArenaScore.OpenAsync().ConfigureAwait(false);
        var top = await ArenaScore.TopAsync(db, Rows).ConfigureAwait(false);
        var (place, mine) = await ArenaScore.OfAsync(db, known.Id).ConfigureAwait(false);
        await SendAsync(player, new
        {
            op = "rank",
            fighting,
            champion = await ArenaScore.ChampionAsync(db).ConfigureAwait(false),
            me = new[] { place, mine?.Points ?? ArenaScore.Start, mine?.Wins ?? 0, mine?.Losses ?? 0, mine?.Streak ?? 0, mine?.Best ?? 0 },
            top = top.Select(r => new object[] { r.Name, r.Class, r.Points, r.Wins, r.Losses, r.Best }),
        }).ConfigureAwait(false);
    }

    private static ValueTask SendAsync(Player player, object answer) => SendBytesAsync(player, JsonSerializer.SerializeToUtf8Bytes(answer));

    private static ValueTask SendBytesAsync(Player player, byte[] bytes) =>
        player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(Module, bytes));

    [UnsafeAccessor(UnsafeAccessorKind.Field, Name = "_respawnAfterDeathCts")]
    private static extern ref CancellationTokenSource? RespawnOf(Player player);
}
