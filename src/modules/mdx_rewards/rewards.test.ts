import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { HOUR_COINS } from './rewards';

it('tells the coins the server gives', () => {
  const plugin = readFileSync('openmu/plugins/GameLogic/Rewards/OnlineRewardPlugIn.cs', 'utf8');
  expect(Number(/HourCoins = (\d+);/.exec(plugin)?.[1])).toBe(HOUR_COINS);
});
