import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

import { StatType } from './characterStats';
import { Hero } from './state';
import { limitStats, MOST_POINTS, roomFor } from './statLimit';

afterEach(() => Object.assign(Hero, { agi: 20, points: 0, isGameMaster: false }));

it('ends a player\'s stat at 32000 and gives the rest back, a game master\'s nowhere', () => {
  Object.assign(Hero, { agi: 32010, points: 5 });
  limitStats();
  expect([Hero.agi, Hero.points, roomFor(StatType.Agility)]).toEqual([32000, 15, 0]);
  Object.assign(Hero, { agi: 65535, isGameMaster: true });
  limitStats();
  expect([Hero.agi, roomFor(StatType.Agility)]).toEqual([65535, Infinity]);
});

it('is the server\'s number', () => {
  expect(readFileSync('openmu/plugins/GameLogic/MdxStatLimitPlugIn.cs', 'utf8')).toContain(`Most = ${MOST_POINTS};`);
});
