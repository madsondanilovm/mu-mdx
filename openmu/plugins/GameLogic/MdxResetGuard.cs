// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.NPC;
using MUnique.OpenMU.GameLogic.PlayerActions;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.GameLogic.Resets;
using MUnique.OpenMU.GameLogic.Views.Login;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx guarded reset command")]
[System.Runtime.InteropServices.Guid("8e0bc92e-96cb-4c91-813a-3a37ae3f5301")]
internal class MdxResetCommand : IChatCommandPlugIn
{
    public string Key => "/reset";
    public CharacterStatus MinCharacterStatusRequirement => CharacterStatus.Normal;

    public async ValueTask HandleCommandAsync(Player player, string command)
    {
        if (player.SelectedCharacter is not { } character) return;
        if (character.PlayerKillCount > 0 || character.State > HeroState.Normal)
        {
            await player.ShowBlueMessageAsync("Limpe seu PK antes de resetar. Use /pkclear.").ConfigureAwait(false);
            return;
        }
        await MdxResets.ResetAsync(player, null).ConfigureAwait(false);
    }
}

[PlugIn]
[Display(Name = "MDx guarded reset NPC")]
[System.Runtime.InteropServices.Guid("b3dbf14c-e526-4f86-b502-fb6d29895302")]
internal class MdxResetNpc : IPlayerTalkToNpcPlugIn
{
    /// <summary>A reset cannot be undone and one click opens the NPC, so he resets on the second talk within this time.</summary>
    private static readonly TimeSpan ConfirmTime = TimeSpan.FromSeconds(20);
    private static readonly System.Runtime.CompilerServices.ConditionalWeakTable<Player, object> Asked = new();

    public async ValueTask PlayerTalksToNpcAsync(Player player, NonPlayerCharacter npc, NpcTalkEventArgs args)
    {
        if (npc.Definition.Number != ResetCharacterNpcPlugin.ResetNpcNumber) return;
        args.HasBeenHandled = true;
        if (player.SelectedCharacter is not { } character) return;
        if (character.PlayerKillCount > 0 || character.State > HeroState.Normal)
        {
            await player.ShowBlueMessageAsync("Limpe seu PK antes de resetar. Use /pkclear.").ConfigureAwait(false);
            return;
        }
        if (player.GameContext.FeaturePlugIns.GetPlugIn<ResetFeaturePlugIn>()?.Configuration is { } rules && player.Level >= rules.RequiredLevel
            && !(Asked.TryGetValue(player, out var at) && DateTime.UtcNow - (DateTime)at < ConfirmTime))
        {
            Asked.AddOrUpdate(player, DateTime.UtcNow);
            await player.ShowBlueMessageAsync("O reset volta ao nivel 1 e zera os atributos. Fale comigo de novo em 20s para confirmar.").ConfigureAwait(false);
            return;
        }
        Asked.Remove(player);
        await MdxResets.ResetAsync(player, npc).ConfigureAwait(false);
    }
}

/// <summary>OpenMU's reset, but one who has all the points there are keeps them where he put them: his resets only go on counting.</summary>
internal static class MdxResets
{
    public static async ValueTask ResetAsync(Player player, NonPlayerCharacter? npc)
    {
        if (player.Attributes is not { } attributes || player.GameContext.FeaturePlugIns.GetPlugIn<ResetFeaturePlugIn>()?.Configuration is not { } rules
            || MdxStatLimitPlugIn.Placed(player) < MdxStatLimitPlugIn.MostInAll || player.Level < rules.RequiredLevel
            || (npc is null && player.PlayerState.CurrentState != PlayerState.EnteredWorld)
            || (rules.ResetLimit is > 0 and var limit && attributes[Stats.Resets] >= limit))
        {
            // Also says what is missing.
            await new ResetCharacterAction(player, npc).ResetCharacterAsync().ConfigureAwait(false);
            return;
        }

        var zen = ResetProgressionCalculator.Calculate((int)attributes[Stats.Resets], (int)attributes[Stats.PointsPerReset], rules).RequiredZen;
        if (zen > 0 && !player.TryRemoveMoney(zen))
        {
            await player.ShowBlueMessageAsync($"Reset: precisa de {zen} de zen.").ConfigureAwait(false);
            return;
        }

        attributes[Stats.Resets]++;
        await StartAgainAsync(player, rules.LevelAfterReset).ConfigureAwait(false);
        await new LogoutAction().LogoutAsync(player, LogoutType.BackToCharacterSelection).ConfigureAwait(false);
    }

    /// <summary>Back to the first level and home, as OpenMU's own reset: no level 1 wakes up on the hardest map.</summary>
    public static async ValueTask StartAgainAsync(Player player, int level)
    {
        var character = player.SelectedCharacter!;
        player.Attributes![Stats.Level] = level;
        character.Experience = 0;
        if (character.CharacterClass!.HomeMap is { } home
            && await player.GameContext.GetMapAsync((ushort)home.Number).ConfigureAwait(false) is { SafeZoneSpawnGate: { } gate })
        {
            character.PositionX = (byte)Rand.NextInt(gate.X1, gate.X2);
            character.PositionY = (byte)Rand.NextInt(gate.Y1, gate.Y2);
            character.CurrentMap = gate.Map;
        }
    }
}
