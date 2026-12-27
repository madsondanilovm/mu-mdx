import { describe, expect, it } from 'vitest';
import { placeOverlays } from './layout';

const label = (id: number, priority = 0) => ({
  id, priority, x: 150, y: 100, width: 90, height: 20,
});

describe('world overlay placement', () => {
  it('separates labels at the same position and reserves space for damage first', () => {
    const result = placeOverlays([label(1), label(2, 3), label(3)], 400, 300);
    expect(result.get(2)).toEqual({ x: 105, y: 90 });
    const boxes = [...result.values()].filter(box => box !== null);
    expect(boxes).toHaveLength(3);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!, b = boxes[j]!;
      expect(Math.abs(a.x - b.x) >= 90 || Math.abs(a.y - b.y) >= 20).toBe(true);
    }
  });

  it('keeps labels inside the viewport and is independent of input order', () => {
    const a = { ...label(1), x: 1, y: 1 };
    const b = { ...label(2), x: 1, y: 1 };
    const first = placeOverlays([a, b], 400, 300);
    expect(first).toEqual(placeOverlays([b, a], 400, 300));
    for (const box of first.values()) {
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.x + 90).toBeLessThanOrEqual(400);
      expect(box!.y + 20).toBeLessThanOrEqual(300);
    }
  });
});
