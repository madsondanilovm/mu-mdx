// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxArena;

using MUnique.OpenMU.DataModel.Configuration;

/// <summary>
/// The PvP city: the coliseum of the Arena's map (6). Its stands are a safe zone, the sand inside is where one fights, and a
/// gate at each end joins them. `versions/shared/maps/stadium/city.ts` has the same tiles; `city.test.ts` compares them.
/// </summary>
internal static class ArenaCity
{
    internal const short Map = 6;

    /// <summary>Everything of it, stands and sand.</summary>
    private static readonly (byte X1, byte Y1, byte X2, byte Y2) City = (49, 130, 77, 186);

    private static readonly (byte X1, byte Y1, byte X2, byte Y2) South = (51, 137, 58, 139);
    private static readonly (byte X1, byte Y1, byte X2, byte Y2) North = (51, 183, 58, 185);

    internal static bool IsIn(ILocateable who) => who.CurrentMap?.Definition.Number == Map
        && who.Position.X >= City.X1 && who.Position.X <= City.X2 && who.Position.Y >= City.Y1 && who.Position.Y <= City.Y2;

    /// <summary>On the sand, where a kill counts for the ranking and gives no PK.</summary>
    internal static bool IsOnSand(ILocateable who) => IsIn(who) && !who.CurrentMap!.Terrain.SafezoneMap[who.Position.X, who.Position.Y];

    /// <summary>Where one arrives: the end away from who struck him down, so nobody waits at the gate.</summary>
    internal static ExitGate Arrival(GameMapDefinition map, ILocateable? awayFrom)
    {
        var (x1, y1, x2, y2) = awayFrom is { } other && IsIn(other) && other.Position.Y < (South.Y1 + North.Y2) / 2 ? North : South;
        return new ExitGate { Map = map, X1 = x1, Y1 = y1, X2 = x2, Y2 = y2, Direction = Direction.South };
    }
}
