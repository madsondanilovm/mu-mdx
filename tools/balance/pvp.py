"""Who beats whom between players: the numbers of openmu/plugins/GameLogic/MdxPvp/MdxPvpBalancePlugIn.cs.

`python3 tools/balance/pvp.py` prints, for several amounts of stat points, the seconds the row's class needs to bring the
column's down (both standing in reach) without and with shield potions, the row's advantage (over 1 it wins), what a build of
all energy does in a fight, and what each support's buff is worth to a friend. `--fit` works the damage out anew.
`--check` fails when a class strays from its aim or a fight is over too soon.
The damage formulas are OpenMU 0.9.10's; the builds are one usual spread per class, all with the same gear.
"""
import math
import sys

LEVEL, WEAPON = 600, 200
SHIELD, SHIELD_OF_HEALTH = 10.8 + 1.2, 6  # a stat point (ours and OpenMU's own) and a point of health
ATTACK_RATE, DEFENSE_RATE, DEFENSE = 4.5, 0.5, 1 / 3
VITALITY_MULTIPLIER = 3  # the end in openmu/sql/mdx_support.sql
POTION = .01  # of the whole shield, twice a second (MdxShieldPotions.cs)
HEAL = .15  # of the whole life, twice a second, while one fights a player (MdxFightPotions.cs)
# Of shield and health together, what one attacker takes in a second: all of it up to the first, then less and less of the rest, never the second (MdxPvpGuardPlugIn.cs).
FREE_A_SECOND, MOST_A_SECOND = .055, .085
POINTS = 25000
LIFETIME = 28000  # the points 50 resets give; what each class adds to a blow for every point past it, so characters full of points are even too
# Far past what a second can take: how fast one's hand or connection is no longer decides.
EXTRA = {'BK': 2.5, 'SM': 1.5, 'ELF': 1.0, 'MG': 1.8, 'DL': 0.7, 'SUM': 2.6, 'RF': 0.9}
FULL = 30000
# Each class's part (MdxPvpGuardPlugIn.cs): how hard it strikes one who fights from afar when in reach (0: it fights from afar itself),
# how much of such a one's blows it takes, and how much of a second's most its reflection may take. `duel` is without these.
PARTS = {'SM': (0, 1, .1), 'BK': (1.5, .6, .25), 'ELF': (0, 1, .1), 'MG': (1.25, .8, .15), 'DL': (1.25, .75, .2), 'SUM': (0, 1, .2), 'RF': (1.5, .65, .2)}
SHIELD_FROM_AFAR, SHIELD_FROM_FIGHTER, SHIELD_STRIKES = .35, .65, .7  # the Defense skill of a shield
# Agility points a point of the speed its blows go by, and `haste` of src/controllers/anim/playSpeed.ts: what speed past 200 adds.
SPEED = {'BK': 15, 'SM': 10, 'ELF': 50, 'MG': 15, 'DL': 10, 'SUM': 20, 'RF': 9}


def haste(agility, by):
    return 1 + .3 * max(0, math.log2(max(1, agility / by) / 200))


# The buffs as openmu/sql/mdx_support.sql has them, by the caster's points (str, agi, vit, ene, cmd): the start, what a point adds, the end.
def swell_life(s): return min(1.2, .12 + s[3] / 25000 + s[2] / 50000)
def soul_barrier(s): return min(.6, .1 + s[3] / 60000 + s[1] / 100000)
def berserker(s): return min(1.2, s[3] / 25000), -min(.4, max(.1, .4 - s[3] / 60000))
def greater_damage(s): return 60 + s[3] / 12
def greater_defense(s): return 40 + s[3] / 16
def critical_damage(s): return s[3] / 10 + s[4] / 25
def more_vitality(s): return min(4000, 16 + s[3] / 8)
def more_block(s): return 16 + s[3] / 8
def reflection(s): return min(.3, .05 + s[3] / 100000)


# name: points (str, agi, vit, ene, cmd), damage by stats (low, high), double wield, skill multiplier, staff, hits a cast, seconds a cast
# (the client's clip at the speed cap), OpenMU's defense by agility, health a vitality point, the skill's own damage, the stats it fights with
CLASSES = {
    'BK': ((.42, .25, .25, .08, 0), lambda s: (s[0] / 6, s[0] / 4), 1.1, lambda s: 2 + s[3] / 1000, 1, 1, .50, 1 / 3, 3, 60, (0, 1)),
    'SM': ((.02, .23, .20, .55, 0), lambda s: (s[3] / 9, s[3] / 4), 1, lambda s: 1, 1.6, 1.5, .35, 1 / 4, 2, 45, (1, 3)),
    'ELF': ((.25, .50, .20, .05, 0), lambda s: (s[1] / 7 + s[0] / 14, s[1] / 4 + s[0] / 8), 1, lambda s: 1, 1, 2.5, .25, 1 / 10, 2, 0, (0, 1)),
    'MG': ((.50, .25, .17, .08, 0), lambda s: (s[0] / 6 + s[3] / 12, s[0] / 4 + s[3] / 8), 1.1, lambda s: 2, 1, 1, .27, 1 / 5, 2, 80, (0, 1)),
    'DL': ((.40, .18, .14, .13, .15), lambda s: (s[0] / 7 + s[3] / 14, s[0] / 5 + s[3] / 10), 1, lambda s: 2 + s[3] / 2000, 1, 1, .27, 1 / 7, 2, 130, (0, 1, 4)),
    'SUM': ((.02, .23, .20, .55, 0), lambda s: (s[3] / 9, s[3] / 4), 1, lambda s: 1, 1.4, 1, .37, 1 / 3, 2, 70, (1, 3)),
    'RF': ((.35, .18, .35, .12, 0), lambda s: (s[0] / 7 + s[2] / 15, s[0] / 5 + s[2] / 12), 1, lambda s: min(VITALITY_MULTIPLIER, .5 + s[2] / 1000), 1, 4, .60, 1 / 8, 2, 0, (0, 1, 2)),
}
SUPPORT = (.02, .06, .06, .86, 0)
# What the plugin adds to a blow for each point of the stats the class fights with, and how a class should fare on average.
DAMAGE = {'BK': .44, 'SM': .08, 'ELF': 0, 'MG': .16, 'DL': .31, 'SUM': .37, 'RF': .08}
AIM = {'BK': 1.08, 'SM': 1, 'ELF': .95, 'MG': 1, 'DL': 1, 'SUM': 1, 'RF': 1.05}


def paced(rate):
    room = MOST_A_SECOND - FREE_A_SECOND
    return rate if rate <= FREE_A_SECOND else FREE_A_SECOND + room * (1 - math.exp((FREE_A_SECOND - rate) / room))


def spread(name, points, split=None):
    if points == FULL:  # in each stat
        return [FULL] * (5 if name == 'DL' else 4) + [0] * (name != 'DL')
    return [points * part for part in split or CLASSES[name][0]]


def duel(a, d, points, damage, split=None, split2=None, power=0, armour=0, critical=0, swell=0, vitality=0, block=0):
    """Seconds `a` needs for `d`, without and with shield potions. `power` and `critical` are a friend's buffs on `a`, the rest on `d`."""
    _, base, double, multiplier, staff, hits, cast, _, _, skill, fights = CLASSES[a]
    s, t = spread(a, points, split), spread(d, points, split2)
    defense, health = CLASSES[d][7:9]
    swell = max(swell, swell_life(t)) if d == 'BK' else swell
    barrier = soul_barrier(t) if d == 'SM' else 0
    frenzy = berserker(s)[0] if a == 'SUM' else 0
    cut = berserker(t)[1] if d == 'SUM' else 0
    guard = (t[1] * DEFENSE + 800) / 2 + armour
    chance = max(.03, 1 - (DEFENSE_RATE * t[1] + 2 * LEVEL + block) / (ATTACK_RATE * s[1] + 3 * LEVEL))
    low, high = base(s)
    low, high = (low * (1 + frenzy) + WEAPON + skill) * staff, (high * (1 + frenzy) + WEAPON + skill * 1.5) * staff
    blow = .6 * max((low + high) / 2 * double - guard, LEVEL / 10) + .4 * max((high * 1.2 + critical) * double - guard, LEVEL / 10)
    blow = (blow + power) * .9 * multiplier(s) * (1 - barrier) + damage[a] * sum(s[i] for i in fights) + EXTRA[a] * max(0, sum(s) - LIFETIME)
    life = (t[2] + vitality) * health * (1 + swell) * (1 + cut)
    shield = SHIELD * sum(t) + SHIELD_OF_HEALTH * life + (t[1] * defense + 800) / 2 + LEVEL ** 2 / 30
    rate = paced(blow * hits * chance / cast * haste(s[1], SPEED[a]) / (shield + life)) * (shield + life)
    # The guard lets the shield and the health run out together.
    return (shield + life) / rate, (shield + life) / max(rate - 2 * POTION * shield, 1e-9)


def taken(a, d, points, damage, reach=True, shielded=(), potions=True):
    """The share of `d` that `a` takes in a second, each class playing its part, what `d`'s own blows bring back on it included, less shield potions."""
    close, _, reflects = PARTS[a]
    fighter, stands, _ = PARTS[d]
    part = (close if reach else 0) if close and not fighter else 1 if close else stands
    part *= (SHIELD_FROM_FIGHTER if close else SHIELD_FROM_AFAR) if 'd' in shielded else 1
    part *= SHIELD_STRIKES if 'a' in shielded else 1
    return part / duel(a, d, points, damage)[0] + MOST_A_SECOND * reflects / (2 if fighter else 1) - (2 * POTION if potions else 0)


def average(points, damage, a):
    return math.exp(sum(math.log(duel(d, a, points, damage)[0] / duel(a, d, points, damage)[0]) for d in CLASSES) / len(CLASSES))


SECONDS = 16


def fit():
    damage = {a: .3 for a in CLASSES}
    middle = math.exp(sum(map(math.log, AIM.values())) / len(AIM))
    spreads = (POINTS, POINTS * .6, POINTS * .3)
    for _ in range(1500):
        off = {a: sum(math.log(AIM[a] / middle / average(points, damage, a)) for points in spreads) for a in CLASSES}
        # The whole of it, by how long the usual fight takes.
        mean = math.exp(sum(math.log(duel(a, d, POINTS, damage)[0]) for a in CLASSES for d in CLASSES) / len(CLASSES) ** 2)
        for a in CLASSES:
            damage[a] = max(0, damage[a] + .01 * off[a] + .01 * math.log(mean / SECONDS))
    return {a: round(value, 2) for a, value in damage.items()}


def show(damage):
    for points in (FULL, POINTS, POINTS * .6, POINTS * .3, POINTS * .12):
        print(f'\n{points:.0f} {"in each stat" if points == FULL else "points"}: seconds, with shield potions, advantage\n' + ' ' * 5 + '   |'.join(''.join(f'{d:>6}' for d in CLASSES) for _ in range(3)))
        for a in CLASSES:
            fights = [duel(a, d, points, damage) for d in CLASSES]
            print(f'{a:>5}' + ''.join(f'{f[0]:6.1f}' for f in fights) + '   |' + ''.join(f'{min(f[1], 999):6.0f}' for f in fights) + '   |'
                  + ''.join(f'{duel(d, a, points, damage)[0] / f[0]:6.2f}' for d, f in zip(CLASSES, fights)) + f'   {average(points, damage, a):.2f}')
    for title, more in (('each playing its part, in reach', {}), ('the same, the other behind a raised shield', {'shielded': 'd'})):
        print(f'\n{title}: seconds with shield potions, {FULL} in each stat | {POINTS} points')
        for a in CLASSES:
            print(f'{a:>5}' + '   |'.join(''.join(f'{1 / max(taken(a, d, points, damage, **more), 1e-3):6.0f}' for d in CLASSES) for points in (FULL, POINTS)))
    print('\nall energy against the usual builds (advantage)')
    for a in CLASSES:
        print(f'{a:>5}' + ''.join(f'{duel(d, a, POINTS, damage, None, SUPPORT)[0] / duel(a, d, POINTS, damage, SUPPORT)[0]:6.2f}' for d in CLASSES))
    print('\na friend of all energy: how much faster one kills, or how much longer one lives')
    for name, buff in buffs(spread('BK', POINTS, SUPPORT)).items():
        print(f'{name:>18}' + ''.join(f'{worth(c, buff, damage):6.2f}' for c in CLASSES))


def buffs(s):
    return {'elf damage': {'power': greater_damage(s)}, 'elf defense': {'armour': greater_defense(s)}, 'BK swell life': {'swell': swell_life(s)},
            'DL critical': {'critical': critical_damage(s)}, 'RF vitality': {'vitality': more_vitality(s)}, 'RF block': {'block': more_block(s)}}


def worth(c, buff, damage):
    offensive = 'power' in buff or 'critical' in buff
    pairs = [(c, d) if offensive else (d, c) for d in CLASSES]
    ratios = [duel(a, d, POINTS, damage)[0] / duel(a, d, POINTS, damage, **buff)[0] for a, d in pairs]
    mean = sum(ratios) / len(ratios)
    return mean if offensive else 1 / mean


def outheals(a, d, points, damage, split=(.15, .2, .6, .05, 0)):
    """Whether `d`, all vitality and drinking without a pause, gets back more life than `a` takes once the shield is gone."""
    t = spread(d, points, split)
    life = t[2] * CLASSES[d][8] * (1 + (swell_life(t) if d == 'BK' else 0)) * (1 + (berserker(t)[1] if d == 'SUM' else 0))
    shield = SHIELD * points + SHIELD_OF_HEALTH * life + (t[1] * CLASSES[d][7] + 800) / 2 + LEVEL ** 2 / 30
    rate = (shield + life) / duel(a, d, points, damage, None, split)[0]
    return rate < 2 * HEAL * life


def check(damage):
    bad = [f'{a} cannot bring a {d} of vitality down at {points:.0f}' for points in (POINTS, POINTS * .3) for a in CLASSES for d in CLASSES if outheals(a, d, points, damage)]
    for a in CLASSES:
        for d in CLASSES:
            if not .85 < duel(d, a, FULL, damage)[0] / duel(a, d, FULL, damage)[0] < 1.18:
                bad.append(f'{a} against {d} with {FULL} in each stat: {duel(d, a, FULL, damage)[0] / duel(a, d, FULL, damage)[0]:.2f}')
    for points in (FULL, POINTS):
        for a in (c for c in CLASSES if PARTS[c][0]):
            for d in (c for c in CLASSES if not PARTS[c][0]):
                wins = taken(a, d, points, damage) / max(1e-9, taken(d, a, points, damage))
                if not 1.3 < wins:
                    bad.append(f'{a} in reach of {d} at {points}: {wins:.2f}')
                if a == 'BK' and taken(d, a, points, damage, shielded='d') > .02:
                    bad.append(f'{d} brings a shielded {a} down at {points}')
                if taken(d, a, points, damage) <= 0:
                    bad.append(f'{d} never brings a {a} without a shield down at {points}')
    for points in (POINTS, POINTS * .6):
        for a in CLASSES:
            if not .85 < average(points, damage, a) / AIM[a] < 1.2:
                bad.append(f'{a} at {points:.0f}: {average(points, damage, a):.2f}')
            for d in CLASSES:
                if duel(a, d, points, damage)[0] < 9:
                    bad.append(f'{a} brings {d} down in {duel(a, d, points, damage)[0]:.1f} s at {points:.0f}')
                if not .6 < duel(d, a, points, damage)[0] / duel(a, d, points, damage)[0] < 1.67:
                    bad.append(f'{a} against {d} at {points:.0f}: {duel(d, a, points, damage)[0] / duel(a, d, points, damage)[0]:.2f}')
    return bad


if __name__ == '__main__':
    if '--fit' in sys.argv:
        DAMAGE = fit()
        print('damage a point', DAMAGE)
    show(DAMAGE)
    if '--check' in sys.argv:
        problems = check(DAMAGE)
        print('\n' + ('\n'.join(problems) or 'even'))
        sys.exit(bool(problems))
