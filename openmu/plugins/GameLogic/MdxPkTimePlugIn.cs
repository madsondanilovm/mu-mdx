// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using System.Runtime.CompilerServices;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>Changes the time added for a newly recorded player kill to twenty minutes.</summary>
[PlugIn]
[Display(Name = "MDx PK duration")]
[System.Runtime.InteropServices.Guid("7e57f75e-e8a4-4e31-929d-2769c3300120")]
public class MdxPkTimePlugIn : IAttackableGotHitPlugIn, IAttackableGotKilledPlugIn
{
    private static readonly ConditionalWeakTable<Player, Hit> Pending = new();
    private sealed record Hit(Player Attacker, int Count);

    public void AttackableGotHit(IAttackable attackable, IAttacker attacker, HitInfo hitInfo)
    {
        if (attackable is not Player victim || attacker is not Player killer || victim == killer
            || victim.Attributes is not { } attributes || attributes[Stats.CurrentHealth] >= 1
            || killer.SelectedCharacter is not { } character) return;
        Pending.Remove(victim);
        Pending.Add(victim, new Hit(killer, character.PlayerKillCount));
    }

    public ValueTask AttackableGotKilledAsync(IAttackable killed, IAttacker? killer)
    {
        if (killed is Player victim && Pending.TryGetValue(victim, out var hit))
        {
            Pending.Remove(victim);
            if (killer == hit.Attacker && hit.Attacker.SelectedCharacter is { } character
                && character.PlayerKillCount > hit.Count)
            {
                // OpenMU adds an hour for each kill. Preserve the earlier remaining time.
                character.StateRemainingSeconds = Math.Max(0, character.StateRemainingSeconds - 2400);
            }
        }
        return ValueTask.CompletedTask;
    }
}
