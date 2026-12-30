/** One line of the Devil Square's rank table. */
export type DevilSquareRank = {
  name: string;
  score: number;
  exp: number;
  zen: number;
};

/** OpenMU counts the places from the fewest kills up; the table goes from the most down. `myRank` is 0 when unplaced. */
export function rankByScore(rows: readonly DevilSquareRank[], hero: string): { myRank: number; rows: DevilSquareRank[] } {
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  return { myRank: sorted.findIndex(r => r.name === hero) + 1, rows: sorted };
}
