export type OverlayBox = {
  id: number;
  priority: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

type Position = { x: number; y: number };

/** Place screen-space labels around their anchors, keeping higher priorities clear. */
export function placeOverlays(
  boxes: readonly OverlayBox[],
  viewWidth: number,
  viewHeight: number
): Map<number, Position | null> {
  const result = new Map<number, Position | null>();
  type Rect = Position & { width: number; height: number };
  const cells = new Map<number, Rect[]>();
  const gap = 4;
  const cellWidth = 96;
  const cellHeight = 32;
  const columns = Math.ceil(viewWidth / cellWidth) + 1;
  const cellKeys = (x: number, y: number, width: number, height: number, visit: (key: number) => boolean) => {
    for (let row = Math.floor(Math.max(0, y) / cellHeight); row <= Math.floor((y + height) / cellHeight); row++) {
      for (let col = Math.floor(Math.max(0, x) / cellWidth); col <= Math.floor((x + width) / cellWidth); col++) {
        if (visit(row * columns + col)) return true;
      }
    }
    return false;
  };
  const overlaps = (rect: Rect) => cellKeys(
    rect.x - gap, rect.y - gap, rect.width + 2 * gap, rect.height + 2 * gap,
    key => (cells.get(key) ?? []).some(p =>
      rect.x < p.x + p.width + gap && rect.x + rect.width + gap > p.x &&
      rect.y < p.y + p.height + gap && rect.y + rect.height + gap > p.y
    )
  );
  const reserve = (rect: Rect) => cellKeys(rect.x, rect.y, rect.width, rect.height, key => {
    const cell = cells.get(key);
    if (cell) cell.push(rect);
    else cells.set(key, [rect]);
    return false;
  });
  const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));
  const sorted = [...boxes].sort((a, b) => b.priority - a.priority || a.id - b.id);

  for (const box of sorted) {
    if (box.width <= 0 || box.height <= 0 || box.width > viewWidth || box.height > viewHeight) {
      result.set(box.id, null);
      continue;
    }
    const baseX = clamp(box.x - box.width / 2, viewWidth - box.width);
    const baseY = clamp(box.y - box.height / 2, viewHeight - box.height);
    let position: Position | null = null;
    // Prefer the same column. Nearby columns provide room in very dense piles.
    search: for (const column of [0, -1, 1]) {
      const x = clamp(baseX + column * (box.width + gap), viewWidth - box.width);
      for (let row = 0; row <= 20; row++) {
        const y = clamp(baseY + row * (box.height + gap), viewHeight - box.height);
        for (const candidateY of row === 0
          ? [y]
          : [clamp(baseY - row * (box.height + gap), viewHeight - box.height), y]) {
          const candidate = { x: Math.round(x), y: Math.round(candidateY) };
          if (overlaps({ ...candidate, width: box.width, height: box.height })) continue;
          position = candidate;
          break search;
        }
      }
    }
    result.set(box.id, position);
    if (position) reserve({ ...position, width: box.width, height: box.height });
  }
  return result;
}
