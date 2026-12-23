import { describe, expect, it } from 'vitest';
import { liftDarkLight } from './unpackTerrainLight';

describe('liftDarkLight', () => {
  it('raises a black tile to the floor, a half-lit one by half of it and a lit one by nothing', () => {
    const out = liftDarkLight(new Float32Array([0, 0, 0, 0.5, 0.25, 0, 1, 0.5, 0]));
    expect(out[0]).toBeCloseTo(0.3);
    expect(out[3]).toBeCloseTo(0.65);
    expect(out[4] / out[3]).toBeCloseTo(0.5);
    expect([...out.slice(6)]).toEqual([1, 0.5, 0]);
  });
});
