import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (file: string) => readFileSync(file, 'utf8');
const script = read('tools/balance/pvp.py');

// The simulation says nothing about the game when the two part.
it('the PvP simulation has the numbers the server runs', () => {
  const plugin = read('openmu/plugins/GameLogic/MdxPvp/MdxPvpBalancePlugIn.cs');
  const rows = [...plugin.matchAll(/^ {8}\([\d.]+f, [\d.]+f, 1f \/ \d+, ([\d.]+)f, ([\d.]+)f, \[/gm)];
  ['DAMAGE', 'EXTRA'].forEach((name, at) => {
    const table = new RegExp(`^${name} = \\{(.*)\\}`, 'm').exec(script)![1];
    expect(rows.map(row => Number(row[at + 1]))).toEqual(['SM', 'BK', 'ELF', 'MG', 'DL', 'SUM', 'RF'].map(of => Number(new RegExp(`'${of}': ([\\d.]+)`).exec(table)?.[1])));
  });
  expect(plugin).toContain(`Lifetime = ${/^LIFETIME = (\d+)/m.exec(script)![1]};`);
  const [, points, health] = /^SHIELD, SHIELD_OF_HEALTH = ([\d.]+) \+ 1\.2, (\d+)/m.exec(script)!;
  expect(plugin).toContain(`Shield = ${points}f;`);
  expect(plugin).toContain(`ShieldOfHealth = ${health};`);
  const guard = read('openmu/plugins/GameLogic/MdxPvp/MdxPvpGuardPlugIn.cs');
  const [, free, most] = /^FREE_A_SECOND, MOST_A_SECOND = ([\d.]+), ([\d.]+)/m.exec(script)!;
  expect(guard).toContain(`FreeASecond = 0${free}f;`);
  expect(guard).toContain(`MostASecond = 0${most}f;`);
  const parts = [...guard.matchAll(/^ {8}\(([\d.]+)f, ([\d.]+)f, ([\d.]+)f\),$/gm)].map(row => row.slice(1).map(Number));
  const ours = /^PARTS = \{(.*)\}/m.exec(script)![1];
  expect(parts).toEqual(['SM', 'BK', 'ELF', 'MG', 'DL', 'SUM', 'RF'].map(of => new RegExp(`'${of}': \\(([^)]*)\\)`).exec(ours)![1].split(', ').map(Number)));
  const shield = /^SHIELD_FROM_AFAR, .* = ([\d.]+), ([\d.]+), ([\d.]+)/m.exec(script)!;
  ['ShieldFromAfar', 'ShieldFromFighter', 'ShieldStrikes'].forEach((name, at) => expect(guard).toContain(`${name} = 0${shield[at + 1]}f;`));
  expect(Number(/RecoverPercentage => ([\d.]+);/.exec(read('openmu/plugins/GameLogic/MdxPvp/MdxShieldPotions.cs'))?.[1]) / 100).toBe(Number(/^POTION = ([\d.]+)/m.exec(script)![1]));
  expect(Number(/Large = (\d+);/.exec(read('openmu/plugins/GameLogic/MdxPvp/MdxFightPotions.cs'))?.[1]) / 100).toBe(Number(/^HEAL = ([\d.]+)/m.exec(script)![1]));
  expect(read('openmu/sql/mdx_support.sql')).toContain(`"MaximumValue" = ${/^VITALITY_MULTIPLIER = (\d+)/m.exec(script)![1]} WHERE`);
});

it('no class strays, full of points or not', () => {
  expect(spawnSync('python3', ['tools/balance/pvp.py', '--check'], { encoding: 'utf8' }).stdout.trim().split('\n').at(-1)).toBe('even');
});
