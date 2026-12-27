import type { Entity } from '@/ecs/world';
import { onScreenPosition, onScreenPositionFrameEnd } from '../../screenPositionBus';

/**
 * Ours: the names over a pile of drops, one above the other instead of through each other. Each
 * keeps its place over its item and is lifted only as far as the names under it need. Measured once
 * a name, laid out at the end of a frame that moved one, and written only when its lift changes.
 */

export interface StackedLabel {
  x: number;
  y: number;
  width: number;
  height: number;
  order: number;
  lift: number;
}

const GAP = 2;
/** Past this a name would be too far from its item to tell whose it is. */
const MAX_LIFT = 190;

/** Sets each label's `lift`: the lowest on the screen stays, the rest go up over what is in the way. */
export function layOutLabels(labels: StackedLabel[]): void {
  labels.sort((a, b) => b.y - a.y || a.order - b.order);
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i];
    label.lift = 0;
    for (let again = true; again && label.lift < MAX_LIFT; ) {
      again = false;
      for (let j = 0; j < i; j++) {
        const under = labels[j];
        if (Math.abs(under.x - label.x) * 2 >= under.width + label.width + GAP * 2) continue;
        const between = under.y - under.lift - (label.y - label.lift);
        const need = (under.height + label.height) / 2 + GAP;
        if (Math.abs(between) >= need) continue;
        label.lift += need - between;
        again = true;
      }
    }
  }
}

type Entry = StackedLabel & { element: HTMLElement; written: number };

const entries = new Set<Entry>();
const shown: Entry[] = [];
let moved = false;
let order = 0;
let stop: (() => void) | null = null;

function layOut(): void {
  if (!moved) return;
  moved = false;
  shown.length = 0;
  for (const entry of entries) if (entry.x * entry.x + entry.y * entry.y >= 0.1) shown.push(entry);
  layOutLabels(shown);
  for (const entry of shown) {
    const lift = Math.round(entry.lift);
    if (lift === entry.written) continue;
    entry.written = lift;
    entry.element.style.top = `${-lift}px`;
  }
}

export function stackLabel(entity: Entity, element: HTMLElement): () => void {
  const entry: Entry = { element, x: 0, y: 0, width: element.offsetWidth, height: element.offsetHeight, order: order++, lift: 0, written: 0 };
  entries.add(entry);
  const off = onScreenPosition(entity, position => {
    if (position.x === entry.x && position.y === entry.y) return;
    entry.x = position.x;
    entry.y = position.y;
    moved = true;
  });
  stop ??= onScreenPositionFrameEnd(layOut);
  return () => {
    off();
    entries.delete(entry);
    moved = true;
    if (entries.size) return;
    stop?.();
    stop = null;
  };
}
