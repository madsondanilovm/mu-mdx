import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (file: string) => readFileSync(file, 'utf8');
const script = read('tools/balance/pvp.py');

// The simulation says nothing about the game when the two part.
it('the PvP simulation has the numbers the server runs', () => {
  const plugin = read('openmu/plugins/GameLogic/MdxPvp/MdxPvpBalancePlugIn.cs');
  const damage = [...plugin.matchAll(/^ {8}\([\d.]+f, [\d.]+f, 1f \/ \d+, ([\d.]+)f, \[/gm)].map(m => Number(m[1]));
  const table = /^DAMAGE = \{(.*)\}/m.exec(script)![1];
  expect(damage).toEqual(['SM', 'BK', 'ELF', 'MG', 'DL', 'SUM', 'RF'].map(name => Number(new RegExp(`'${name}': ([\\d.]+)`).exec(table)?.[1])));
  const [, points, health] = /^SHIELD, SHIELD_OF_HEALTH = ([\d.]+) \+ 1\.2, (\d+)/m.exec(script)!;
  expect(plugin).toContain(`Shield = ${points}f;`);
  expect(plugin).toContain(`ShieldOfHealth = ${health};`);
  const most = Number(/^MOST_A_SECOND = ([\d.]+)/m.exec(script)![1]);
  expect(Number(/MostASecond = ([\d.]+)f/.exec(read('openmu/plugins/GameLogic/MdxPvp/MdxPvpGuardPlugIn.cs'))?.[1])).toBe(most);
  expect(Number(/RecoverPercentage => ([\d.]+);/.exec(read('openmu/plugins/GameLogic/MdxPvp/MdxShieldPotions.cs'))?.[1]) / 100).toBe(Number(/^POTION = ([\d.]+)/m.exec(script)![1]));
  expect(Number(/Large = (\d+);/.exec(read('openmu/plugins/GameLogic/MdxPvp/MdxFightPotions.cs'))?.[1]) / 100).toBe(Number(/^HEAL = ([\d.]+)/m.exec(script)![1]));
  expect(read('openmu/sql/mdx_support.sql')).toContain(`"MaximumValue" = ${/^VITALITY_MULTIPLIER = (\d+)/m.exec(script)![1]} WHERE`);
});
