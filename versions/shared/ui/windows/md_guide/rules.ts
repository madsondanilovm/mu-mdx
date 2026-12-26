/** The server's numbers the guide quotes. `rules.test.ts` reads them back from the server's own files. */
export const RESET = { level: 400, zen: 10_000_000, points: 500, most: 120_000 } as const;
export const MASTER = { monster: 95, max: 200, resets: 50 } as const;
export const BUFF_LEVEL = 220;
export const PK_CLEAR_ZEN = 100_000_000;
/** Resets the cost table shows. */
export const RESET_ROWS = [1, 10, 25, 50, 100, 150, 200, 240] as const;

/**
 * Where to level, easiest first: the hero's levels, the map (`/move` names), the level its first warp asks
 * (OpenMU's `Gates.cs`) and its ordinary monsters' levels (OpenMU's map files). `wings`: it opens only to a flying hero.
 */
export const LEVEL_ROUTE: readonly { from: number; to: number; map: string; enter: number; monsters: readonly [number, number]; wings?: true }[] = [
  { from: 1, to: 20, map: 'Lorencia · Noria · Elveland', enter: 10, monsters: [2, 48] },
  { from: 20, to: 40, map: 'Devias', enter: 20, monsters: [20, 52] },
  { from: 30, to: 60, map: 'Dungeon', enter: 30, monsters: [25, 55] },
  { from: 50, to: 80, map: 'Arena · Lost Tower', enter: 50, monsters: [43, 74] },
  { from: 70, to: 140, map: 'Atlans', enter: 70, monsters: [43, 74] },
  { from: 140, to: 160, map: 'Tarkan', enter: 140, monsters: [72, 93] },
  { from: 150, to: 200, map: 'Aida', enter: 150, monsters: [72, 120] },
  { from: 160, to: 230, map: 'Kanturu Ruins', enter: 160, monsters: [80, 129] },
  { from: 170, to: 250, map: 'Icarus', enter: 170, monsters: [75, 108], wings: true },
  { from: 170, to: 280, map: 'Karutan', enter: 170, monsters: [99, 120] },
  { from: 230, to: 300, map: 'Kanturu Relics', enter: 230, monsters: [80, 119] },
  { from: 280, to: 400, map: 'Raklion', enter: 280, monsters: [102, 148] },
  { from: 400, to: 400, map: 'Swamp of Calmness', enter: 400, monsters: [95, 137] },
];
