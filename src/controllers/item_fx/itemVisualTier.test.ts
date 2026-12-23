import { describe, expect, it, vi } from 'vitest';

vi.mock('../../version', () => ({ gameVersion: { features: { ancientItems: true, socketItems: true } } }));
vi.mock('@/controllers/settings', () => ({ GameOptions: { itemEffects: 3, effectLevel: 4 } }));

import { itemEmissiveAt, itemHaloAt, itemVisualTier } from './itemVisualTier';

describe('excellent item lighting', () => {
  it('adds a silver sheen progressively while retaining the set tint', () => {
    const tier = itemVisualTier({ group: 8, num: 21, lvl: 15, isExcellent: true } as never);
    const surface = itemEmissiveAt(tier, 1, { r: 0, g: 0, b: 0 });
    const halo = itemHaloAt(tier, 1, { r: 0, g: 0, b: 0 });
    expect(surface.r).toBeGreaterThanOrEqual(surface.g);
    expect(surface.g).toBeGreaterThanOrEqual(surface.b);
    expect(surface.b / surface.r).toBeGreaterThan(0.9);
    expect(halo.r).toBeGreaterThan(halo.b);
  });

  it('increases sheen from +9 through +15', () => {
    const levels = [9, 11, 13, 15].map(lvl =>
      itemVisualTier({ group: 8, num: 21, lvl } as never).intensity);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
    expect(new Set(levels).size).toBe(4);
  });
});
