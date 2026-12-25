"""Who beats whom between players: the numbers of openmu/plugins/GameLogic/MdxPvp/MdxPvpBalancePlugIn.cs.

`python3 tools/balance/pvp.py` prints, for several amounts of stat points, the seconds the row's class needs to bring the
column's down (no potions, both standing in reach) and the row's advantage (over 1 it wins). `--fit` works the damage out anew.
The damage formulas are OpenMU 0.9.10's; the builds are one usual spread per class, all with the same gear.
"""
import math
import sys

LEVEL, WEAPON, SHIELD = 600, 200, 7.8 + 1.2
ATTACK_RATE, DEFENSE_RATE, DEFENSE = 4.5, 0.5, 1 / 3
SOUL_BARRIER, SWELL_LIFE, VITALITY_MULTIPLIER = 0.5, 1, 6  # the ends in openmu/sql/mdx_pvp.sql
POINTS = 25000
# Agility points a point of the speed its blows go by, and `haste` of src/controllers/anim/playSpeed.ts: what speed past 200 adds.
SPEED = {'BK': 15, 'SM': 10, 'ELF': 50, 'MG': 15, 'DL': 10, 'SUM': 20, 'RF': 9}


def haste(agility, by):
    return 1 + .3 * max(0, math.log2(max(1, agility / by) / 200))


# name: points (str, agi, vit, ene, cmd), damage by stats (low, high), double wield, skill multiplier, staff, hits a cast, seconds a cast
# (the client's clip at the speed cap), OpenMU's defense by agility, health a vitality point, the skill's own damage
CLASSES = {
    'BK': ((.42, .25, .25, .08, 0), lambda s: (s[0] / 6, s[0] / 4), 1.1, lambda s: 2 + s[3] / 1000, 1, 1, .50, 1 / 3, 3, 60),
    'SM': ((.02, .23, .20, .55, 0), lambda s: (s[3] / 9, s[3] / 4), 1, lambda s: 1, 1.6, 1.5, .35, 1 / 4, 2, 45),
    'ELF': ((.10, .65, .20, .05, 0), lambda s: (s[1] / 7 + s[0] / 14, s[1] / 4 + s[0] / 8), 1, lambda s: 1, 1, 2.5, .25, 1 / 10, 2, 0),
    'MG': ((.50, .25, .17, .08, 0), lambda s: (s[0] / 6 + s[3] / 12, s[0] / 4 + s[3] / 8), 1.1, lambda s: 2, 1, 1, .27, 1 / 5, 2, 80),
    'DL': ((.40, .18, .14, .13, .15), lambda s: (s[0] / 7 + s[3] / 14, s[0] / 5 + s[3] / 10), 1, lambda s: 2 + s[3] / 2000, 1, 1, .27, 1 / 7, 2, 130),
    'SUM': ((.02, .23, .20, .55, 0), lambda s: (s[3] / 9, s[3] / 4), 1, lambda s: 1, 1.4, 1, .37, 1 / 3, 2, 70),
    'RF': ((.35, .18, .35, .12, 0), lambda s: (s[0] / 7 + s[2] / 15, s[0] / 5 + s[2] / 12), 1, lambda s: min(VITALITY_MULTIPLIER, .5 + s[2] / 1000), 1, 4, .60, 1 / 8, 2, 0),
}
# What the plugin adds to a blow for each stat point, and how a class should fare on average (the elf is a support: her buffs are her strength).
DAMAGE = {'BK': .98, 'SM': .27, 'ELF': .02, 'MG': .43, 'DL': .55, 'SUM': .78, 'RF': .22}
AIM = {'BK': 1.1, 'SM': 1, 'ELF': .85, 'MG': 1, 'DL': 1, 'SUM': 1, 'RF': 1.05}


def seconds(points, damage):
    table = {}
    for a, (split, base, double, multiplier, staff, hits, cast, _, _, skill) in CLASSES.items():
        s = [points * part for part in split]
        for d, (split2, _, _, _, _, _, _, defense, health, _) in CLASSES.items():
            t = [points * part for part in split2]
            swell = min(SWELL_LIFE, .12 + t[2] / 10000 + t[3] / 2000) if d == 'BK' else 0
            barrier = min(SOUL_BARRIER, .1 + t[1] / 5000 + t[3] / 20000) if d == 'SM' else 0
            armour = (t[1] * DEFENSE + 800) / 2
            chance = max(.03, 1 - (DEFENSE_RATE * t[1] + 2 * LEVEL) / (ATTACK_RATE * s[1] + 3 * LEVEL))
            low, high = base(s)
            low, high = (low + WEAPON + skill) * staff, (high + WEAPON + skill * 1.5) * staff
            blow = .6 * max((low + high) / 2 * double - armour, LEVEL / 10) + .4 * max(high * 1.2 * double - armour, LEVEL / 10)
            blow = blow * .9 * multiplier(s) * (1 - barrier) + damage[a] * points
            shield = (SHIELD * points + (t[1] * defense + 800) / 2 + LEVEL ** 2 / 30) / .9
            life = shield + max(0, t[2] * health * (1 + swell) - shield * .1)
            table[a, d] = life / (blow * hits * chance / cast * haste(s[1], SPEED[a]))
    return table


def average(table, a):
    return math.exp(sum(math.log(table[d, a] / table[a, d]) for d in CLASSES) / len(CLASSES))


def fit():
    damage = {a: .3 for a in CLASSES}
    middle = math.exp(sum(map(math.log, AIM.values())) / len(AIM))
    for _ in range(5000):
        tables = [seconds(points, damage) for points in (POINTS, POINTS * .6, POINTS * .3)]
        for a in CLASSES:
            damage[a] = max(.02, damage[a] + .001 * sum(math.log(AIM[a] / middle / average(table, a)) for table in tables))
    return {a: round(value, 2) for a, value in damage.items()}


if __name__ == '__main__':
    if '--fit' in sys.argv:
        DAMAGE = fit()
        print('damage a point', DAMAGE)
    for points in (POINTS, POINTS * .6, POINTS * .3, POINTS * .12):
        result = seconds(points, DAMAGE)
        print(f'\n{points:.0f} points\n' + ' ' * 5 + ''.join(f'{d:>6}' for d in CLASSES) + '   |' + ''.join(f'{d:>6}' for d in CLASSES))
        for a in CLASSES:
            print(f'{a:>5}' + ''.join(f'{result[a, d]:6.1f}' for d in CLASSES) + '   |' + ''.join(f'{result[d, a] / result[a, d]:6.2f}' for d in CLASSES) + f'   {average(result, a):.2f}')
