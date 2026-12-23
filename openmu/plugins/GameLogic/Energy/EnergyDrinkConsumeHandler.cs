// Licensed under the MIT License.
namespace MUnique.OpenMU.GameLogic.Energy;

using System.Runtime.InteropServices;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.DataModel.Entities;
using MagicEffectDefinition = MUnique.OpenMU.Persistence.BasicModel.MagicEffectDefinition;
using MUnique.OpenMU.PlugIns;

/// <summary>Consumes the MDx energy drink and applies a non-stacking server-side speed boost.</summary>
[PlugIn]
[Display(Name = "MDx Energético")]
[Guid("a8e3a2b3-6e62-43ac-878b-d85f28ea1390")]
public sealed class EnergyDrinkConsumeHandler : BaseConsumeHandlerPlugIn
{
    public override ItemIdentifier Key => new(120, 15);

    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (player.Attributes is null || !await base.ConsumeItemAsync(player, item, targetItem, fruitUsage).ConfigureAwait(false))
            return false;

        const short effectId = 230;
        if (player.MagicEffectList.ActiveEffects.TryGetValue(effectId, out var previous))
            await previous.DisposeAsync().ConfigureAwait(false);

        var definition = new MagicEffectDefinition
        {
            Number = effectId,
            SubType = 230,
            Name = "MDx Energético",
            InformObservers = false,
            SendDuration = false,
            StopByDeath = true,
        };
        var effect = new MagicEffect(TimeSpan.FromSeconds(30), definition,
            new MagicEffect.ElementWithTarget(new ConstantElement(0.2f, AggregateType.AddRaw), Stats.MovementSpeedFactor));
        await player.MagicEffectList.AddEffectAsync(effect).ConfigureAwait(false);
        return true;
    }
}

