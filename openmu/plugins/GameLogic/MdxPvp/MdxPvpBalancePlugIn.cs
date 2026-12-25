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
/// The numbers come from `tools/balance/pvp.py`, which also prints who beats whom. The buffs' side is `sql/mdx_pvp.sql`.
/// </summary>
[PlugIn]
[Display(Name = "MDx PvP balance", Description = "Evens the classes out between players: hit rates, defense, damage and shield.")]
[Guid("8d0c5c1a-3f0e-4b6e-9d62-5a1e7c40b9f3")]
public class MdxPvpBalancePlugIn : IPlayerStateChangedPlugIn
{
    /// <summary>Shield for each stat point, on top of OpenMU's 1.2.</summary>
    private const float Shield = 7.8f;

    /// <summary>What every class ends up with, by agility: attack rate, defense rate and defense.</summary>
    private const float AttackRate = 4.5f;
    private const float DefenseRate = 0.5f;
    private const float Defense = 1f / 6;

    /// <summary>By class family (class number / 4), DW DK Elf MG DL Summoner RF: OpenMU's own rates by agility, and the damage we add for each stat point.</summary>
    private static readonly (float AttackRate, float DefenseRate, float Defense, float Damage)[] Families =
    [
        (4f, 0.25f, 1f / 8, 0.24f),
        (4.5f, 0.5f, 1f / 6, 0.95f),
        (0.6f, 0.1f, 1f / 20, 0.02f),
        (3.5f, 0.25f, 1f / 10, 0.38f),
        (4f, 0.5f, 1f / 14, 0.50f),
        (3.5f, 0.5f, 1f / 6, 0.63f),
        (3.6f, 0.2f, 1f / 16, 0.18f),
    ];

    private static readonly AttributeDefinition[] Points = [Stats.TotalStrength, Stats.TotalAgility, Stats.TotalVitality, Stats.TotalEnergy, Stats.TotalLeadership];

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
        Add(Stats.AttackRatePvp, Stats.TotalAgility, AttackRate - family.AttackRate);
        Add(Stats.DefenseRatePvp, Stats.TotalAgility, DefenseRate - family.DefenseRate);
        Add(Stats.DefensePvp, Stats.TotalAgility, Defense - family.Defense);
        foreach (var point in Points)
        {
            Add(Stats.FinalDamageIncreasePvp, point, family.Damage);
            Add(Stats.MaximumShield, point, Shield);
        }

        _ = ShowAsync(player);
        return ValueTask.CompletedTask;

        void Add(AttributeDefinition target, AttributeDefinition source, float factor)
        {
            if (factor > 0)
            {
                attributes.AddAttributeRelationship(new AttributeRelationship(target, factor, source), attributes, AggregateType.AddRaw);
            }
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
