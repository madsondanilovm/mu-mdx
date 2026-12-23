namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Configuration;

internal static class MdxMapTravel
{
    internal static async ValueTask<bool> AllowedAsync(Player player, ExitGate? target)
    {
        if (player.SelectedCharacter?.PlayerKillCount < 3 ||
            player.SelectedCharacter is null ||
            target?.Map is null ||
            Equals(player.CurrentMap?.Definition, target.Map))
            return true;

        await player.ShowBlueMessageAsync("PK 3: elimine o PK antes de viajar para outro mapa.").ConfigureAwait(false);
        return false;
    }
}
