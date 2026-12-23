// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.World;
using MUnique.OpenMU.Pathfinding;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx PK movement restriction")]
[System.Runtime.InteropServices.Guid("a44023ae-a206-48fc-98d4-f10f3844a303")]
public class MdxPkMovementPlugIn : ISpeedHackCheatCheckPlugIn
{
    public async ValueTask WalkCheatCheckAsync(Player player, Memory<WalkingStep> steps, SpeedHackCheckEventArgs args)
    {
        if (player.SelectedCharacter?.PlayerKillCount >= 3)
        {
            args.IsCheatDetected = true;
            await player.InvokeViewPlugInAsync<IObjectMovedPlugIn>(p => p.ObjectMovedAsync(player, MoveType.Instant)).ConfigureAwait(false);
        }
    }

    public ValueTask AttackCheatCheckAsync(Player player, SpeedHackCheckEventArgs args) => ValueTask.CompletedTask;
    public ValueTask ResetMovementStateAsync(Player player) => ValueTask.CompletedTask;
}
