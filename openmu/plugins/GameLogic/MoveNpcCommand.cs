// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.NPC;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands.Arguments;
using MUnique.OpenMU.GameLogic.Views.World;
using MUnique.OpenMU.PlugIns;
using Nito.AsyncEx;

[PlugIn]
[Display(Name = "MDx Move NPC")]
[System.Runtime.InteropServices.Guid("6d54eb60-9aa0-4e67-8c31-adeb6d5b6501")]
[ChatCommandHelp("/movenpc", typeof(MoveMonsterCommandArgs), CharacterStatus.GameMaster)]
internal class MoveNpcCommand : ChatCommandPlugInBase<MoveMonsterCommandArgs>
{
    public override string Key => "/movenpc";
    public override CharacterStatus MinCharacterStatusRequirement => CharacterStatus.GameMaster;

    protected override async ValueTask DoHandleCommandAsync(Player player, MoveMonsterCommandArgs args)
    {
        if (player.SelectedCharacter is not { } character || character.CharacterStatus < CharacterStatus.GameMaster || player.CurrentMap is not { } map) return;
        var npc = player.ObservingBuckets.SelectMany(b => b).OfType<NonPlayerCharacter>()
            .FirstOrDefault(n => n.Id == args.Id && n is not Monster);
        if (npc is null || !map.Terrain.WalkMap[args.X, args.Y])
        {
            await player.ShowBlueMessageAsync("NPC não encontrado ou destino inválido.").ConfigureAwait(false);
            return;
        }
        await map.MoveAsync(npc, args.Coordinates, new AsyncLock(), MoveType.Teleport).ConfigureAwait(false);
        await player.ShowBlueMessageAsync("NPC movido nesta sessão.").ConfigureAwait(false);
    }
}
