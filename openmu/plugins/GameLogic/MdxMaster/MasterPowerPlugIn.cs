// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxMaster;

using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.MdxPvp;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Each Master Reset a character ever did, spent or not, makes it stronger for good: 1% more damage, health and shield,
/// up to <see cref="Most"/> of them.
/// </summary>
[PlugIn]
[Display(Name = "MDx Master Reset power", Description = "1% more damage, health and shield for each Master Reset done, 50% at most.")]
[Guid("e27b0d5c-6f14-4a98-b3c7-08d9f5a2c61e")]
public class MasterPowerPlugIn : IPlayerStateChangedPlugIn
{
    internal const int Most = 50;
    private const float Each = 0.01f;

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (previousState == PlayerState.CharacterSelection && currentState == PlayerState.EnteredWorld && player.SelectedCharacter is IIdentifiable { } known)
        {
            _ = Task.Run(() => StrengthenAsync(player, known.Id));
        }

        return ValueTask.CompletedTask;
    }

    private static async Task StrengthenAsync(Player player, Guid character)
    {
        try
        {
            await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
            var (done, _) = await MasterStore.ReadAsync(db, character).ConfigureAwait(false);
            if (done > 0 && player.Attributes is { } attributes)
            {
                var share = Math.Min(done, Most) * Each;
                attributes.AddElement(new SimpleElement(1 + share, AggregateType.Multiplicate), Stats.AttackDamageIncrease);
                attributes.AddElement(new SimpleElement(1 + share, AggregateType.Multiplicate), Stats.MaximumHealth);
                MdxPvpBalancePlugIn.Strengthen(player, share);
            }
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx Master Reset: the strength of {Player} could not be read.", player.Name);
        }
    }
}
