// <copyright file="PvpSquarePlugIn.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.PvpSquare;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Turns the fountain of Lorencia into a square where players may fight and a kill gives no PK.
/// Runs only with MU_PVP_SQUARE=on, the switch which makes the client draw it (server.json, pvpSquare).
/// </summary>
[PlugIn]
[Display(Name = "Lorencia PvP Square", Description = "Opens a square in Lorencia where killing a player gives no PK (MU_PVP_SQUARE).")]
[Guid("5b0d3f1e-7c55-4a0e-9a53-2f6f1d8c4e71")]
public class PvpSquarePlugIn : IObjectAddedToMapPlugIn, IAttackableGotHitPlugIn
{
    private const short Lorencia = 0;
    private const byte Left = 137;
    private const byte Top = 124;
    private const byte Size = 8;

    /// <summary>Where arrivals stand instead of all over the square: the paving north of it.</summary>
    private const byte ArrivalLeft = 137;
    private const byte ArrivalTop = 133;
    private const byte ArrivalRight = 151;
    private const byte ArrivalBottom = 137;

    /// <summary>How long a killing blow counts as self-defense; the PK rule reads it right after the hit.</summary>
    private static readonly TimeSpan Forgiveness = TimeSpan.FromSeconds(5);

    private static readonly bool IsOn = Environment.GetEnvironmentVariable("MU_PVP_SQUARE") == "on";

    private readonly ConditionalWeakTable<GameMap, object> _opened = new();

    /// <inheritdoc />
    public ValueTask ObjectAddedToMapAsync(GameMap map, ILocateable addedObject)
    {
        if (IsOn && map.Definition.Number == Lorencia && this._opened.TryAdd(map, this))
        {
            Open(map);
        }

        return ValueTask.CompletedTask;
    }

    /// <inheritdoc />
    public void AttackableGotHit(IAttackable attackable, IAttacker attacker, HitInfo hitInfo)
    {
        if (attackable is not Player killed
            || attacker is not Player killer
            || killed == killer
            || killed.Attributes is not { } attributes
            || attributes[Stats.CurrentHealth] >= 1
            || !IsFree(killed)
            || !IsFree(killer))
        {
            return;
        }

        // The killed player counts as the aggressor for a moment: OpenMU's own rule then gives the killer no PK.
        var states = killer.GameContext.SelfDefenseState;
        var pair = (killed, killer);
        var until = DateTime.UtcNow + Forgiveness;
        if (states.TryGetValue(pair, out var running) && running > until)
        {
            return;
        }

        states[pair] = until;
        _ = ForgetAsync();

        async Task ForgetAsync()
        {
            // Taken back before it times out, which would announce the end of a self-defense that never was.
            await Task.Delay(Forgiveness / 2).ConfigureAwait(false);
            states.TryRemove(new KeyValuePair<(Player, Player), DateTime>(pair, until));
        }
    }

    /// <summary>In the square, or on the sand of the Arena city.</summary>
    private static bool IsFree(Player player) => MdxArena.ArenaCity.IsOnSand(player) || (IsOn && IsInside(player));

    private static bool IsInside(Player player) =>
        player.CurrentMap?.Definition.Number == Lorencia
        && player.Position.X is >= Left and < Left + Size
        && player.Position.Y is >= Top and < Top + Size;

    private static void Open(GameMap map)
    {
        for (var x = Left; x < Left + Size; x++)
        {
            for (var y = Top; y < Top + Size; y++)
            {
                map.Terrain.WalkMap[x, y] = true;
                map.Terrain.SafezoneMap[x, y] = false;
                map.Terrain.UpdateAiGridValue(x, y);
            }
        }

        foreach (var gate in map.Definition.ExitGates.Where(g => g.IsSpawnGate && Overlaps(g)))
        {
            gate.X1 = ArrivalLeft;
            gate.Y1 = ArrivalTop;
            gate.X2 = ArrivalRight;
            gate.Y2 = ArrivalBottom;
        }
    }

    private static bool Overlaps(ExitGate gate) =>
        gate.X1 < Left + Size && gate.X2 >= Left && gate.Y1 < Top + Size && gate.Y2 >= Top;
}
