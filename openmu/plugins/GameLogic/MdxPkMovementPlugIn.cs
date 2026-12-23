// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.Pathfinding;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx PK movement restriction")]
[System.Runtime.InteropServices.Guid("a44023ae-a206-48fc-98d4-f10f3844a303")]
public class MdxPkMovementPlugIn : ISpeedHackCheatCheckPlugIn
{
    // Walking remains available to outlaws. Map travel is checked separately.
    public ValueTask WalkCheatCheckAsync(Player player, Memory<WalkingStep> steps, SpeedHackCheckEventArgs args) => ValueTask.CompletedTask;

    public ValueTask AttackCheatCheckAsync(Player player, SpeedHackCheckEventArgs args) => ValueTask.CompletedTask;
    public ValueTask ResetMovementStateAsync(Player player) => ValueTask.CompletedTask;
}
