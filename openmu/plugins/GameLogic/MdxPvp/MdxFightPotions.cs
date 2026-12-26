// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxPvp;

using System.Runtime.CompilerServices;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;

/// <summary>
/// Life potions while one fights another player: half of what they give against monsters (`HEAL` in tools/balance/pvp.py), or a build
/// of vitality that drinks without a pause could not be brought down. <see cref="MdxPvpGuardPlugIn"/> tells who fights.
/// </summary>
internal static class MdxFightPotions
{
    /// <summary>Percent of the whole life a large potion gives in a fight; the smaller ones two thirds and a third of it.</summary>
    private const double Large = 15;

    /// <summary>How long a fight goes on after the last blow.</summary>
    private const int FightMs = 10_000;

    private static readonly ConditionalWeakTable<Player, StrongBox<long>> LastBlow = new();

    private static readonly Dictionary<short, IItemConsumeHandlerPlugIn> Handlers = new()
    {
        [1] = Weak(new SmallHealthPotionConsumeHandlerPlugIn(), Large / 3),
        [2] = Weak(new MediumHealthPotionConsumeHandlerPlugIn(), Large * 2 / 3),
        [3] = Weak(new LargeHealthPotionConsumeHandlerPlugIn(), Large),
        [38] = new Complex(ItemConstants.SmallComplexPotion, Weak(new SmallHealthPotionConsumeHandlerPlugIn(), Large / 3), new MdxSmallShieldPotion()),
        [39] = new Complex(ItemConstants.MediumComplexPotion, Weak(new MediumHealthPotionConsumeHandlerPlugIn(), Large * 2 / 3), new MdxMediumShieldPotion()),
        [40] = new Complex(ItemConstants.LargeComplexPotion, Weak(new LargeHealthPotionConsumeHandlerPlugIn(), Large), new MdxLargeShieldPotion()),
    };

    /// <summary>One player hit another: both fight.</summary>
    public static void Blow(Player victim, Player striker)
    {
        var now = Environment.TickCount64;
        LastBlow.GetOrCreateValue(victim).Value = now;
        LastBlow.GetOrCreateValue(striker).Value = now;
    }

    /// <summary>What drinks the potion for a player who fights another one; null when he does not, or it is no life potion.</summary>
    public static IItemConsumeHandlerPlugIn? For(Player player, ItemDefinition? item) =>
        item is { Group: 14 } && Handlers.TryGetValue(item.Number, out var handler)
        && LastBlow.TryGetValue(player, out var last) && Environment.TickCount64 - last.Value < FightMs ? handler : null;

    private static T Weak<T>(T handler, double percent)
        where T : HealthPotionConsumeHandlerPlugIn
    {
        var configuration = (RecoverConsumeHandlerConfiguration)handler.CreateDefaultConfig();
        configuration.TotalRecoverPercentage = percent;
        handler.Configuration = configuration;
        return handler;
    }

    private sealed class Complex(ItemIdentifier key, HealthPotionConsumeHandlerPlugIn health, ShieldPotionConsumeHandlerPlugIn shield)
        : ComplexPotionConsumeHandlerPlugIn(health, shield)
    {
        /// <inheritdoc />
        public override ItemIdentifier Key => key;
    }
}
