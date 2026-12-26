import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LEVEL_ROUTE, MASTER, PK_CLEAR_ZEN, RESET, RESET_ROWS } from './rules';

const number = (file: string, name: string) => Number(new RegExp(`const int ${name} = (\\d+);`).exec(readFileSync(`openmu/plugins/GameLogic/${file}`, 'utf8'))?.[1]);
const sql = (file: string) => readFileSync(`openmu/sql/${file}`, 'utf8');

// A guide that quotes old numbers is worse than none.
describe('the numbers of the guide', () => {
  it('are the reset rules the server gets', () => {
    const rule = (name: string) => Number(new RegExp(`'"${name}": (\\d+)'`).exec(sql('mdx_reset.sql'))?.[1]);
    expect({ level: rule('RequiredLevel'), zen: rule('RequiredMoney'), points: rule('PointsPerReset'), most: number('MdxStatLimitPlugIn.cs', 'MostInAll') }).toEqual(RESET);
    expect(RESET_ROWS.at(-1)! * RESET.points).toBe(RESET.most);
    expect(sql('mdx_reset.sql')).toContain('"ResetLimit": null');
    expect(number('MdxMaster/MasterResetPlugIn.cs', 'Resets')).toBe(MASTER.resets);
  });

  it('are the price of /pkclear', () => {
    expect(Number(/"ZenCostPerKill":(\d+)/.exec(sql('mdx_pk_rules.sql'))?.[1])).toBe(PK_CLEAR_ZEN);
  });

  it('send nobody to a map before it opens', () => {
    for (const row of LEVEL_ROUTE.slice(1)) expect(row.from, row.map).toBeGreaterThanOrEqual(row.enter);
  });
});
