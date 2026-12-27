import { describe, expect, it } from 'vitest';
import { layOutLabels, type StackedLabel } from './dropStack';

const label = (x: number, y: number, order: number): StackedLabel => ({ x, y, width: 100, height: 20, order, lift: 0 });

describe('names over a pile of drops', () => {
  it('never lie on each other, and one alone stays where it is', () => {
    const pile = Array.from({ length: 7 }, (_, i) => label(200 + (i % 3) * 20, 300 + (i % 2) * 5, i));
    const alone = label(600, 300, 9);
    const all = [...pile, alone];
    layOutLabels(all);
    expect(alone.lift).toBe(0);
    for (const a of pile) {
      for (const b of pile) {
        if (a !== b) expect(Math.abs(a.y - a.lift - (b.y - b.lift))).toBeGreaterThanOrEqual(20);
      }
    }
  });
});
