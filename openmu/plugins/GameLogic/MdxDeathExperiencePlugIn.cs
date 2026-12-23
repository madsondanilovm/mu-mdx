// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.GameLogic.NPC;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx death experience penalty")]
[System.Runtime.InteropServices.Guid("bd86c141-7aa1-44d2-bd79-0d1133f82b60")]
public class MdxDeathExperiencePlugIn : IAttackableGotKilledPlugIn
{
    public ValueTask AttackableGotKilledAsync(IAttackable killed, IAttacker? killer)
    {
        if (killed is not Player player || killer is not Monster || player.CurrentMiniGame is not null
            || player.SelectedCharacter is not { CharacterClass.IsMasterClass: false } character
            || player.Attributes is not { } attributes) return ValueTask.CompletedTask;

        var level = (int)attributes[Stats.Level];
        var table = player.GameContext.ExperienceTable;
        if (level < 50 || level < 0 || level + 1 >= table.Length) return ValueTask.CompletedTask;
        var currentFloor = table[level];
        var nextLevel = table[level + 1];
        var percent = character.PlayerKillCount > 0 ? 20 : 10;
        var loss = (nextLevel - currentFloor) * percent / 100;
        character.Experience = Math.Max(currentFloor, character.Experience - loss);
        return ValueTask.CompletedTask;
    }
}
