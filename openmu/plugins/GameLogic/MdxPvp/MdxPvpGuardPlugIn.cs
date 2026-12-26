// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxPvp;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// No player falls to another's first blow: from one attacker he loses a tenth of his shield and health a second at most,
/// whatever the gear, the combo or a lucky row of critical hits. OpenMU tells of a hit before it looks whether one died
/// of it, so what was too much goes back in between.
/// </summary>
[PlugIn]
[Display(Name = "MDx PvP guard", Description = "Limits what a player can lose to another one in a second.")]
[Guid("3e9a7c41-58d2-4b06-9f1c-72c4e0ab85d6")]
public class MdxPvpGuardPlugIn : IAttackableGotHitPlugIn
{
    /// <summary>Of shield and health together; `MOST_A_SECOND` in tools/balance/pvp.py.</summary>
    private const float MostASecond = 0.10f;

    private static readonly ConditionalWeakTable<Player, Dictionary<Player, (long Since, float Lost)>> Losses = new();

    /// <inheritdoc />
    public void AttackableGotHit(IAttackable attackable, IAttacker attacker, HitInfo hitInfo)
    {
        if (attackable is not Player { Attributes: { } stats } victim
            || (attacker as Player ?? (attacker as IPlayerSurrogate)?.Owner) is not { } striker || striker == victim)
        {
            return;
        }

        MdxFightPotions.Blow(victim, striker);
        var hit = (float)hitInfo.HealthDamage + hitInfo.ShieldDamage;
        var most = (stats[Stats.MaximumHealth] + stats[Stats.MaximumShield]) * MostASecond;
        var losses = Losses.GetValue(victim, _ => new());
        lock (losses)
        {
            var now = Environment.TickCount64;
            foreach (var old in losses.Where(l => now - l.Value.Since >= 1000).Select(l => l.Key).ToList())
            {
                losses.Remove(old);
            }

            var (since, lost) = losses.TryGetValue(striker, out var known) ? known : (now, 0f);
            var taken = Math.Min(hit, Math.Max(0, most - lost));
            losses[striker] = (since, lost + taken);
            var back = hit - taken;
            if (back < 1)
            {
                return;
            }

            // Health first, but no more than this hit can have taken of it: with the shield gone all of it.
            var health = Math.Min(back, hitInfo.HealthDamage + (stats[Stats.CurrentShield] < 1 ? hitInfo.ShieldDamage : 0f));
            stats[Stats.CurrentHealth] = Math.Min(stats[Stats.MaximumHealth], stats[Stats.CurrentHealth] + health);
            stats[Stats.CurrentShield] = Math.Min(stats[Stats.MaximumShield], stats[Stats.CurrentShield] + back - health);
        }
    }
}
