import { describe, expect, it } from 'vitest';
import { MDX_HUNT_SPOTS } from './mdxHuntSpots';

describe('MDX hunting spots', () => {
  it('has distinct valid tile positions and two groups in Lorencia', () => {
    const positions = MDX_HUNT_SPOTS.map(s => `${s.map}:${s.x}:${s.y}`);
    expect(new Set(positions).size).toBe(positions.length);
    expect(MDX_HUNT_SPOTS.filter(s => s.map === 0)).toHaveLength(2);
    for (const spot of MDX_HUNT_SPOTS) {
      expect(spot.x).toBeGreaterThan(0);
      expect(spot.y).toBeGreaterThan(0);
      expect(spot.x).toBeLessThan(255);
      expect(spot.y).toBeLessThan(255);
    }
  });
});
