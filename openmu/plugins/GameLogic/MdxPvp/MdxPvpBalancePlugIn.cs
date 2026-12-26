// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxPvp;

using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Character;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Evens the classes out between players. OpenMU's formulas grow apart with the stats many resets give; this adds,
/// from the character's own stats, only to what counts between players (and to the shield, for longer fights).
/// The numbers come from `tools/balance/pvp.py`, which also prints who beats whom. The buffs' side is `sql/mdx_pvp.sql` and `sql/mdx_support.sql`.
/// </summary>
[PlugIn]
[Display(Name = "MDx PvP balance", Description = "Evens the classes out between players: hit rates, defense, damage and shield.")]
[Guid("8d0c5c1a-3f0e-4b6e-9d62-5a1e7c40b9f3")]
public class MdxPvpBalancePlugIn : IPlayerStateChangedPlugIn
{
    /// <summary>Shield for each stat point, on top of OpenMU's 1.2, and for each point of health: a friend's Swell Life counts between players.</summary>
    private const float Shield = 10.8f;
    private const float ShieldOfHealth = 6;

    /// <summary>What every class ends up with, by agility: attack rate, defense rate and defense.</summary>
    private const float AttackRate = 4.5f;
    private const float DefenseRate = 0.5f;
    private const float Defense = 1f / 6;

    /// <summary>The points 50 resets give. OpenMU multiplies the stats of some classes with each other: past this the others need more.</summary>
    private const float Lifetime = 28000;

    /// <summary>
    /// By class family (class number / 4), DW DK Elf MG DL Summoner RF: OpenMU's own rates by agility, the damage we add for
    /// each point of the stats the class fights with, for each point past <see cref="Lifetime"/>, and those stats. A build of all energy is a support: its buffs are its strength.
    /// </summary>
    private static readonly (float AttackRate, float DefenseRate, float Defense, float Damage, float Extra, AttributeDefinition[] Fights)[] Families =
    [
        (4f, 0.25f, 1f / 8, 0.08f, 1.5f, [Stats.TotalAgility, Stats.TotalEnergy]),
        (4.5f, 0.5f, 1f / 6, 0.44f, 2.5f, [Stats.TotalStrength, Stats.TotalAgility]),
        (0.6f, 0.1f, 1f / 20, 0f, 1.0f, [Stats.TotalStrength, Stats.TotalAgility]),
        (3.5f, 0.25f, 1f / 10, 0.16f, 1.8f, [Stats.TotalStrength, Stats.TotalAgility]),
        (4f, 0.5f, 1f / 14, 0.31f, 0.7f, [Stats.TotalStrength, Stats.TotalAgility, Stats.TotalLeadership]),
        (3.5f, 0.5f, 1f / 6, 0.37f, 2.6f, [Stats.TotalAgility, Stats.TotalEnergy]),
        (3.6f, 0.2f, 1f / 16, 0.08f, 0.9f, [Stats.TotalStrength, Stats.TotalAgility, Stats.TotalVitality]),
    ];

    private static readonly AttributeDefinition[] Points = [Stats.TotalStrength, Stats.TotalAgility, Stats.TotalVitality, Stats.TotalEnergy, Stats.TotalLeadership];

    /// <summary>More of what this adds, by a share of it: a Master Reset's strength (MasterPowerPlugIn).</summary>
    internal static void Strengthen(Player player, float share)
    {
        if (player.Attributes is not { } attributes || player.SelectedCharacter?.CharacterClass is not { } characterClass || characterClass.Number >> 2 >= Families.Length)
        {
            return;
        }

        var (_, _, _, damage, extra, fights) = Families[characterClass.Number >> 2];
        foreach (var stat in fights)
        {
            Add(attributes, Stats.FinalDamageIncreasePvp, stat, damage * share);
        }

        foreach (var point in Points)
        {
            Add(attributes, Stats.MaximumShield, point, Shield * share);
        }

        if (extra <= 0)
        {
            return;
        }

        var past = new SimpleElement(Past(), AggregateType.AddRaw);
        attributes.AddElement(past, Stats.FinalDamageIncreasePvp);
        foreach (var point in Points)
        {
            attributes.GetOrCreateAttribute(point).ValueChanged += (_, _) => past.Value = Past();
        }

        float Past() => Math.Max(0, Points.Sum(point => attributes[point]) - Lifetime) * extra * share;
    }

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (previousState != PlayerState.CharacterSelection || currentState != PlayerState.EnteredWorld
            || player.Attributes is not { } attributes || player.SelectedCharacter?.CharacterClass is not { } characterClass
            || characterClass.Number >> 2 >= Families.Length)
        {
            return ValueTask.CompletedTask;
        }

        var family = Families[characterClass.Number >> 2];
        Add(attributes, Stats.AttackRatePvp, Stats.TotalAgility, AttackRate - family.AttackRate);
        Add(attributes, Stats.DefenseRatePvp, Stats.TotalAgility, DefenseRate - family.DefenseRate);
        Add(attributes, Stats.DefensePvp, Stats.TotalAgility, Defense - family.Defense);
        Add(attributes, Stats.MaximumShield, Stats.MaximumHealth, ShieldOfHealth);
        Strengthen(player, 1);
        _ = ShowAsync(player);
        return ValueTask.CompletedTask;
    }

    private static void Add(IAttributeSystem attributes, AttributeDefinition target, AttributeDefinition source, float factor)
    {
        if (factor > 0)
        {
            attributes.AddAttributeRelationship(new AttributeRelationship(target, factor, source), attributes, AggregateType.AddRaw);
        }
    }

    /// <summary>The character's first packet has 16-bit numbers: the whole ones follow it (MdxWideStatsPlugIn).</summary>
    private static async Task ShowAsync(Player player)
    {
        try
        {
            await Task.Delay(TimeSpan.FromSeconds(2)).ConfigureAwait(false);
            foreach (var stat in new[] { Stats.MaximumHealth, Stats.CurrentHealth })
            {
                await player.InvokeViewPlugInAsync<IUpdateStatsPlugIn>(p => p.UpdateStatsAsync(stat, player.Attributes?[stat] ?? 0)).ConfigureAwait(false);
            }
        }
        catch (Exception ex)
        {
            player.Logger.LogDebug(ex, "MDx PvP balance: the stats of {Player} could not be shown.", player.Name);
        }
    }
}
