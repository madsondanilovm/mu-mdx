import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const said = vi.hoisted(() => [] as string[]);
vi.mock('../chat', () => ({ addNotification: (text: string) => said.push(text) }));
vi.mock('@/i18n', () => ({ t: (key: string, params: object = {}) => `${key} ${Object.values(params).join(' ')}`.trim() }));
const { arena, receive, tierOf, TIERS } = await import('./arena');

describe('the Arena city', () => {
  it('takes the ranking in and drops a row that is none', () => {
    receive({ op: 'rank', fighting: 4, champion: 'Kangal', me: [2, 1130, 5, 3, 1, 4], top: [['Tico', 3, 1210, 9, 2, 6], ['bad']] });
    expect(arena).toMatchObject({ ready: true, fighting: 4, champion: 'Kangal', place: 2, points: 1130, best: 4 });
    expect(arena.top).toEqual([{ name: 'Tico', charClass: 3, points: 1210, wins: 9, losses: 2, best: 6 }]);
  });

  it('tells a win, its streak and a new king', () => {
    said.length = 0;
    receive({ op: 'win', winner: 'Tico', loser: 'Kangal', gain: 18, streak: 3 });
    receive({ op: 'king', name: 'Tico' });
    expect(said).toEqual(['arena.win Tico Kangal 18', 'arena.spree Tico 3', 'arena.king Tico']);
  });

  it('starts one in the league the server starts him in', () => {
    const start = Number(/Start = (\d+);/.exec(readFileSync('openmu/plugins/GameLogic/MdxArena/ArenaScore.cs', 'utf8'))?.[1]);
    expect(tierOf(start).name).toBe('Bless');
    expect(tierOf(0)).toBe(TIERS[0]);
    expect(tierOf(9999).name).toBe('Harmony');
  });
});
