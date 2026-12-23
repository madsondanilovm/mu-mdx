namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands.Arguments;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx move command")]
[System.Runtime.InteropServices.Guid("7b98753b-662b-45d5-babd-1fe1e59502c3")]
[ChatCommandHelp("/move", typeof(MoveChatCommandArgs), CharacterStatus.Normal)]
internal class MdxMoveCommand : MoveChatCommandPlugIn
{
    protected override async ValueTask DoHandleCommandAsync(Player player, MoveChatCommandArgs args)
    {
        if (player.SelectedCharacter?.CharacterStatus != CharacterStatus.GameMaster
            && !string.IsNullOrWhiteSpace(args.Target)
            && !await MdxMapTravel.AllowedAsync(player, this.GetWarpInfo(player, args.Target)?.Gate).ConfigureAwait(false))
            return;
        await base.DoHandleCommandAsync(player, args).ConfigureAwait(false);
    }
}
