import { expect, it } from 'vitest';
import { GONE_AFTER, goneWatch, hasNetwork } from './sharedNetwork';

it('counts only a network that reaches outside the container', () => {
  expect(hasNetwork({ lo: [{ internal: true }], eth0: [{ internal: false }] })).toBe(true);
  expect(hasNetwork({ lo: [{ internal: true }] })).toBe(false);
  expect(hasNetwork({})).toBe(false);
});

it('leaves only after the network stayed away, and starts over when it comes back', () => {
  const gone = goneWatch();
  const looks = [...Array(GONE_AFTER - 1).fill(false), true, ...Array(GONE_AFTER).fill(false)];
  expect(looks.map(gone)).toEqual([...Array(looks.length - 1).fill(false), true]);
});
