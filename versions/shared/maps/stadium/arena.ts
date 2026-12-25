/**
 * MU MDx's Arena: the fenced fields are open and hold hunting groups, and the way in is a safe place.
 * `openmu/sql/mdx_arena.sql` does the same on the server; `arena.test.ts` compares the two.
 */

/** Where a field's fence stops between two lamps, though its tiles were closed: `x, y, width, height`. */
export const ARENA_DOORS: readonly (readonly [number, number, number, number])[] = [
  [16, 38, 3, 3], [16, 56, 3, 3], [16, 74, 3, 3], [15, 86, 3, 2],
  [35, 38, 3, 3], [35, 56, 3, 3], [35, 74, 3, 3], [29, 85, 3, 3],
  [52, 38, 3, 3], [52, 56, 3, 3], [51, 81, 4, 3],
];

/** Where one arrives, and wakes up after dying. */
export const ARENA_START = { x: 90, y: 110, width: 10, height: 8 } as const;

/** Seven monsters each, the easy ones by the way in. */
export const ARENA_SPOTS: readonly { monster: number; level: number; x: number; y: number }[] = [
  { monster: 39, level: 50, x: 47, y: 95 }, { monster: 41, level: 57, x: 30, y: 92 }, { monster: 35, level: 64, x: 11, y: 92 },
  { monster: 308, level: 72, x: 47, y: 79 }, { monster: 60, level: 76, x: 30, y: 74 }, { monster: 351, level: 80, x: 11, y: 74 },
  { monster: 57, level: 80, x: 66, y: 75 }, { monster: 305, level: 84, x: 47, y: 57 }, { monster: 480, level: 90, x: 30, y: 57 },
  { monster: 482, level: 93, x: 20, y: 48 }, { monster: 441, level: 95, x: 11, y: 57 }, { monster: 484, level: 100, x: 47, y: 39 },
  { monster: 486, level: 107, x: 30, y: 39 }, { monster: 487, level: 109, x: 88, y: 66 }, { monster: 489, level: 111, x: 88, y: 30 },
  { monster: 490, level: 113, x: 11, y: 39 },
];
