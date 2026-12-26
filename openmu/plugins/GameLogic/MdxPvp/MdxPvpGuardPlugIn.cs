// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxPvp;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// What a blow of one player takes from another. The more one attacker strikes in a second, the less the rest of it takes,
/// whatever the gear, the combo or a lucky row of critical hits; and shield and health run out together, or a class with
/// little health fell with most of its shield left. On top of that each class has its part: a fighter in reach brings a
/// caster or an archer down fast and stands their blows longer, and behind a raised shield they hardly hurt him. OpenMU tells of a hit before it looks whether one died of it, so the
/// right amounts are set in between.
/// </summary>
[PlugIn]
[Display(Name = "MDx PvP guard", Description = "Limits what a player can lose to another one in a second.")]
[Guid("3e9a7c41-58d2-4b06-9f1c-72c4e0ab85d6")]
public class MdxPvpGuardPlugIn : IAttackableGotHitPlugIn, IPlayerStateChangedPlugIn
{
    /// <summary>Of shield and health together: a second's blows take all they strike up to the first, and never the second; `tools/balance/pvp.py`.</summary>
    private const float FreeASecond = 0.055f;
    private const float MostASecond = 0.085f;

    /// <summary>
    /// By class family (class number / 4), DW DK Elf MG DL Summoner RF: how hard he strikes one who fights from afar within
    /// <see cref="Reach"/>, how much of such a one's blows he takes, and how much of a second's most his reflection may take.
    /// The first is 0 for those who fight from afar.
    /// </summary>
    private static readonly (float Close, float Stands, float Reflects)[] Parts =
    [
        (0f, 1f, 0.1f),
        (1.5f, 0.6f, 0.25f),
        (0f, 1f, 0.1f),
        (1.25f, 0.8f, 0.15f),
        (1.25f, 0.75f, 0.2f),
        (0f, 1f, 0.2f),
        (1.5f, 0.65f, 0.2f),
    ];

    private const int Reach = 3;

    /// <summary>The Defense skill of a shield (magic effect 200): what gets through from afar and from a fighter, and what its bearer's own blows are worth meanwhile.</summary>
    private const short RaisedShield = 200;
    private const float ShieldFromAfar = 0.35f;
    private const float ShieldFromFighter = 0.65f;
    private const float ShieldStrikes = 0.7f;

    private static readonly ConditionalWeakTable<Player, Fight> Fights = new();

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (previousState == PlayerState.CharacterSelection && currentState == PlayerState.EnteredWorld && player.Attributes is { } attributes)
        {
            var fight = new Fight { Health = attributes[Stats.CurrentHealth] };
            Fights.AddOrUpdate(player, fight);
            attributes.GetOrCreateAttribute(Stats.CurrentHealth).ValueChanged += (_, _) =>
            {
                fight.Before = fight.Health;
                fight.Health = attributes[Stats.CurrentHealth];
            };
        }

        return ValueTask.CompletedTask;
    }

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
        if (hit < 1)
        {
            return;
        }

        var fight = Fights.GetOrCreateValue(victim);
        lock (fight.Strikes)
        {
            // What he had before the blow. One past the end of the shield goes on into the health: only the sum is known then.
            var both = stats[Stats.CurrentHealth] + stats[Stats.CurrentShield] + hit;
            if (both < 1)
            {
                return;
            }

            var health = stats[Stats.CurrentShield] < 1
                ? Math.Clamp(fight.Before, 0, Math.Min(both, stats[Stats.MaximumHealth]))
                : stats[Stats.CurrentHealth] + hitInfo.HealthDamage;
            var shield = both - health;

            var reflected = hitInfo.Attributes.HasFlag(DamageAttributes.Reflected);
            var taken = Math.Min(both, fight.Take(striker, reflected, hit, stats[Stats.MaximumHealth] + stats[Stats.MaximumShield]) * Part(striker, victim, reflected));
            var ofHealth = taken * Math.Min(hitInfo.HealthDamage / hit, health / both);
            if (taken - ofHealth > shield)
            {
                ofHealth = taken - shield;
            }

            stats[Stats.CurrentShield] = Math.Clamp(shield - (taken - ofHealth), 0, stats[Stats.MaximumShield]);
            stats[Stats.CurrentHealth] = Math.Min(health - ofHealth, stats[Stats.MaximumHealth]);
        }
    }

    /// <summary>What the two classes, the distance and a raised shield make of a blow.</summary>
    private static float Part(Player striker, Player victim, bool reflected)
    {
        var (close, _, reflects) = PartsOf(striker);
        var (fighter, stands, _) = PartsOf(victim);
        if (reflected)
        {
            // It hurts those with little health most.
            return fighter > 0 ? reflects / 2 : reflects;
        }

        var part = close > 0 && fighter <= 0 && striker.GetDistanceTo(victim) <= Reach ? close
            : close <= 0 ? stands : 1;
        if (IsShielded(victim))
        {
            part *= close > 0 ? ShieldFromFighter : ShieldFromAfar;
        }

        return IsShielded(striker) ? part * ShieldStrikes : part;
    }

    private static (float Close, float Stands, float Reflects) PartsOf(Player player) =>
        player.SelectedCharacter?.CharacterClass is { } known && known.Number >> 2 < Parts.Length ? Parts[known.Number >> 2] : (0, 1, 0.1f);

    private static bool IsShielded(Player player) => player.MagicEffectList.ActiveEffects.ContainsKey(RaisedShield);

    /// <summary>What blows of this share of shield and health take in a second.</summary>
    private static float Paced(float struck)
    {
        const float Room = MostASecond - FreeASecond;
        return struck <= FreeASecond ? struck : FreeASecond + (Room * (1 - MathF.Exp((FreeASecond - struck) / Room)));
    }

    /// <summary>What a player's enemies struck him with in the running second of each, and his health before its last change.</summary>
    private sealed class Fight
    {
        public Dictionary<(Player Striker, bool Reflected), (long Since, float Struck)> Strikes { get; } = new();

        public float Health { get; set; }

        public float Before { get; set; } = float.MaxValue;

        public float Take(Player striker, bool reflected, float hit, float whole)
        {
            var now = Environment.TickCount64;
            foreach (var old in this.Strikes.Where(s => now - s.Value.Since >= 2000).Select(s => s.Key).ToList())
            {
                this.Strikes.Remove(old);
            }

            // Whole seconds one after the other, so a slow blow does not lose the time between two.
            var (since, struck) = this.Strikes.TryGetValue((striker, reflected), out var known) ? known : (now, 0f);
            if (now - since >= 1000)
            {
                (since, struck) = (since + 1000, 0f);
            }

            var all = struck + (hit / whole);
            this.Strikes[(striker, reflected)] = (since, all);
            return (Paced(all) - Paced(struck)) * whole;
        }
    }
}
