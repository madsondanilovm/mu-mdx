// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx GM movement speed")]
[System.Runtime.InteropServices.Guid("23ed376d-ff24-4542-96fa-f86bc2ad3453")]
public class MdxGmMovementPlugIn : IPlayerStateChangedPlugIn
{
    private readonly SimpleElement _speed = new(2.0f, AggregateType.Multiplicate);

    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (currentState.IsDisconnectedOrFinished())
            player.Attributes?.RemoveElement(this._speed, Stats.MovementSpeedFactor);

        if (previousState == PlayerState.CharacterSelection && currentState == PlayerState.EnteredWorld
            && player.SelectedCharacter?.CharacterStatus >= CharacterStatus.GameMaster)
            player.Attributes?.AddElement(this._speed, Stats.MovementSpeedFactor);

        return ValueTask.CompletedTask;
    }
}
