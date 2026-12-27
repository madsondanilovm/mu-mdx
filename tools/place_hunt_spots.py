"""Places the hunting groups of every map: python3 tools/place_hunt_spots.py <OpenMU>/src > versions/shared/maps/mdxHuntSpots.ts

Reads OpenMU's terrains and the monsters it puts on each map. A group stands where its whole 5 x 5 is free and one can walk
to it, away from towns, arrivals and townsfolk, and is of the monsters OpenMU has there. `generateMdxHuntSpots.ts` makes the server's half.
"""
import collections, glob, re, sys

KALIMA = (24, 25, 26, 27, 28, 29, 36)
ROOT = sys.argv[1] + '/Persistence/Initialization/'
# Tiles between two groups: closer on the maps of corridors, where one map holds many floors.
MAPS = {0: 24, 1: 18, 2: 24, 3: 24, 4: 17, 6: 13, 7: 20, 8: 22, 10: 18, **{m: 16 for m in KALIMA}, 31: 17, 33: 19,
        34: 21, 37: 19, 38: 15, 41: 16, 42: 16, 51: 21, 56: 19, 57: 18, 63: 19, 80: 20, 81: 20}
FIRST = {0: [(0, 190, 54), (7, 34, 45)], 1: [(5, 65, 127)], 2: [(20, 125, 185)], 3: [(26, 190, 64)], 4: [(34, 83, 220)], 7: [(45, 19, 125)],
         8: [(57, 21, 92)], 10: [(69, 12, 27)], 31: [(290, 50, 60)], 33: [(304, 88, 73)], 51: [(418, 68, 175)], 56: [(441, 173, 215)],
         57: [(454, 141, 113)], 63: [(480, 27, 98)], 80: [(569, 62, 123)], 81: [(571, 53, 165)]}
ARENA = open('versions/shared/maps/stadium/arena.ts').read()


def read(path):
    return re.sub(r'//.*', '', open(path, encoding='utf-8-sig').read())


sources = {path: read(path) for path in glob.glob(ROOT + '**/*.cs', recursive=True)}

# Monsters which come back soon: bosses and guards are not for groups.
levels = {}
for text in sources.values():
    for block in re.split(r'(?=CreateNew<MonsterDefinition>\(\))', text)[1:]:
        number, delay = re.search(r'\.Number = (\d+);', block), re.search(r'RespawnDelay = new TimeSpan\((\d+) \*', block)
        level = re.search(r'\{ Stats\.Level, (\d+)', block)
        kind = re.search(r'ObjectKind = NpcObjectKind\.(\w+)', block[:3000])
        if number and delay and level and int(delay[1]) <= 20 and (not kind or kind[1] == 'Monster'):
            levels.setdefault(int(number[1]), int(level[1]))


def spawns_of(name, folder):
    """The class and the ones it comes from: (npc, x1, x2, y1, y2), and whether each is of the monsters' half."""
    path = f'{ROOT}{folder}/Maps/{name}.cs'
    text = sources.get(path)
    if text is None:
        return [], None
    base = re.search(r'class \w+ : (?:(Version\w+)\.Maps\.)?(\w+)', text)
    found, number = ([], None) if not base or base[2] in ('BaseMapInitializer',) else spawns_of(base[2], base[1] or folder)
    own = re.search(r'\bNumber = (\d+)|MapNumber => (\d+)', text)
    number = int(own[1] or own[2]) if own else number
    if 'override IEnumerable<MonsterSpawnArea> CreateMonsterSpawns' in text and 'base.CreateMonsterSpawns' not in text:
        found = [s for s in found if not s[5]]
    monsters_at = text.find('CreateMonsterSpawns()')
    for call in re.finditer(r'CreateMonsterSpawn\(\d+, this\.NpcDictionary\[(\d+)\], ([^;]*)\);', text):
        numbers = re.match(r'[\d, ]+', call[2])
        values = [int(v) for v in re.findall(r'\d+', numbers[0])] if numbers else []
        if len(values) < 2 or re.search(r'SpawnTrigger\.(?!Automatic\b)', call[2]):
            continue
        x1, x2, y1, y2 = values[:4] if len(values) >= 4 else (values[0], values[0], values[1], values[1])
        found.append((int(call[1]), min(x1, x2), max(x1, x2), min(y1, y2), max(y1, y2), monsters_at != -1 and call.start() > monsters_at))
    return found, number


maps = {}
for path in sources:
    m = re.search(r'Initialization/(Version\w+)/Maps/(\w+)\.cs$', path)
    if m and m[1] in ('VersionSeasonSix', 'Version095d', 'Version075'):
        found, number = spawns_of(m[2], m[1])
        rank = ('VersionSeasonSix', 'Version095d', 'Version075').index(m[1])
        if number in MAPS and (number not in maps or rank < maps[number][0]):
            maps[number] = (rank, found, m[2])

# Where one arrives.
arrivals = [tuple(int(v) for v in g) for g in re.findall(r'CreateExitGate\(\s*maps\[(\d+)\], (\d+), (\d+), (\d+), (\d+)', sources[f'{ROOT}VersionSeasonSix/Gates.cs'])]
assert arrivals

rows = []
for number, apart in MAPS.items():
    _, found, name = maps.get(number, (0, [], 'Arena'))
    raw = open(f'{ROOT}Resources/Terrain{25 if number in KALIMA else number + 1}.att', 'rb').read()[3:]
    free = [v == 0 for v in raw]
    walk = [v in (0, 1) for v in raw]
    safe = [v & 1 for v in raw]
    first = list(FIRST.get(number, []))
    if number == 6:
        for x, y, w, h in ((int(v) for v in d) for d in re.findall(r'\[(\d+), (\d+), (\d+), (\d+)\]', ARENA)):
            for i in range(w * h):
                free[(y + i // w) * 256 + x + i % w] = walk[(y + i // w) * 256 + x + i % w] = True
        for y in range(110, 118):
            for x in range(90, 100):
                free[y * 256 + x], safe[y * 256 + x], walk[y * 256 + x] = False, 1, True
        first = [tuple(int(v) for v in s) for s in re.findall(r'monster: (\d+), level: \d+, x: (\d+), y: (\d+)', ARENA)]
        found = [(m, x - 9, x + 9, y - 9, y + 9, True) for m, x, y in first]
    monsters = [s for s in found if s[0] in levels]
    towns = [s[1:5] for s in found if s[0] not in levels and s[1] == s[2]] + [(min(a, c), max(a, c), min(b, d), max(b, d)) for m, a, b, c, d in arrivals if m == number]
    # Where OpenMU's own monsters stand, one can go.
    todo = [y * 256 + x for _, x1, x2, y1, y2, _ in monsters for x in range(x1, x2 + 1) for y in range(y1, y2 + 1) if walk[y * 256 + x]]
    if number == 6:
        todo = [113 * 256 + 93]
    elif any(s[1] != s[2] for s in monsters):
        # An area also covers yards nobody enters: only the biggest ground counts.
        best, left = [], set(todo)
        while left:
            seen, queue = set(), [left.pop()]
            seen.update(queue)
            for t in queue:
                for d in (-257, -256, -255, -1, 1, 255, 256, 257):
                    if 0 <= t + d < 65536 and walk[t + d] and t + d not in seen:
                        seen.add(t + d); queue.append(t + d)
            left -= seen
            best = max(best, queue, key=len)
        todo = best
    reach = set(todo)
    for t in todo:
        for d in (-257, -256, -255, -1, 1, 255, 256, 257):
            if 0 <= t + d < 65536 and walk[t + d] and t + d not in reach:
                reach.add(t + d); todo.append(t + d)
    good = []
    for y in range(6, 250):
        for x in range(6, 250):
            if all(free[(y + j) * 256 + x + i] and (y + j) * 256 + x + i in reach for i in range(-2, 3) for j in range(-2, 3)) \
                    and not any(safe[(y + j) * 256 + x + i] for i in range(-6, 7, 3) for j in range(-6, 7, 3) if 0 <= (y + j) * 256 + x + i < 65536) \
                    and all(max(a - x, x - b, c - y, y - d) > 7 for a, b, c, d in towns):
                good.append((x, y))
    spots, used = list(first), collections.Counter(m for m, _, _ in first)
    dist = {p: min((max(abs(p[0] - x), abs(p[1] - y)) for _, x, y in spots), default=999) for p in good}
    while dist:
        # The nearest free place past the distance, so the groups fill the map without holes.
        near = [p for p, v in dist.items() if v >= apart]
        if not near:
            break
        px, py = min(near, key=lambda p: (dist[p], p[1], p[0]))
        inside = [s for s in monsters if s[1] != s[2] and s[1] <= px <= s[2] and s[3] <= py <= s[4]]
        if inside:
            pick = min({s[0] for s in inside}, key=lambda m: (used[m], m))
        else:
            pick = min(monsters, key=lambda s: max(s[1] - px, px - s[2], s[3] - py, py - s[4], 0))[0]
        spots.append((pick, px, py)); used[pick] += 1
        for p in dist:
            dist[p] = min(dist[p], max(abs(p[0] - px), abs(p[1] - py)))
    assert {s[0] for s in monsters if s[1] != s[2]} <= {m for m, _, _ in spots}, name
    new = spots[len(first):] if number == 6 else spots
    rows += [(number, m, x, y) for m, x, y in new]
    print(number, name, 'grupos', len(spots), 'monstros', len(monsters), 'niveis', sorted({levels.get(m, 0) for m, _, _ in spots}), file=sys.stderr)

print('/** Hunting groups of every map, placed by `tools/place_hunt_spots.py`; the Arena\'s first ones are in `stadium/arena.ts`. */')
print('export const MDX_HUNT_SPOTS: readonly { map: number; monster: number; x: number; y: number }[] = [')
for number in MAPS:
    line = ', '.join(f'[{m}, {x}, {y}]' for n, m, x, y in rows if n == number)
    print(f'  ...([{line}] as const).map(([monster, x, y]) => ({{ map: {number}, monster, x, y }})),')
print('];')
