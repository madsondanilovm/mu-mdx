import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CLASS_BUFFS } from './recipes';

it('counts down the class buffs the server makes last thirty minutes', () => {
  const sql = readFileSync('openmu/sql/mdx_pvp.sql', 'utf8');
  expect(/e\."Number" IN \(([\d, ]+)\)/.exec(sql)![1].split(', ').map(Number)).toEqual([...CLASS_BUFFS]);
  expect(sql).toContain('SET "Value" = 1800');
});
