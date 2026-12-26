// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using System.Runtime.InteropServices;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// At most 32000 points in a stat, what is over goes back to the free points; and at most 120000 in all, free ones too,
/// where more resets only count. OpenMU's own maximum would hold for the
/// game masters too, and cut their stats when they are saved. The client's is `MOST_POINTS` in `src/modules/hero`.
/// </summary>
[PlugIn]
[Display(Name = "MDx stat limit", Description = "At most 32000 points in each stat and 120000 in all, game masters aside.")]
[Guid("5c7d2f1e-94ab-4e63-8a0d-b6f3c1d8e247")]
public class MdxStatLimitPlugIn : IPlayerStateChangedPlugIn, ICharacterLevelUpPlugIn
{
    internal const int Most = 32000;
    internal const int MostInAll = 120000;

    /// <summary>The points in the stats a player raises himself.</summary>
    internal static int Placed(Player player) =>
        player.SelectedCharacter?.CharacterClass?.StatAttributes.Where(s => s.IncreasableByPlayer).Sum(s => (int)player.Attributes![s.Attribute]) ?? 0;

    /// <inheritdoc />
    public void CharacterLeveledUp(Player player) => LimitAll(player);

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (previousState != PlayerState.CharacterSelection || currentState != PlayerState.EnteredWorld
            || player.Attributes is not { } attributes || player.SelectedCharacter is not { CharacterStatus: < CharacterStatus.GameMaster } character)
        {
            return ValueTask.CompletedTask;
        }

        foreach (var stat in character.CharacterClass?.StatAttributes.Where(s => s.IncreasableByPlayer).Select(s => s.Attribute).ToList() ?? [])
        {
            if (stat is null)
            {
                continue;
            }

            Limit();
            attributes.GetOrCreateAttribute(stat).ValueChanged += (_, _) => Limit();

            void Limit()
            {
                var over = (int)attributes[stat] - Most;
                if (over > 0)
                {
                    character.LevelUpPoints += over;
                    attributes[stat] = Most;
                }
            }
        }

        LimitAll(player);
        return ValueTask.CompletedTask;
    }

    private static void LimitAll(Player player)
    {
        if (player.Attributes is not null && player.SelectedCharacter is { CharacterStatus: < CharacterStatus.GameMaster } character)
        {
            character.LevelUpPoints = Math.Min(character.LevelUpPoints, Math.Max(0, MostInAll - Placed(player)));
        }
    }
}
