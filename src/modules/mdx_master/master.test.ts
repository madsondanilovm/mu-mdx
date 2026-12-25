import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MASTER_RESET, costOf, master, receive } from './master';

describe('Master Reset', () => {
  it('takes the balance and the rewards in', () => {
    receive({ op: 'list', rows: [[12, 36, 2, 15, 1, 1, 10], [0, 1, 127, 15, 0, 1, 1], [13, 8, 127, 4, 0, 0, 2], 'broken'] });
    receive({ op: 'state', done: 4, available: 3, resets: 50, need: 50, level: 400, zen: 1_000_000_000, missing: '', result: 'ok' });
    expect(master).toMatchObject({ ready: true, done: 4, available: 3, missing: '', result: 'ok', busy: false });
    expect(master.rewards.map(r => r.id)).toEqual(['12-36', '0-1', '13-8']);
    expect(master.rewards[2]).toMatchObject({ level: 4, luck: false });
  });

  it('asks the piece\'s price per option, and a third wing\'s whatever it carries', () => {
    const [wing, sword, ring] = master.rewards;
    expect(costOf(ring, 3)).toBe(6);
    expect([1, 2, 3].map(n => costOf(sword, n))).toEqual([1, 2, 3]);
    expect([1, 3].map(n => costOf(wing, n))).toEqual([10, 10]);
  });

  it('quotes the rules of the server plugin', () => {
    const plugin = readFileSync('openmu/plugins/GameLogic/MdxMaster/MasterResetPlugIn.cs', 'utf8');
    const wings = Number(/ThirdWingMasters = (\d+);/.exec(readFileSync('openmu/plugins/GameLogic/MdxShop/ShopCatalogue.cs', 'utf8'))?.[1]);
    const rule = (name: string) => Number(new RegExp(`const int ${name} = ([\\d_]+);`).exec(plugin)?.[1].replaceAll('_', ''));
    const power = Number(/const int Most = (\d+);/.exec(readFileSync('openmu/plugins/GameLogic/MdxMaster/MasterPowerPlugIn.cs', 'utf8'))?.[1]);
    expect({ zen: rule('Zen'), options: rule('MaxOptions'), wings, power }).toEqual(MASTER_RESET);
  });
});
