import { describe, expect, it } from 'vitest';
import { rankByScore } from './devilSquareRanks';

const row = (name: string, score: number) => ({ name, score, exp: 0, zen: 0 });

describe('the rank table of the Devil Square', () => {
  it('starts with the most kills, whatever order the server sent', () => {
    const { rows, myRank } = rankByScore([row('Idle', 0), row('Second', 30), row('Best', 72)], 'Best');
    expect(rows.map(r => r.name)).toEqual(['Best', 'Second', 'Idle']);
    expect(myRank).toBe(1);
  });

  it('gives no place to a hero who is not in it', () => {
    expect(rankByScore([row('Best', 72)], 'Kangal').myRank).toBe(0);
  });
});
