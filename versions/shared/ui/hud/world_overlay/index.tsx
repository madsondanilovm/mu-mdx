import './style.less';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Entity } from '@/ecs/world';
import { onScreenPosition, onScreenPositionFrameEnd } from '@/controllers/interface/screenPositionBus';
import { placeOverlays, type OverlayBox } from './layout';

type Slot = OverlayBox & {
  element: HTMLDivElement;
  visible: boolean;
  offset: () => number;
  anchorX: number;
  anchorY: number;
  transform: string;
};

const parked = 'translate(-10000px, -10000px)';
const slots = new Set<Slot>();
let nextId = 0;
let unsubscribeFrame: (() => void) | undefined;

function layoutFrame() {
  const active: OverlayBox[] = [];
  for (const slot of slots) {
    slot.x = slot.anchorX;
    slot.y = slot.anchorY + slot.offset();
    if (slot.visible && slot.width && slot.height &&
      slot.x >= 0 && slot.x <= window.innerWidth && slot.y >= 0 && slot.y <= window.innerHeight) {
      active.push(slot);
    }
  }
  const positions = placeOverlays(active, window.innerWidth, window.innerHeight);
  for (const slot of slots) {
    const position = positions.get(slot.id);
    const transform = position ? `translate(${position.x}px, ${position.y}px)` : parked;
    if (transform !== slot.transform) {
      slot.element.style.transform = transform;
      slot.transform = transform;
    }
  }
}

export function WorldOverlay({ entity, priority, offsetY = 0, className, children }: {
  entity: Entity;
  priority: number;
  offsetY?: number | (() => number);
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const settings = useRef({ priority, offsetY });
  useLayoutEffect(() => {
    settings.current = { priority, offsetY };
  }, [priority, offsetY]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const slot: Slot = {
      id: nextId++, priority: settings.current.priority, element,
      x: 0, y: 0, anchorX: 0, anchorY: 0, width: element.offsetWidth,
      height: element.offsetHeight, visible: false, transform: parked,
      offset: () => {
        slot.priority = settings.current.priority;
        const offset = settings.current.offsetY;
        return typeof offset === 'function' ? offset() : offset;
      },
    };
    const measure = () => {
      slot.width = element.offsetWidth;
      slot.height = element.offsetHeight;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const unsubscribe = onScreenPosition(entity, position => {
      slot.anchorX = position.x;
      slot.anchorY = position.y;
      slot.visible = position.x * position.x + position.y * position.y >= 0.1;
    });
    slots.add(slot);
    if (!unsubscribeFrame) unsubscribeFrame = onScreenPositionFrameEnd(layoutFrame);
    return () => {
      observer.disconnect();
      unsubscribe();
      slots.delete(slot);
      if (!slots.size) {
        unsubscribeFrame?.();
        unsubscribeFrame = undefined;
      }
    };
  }, [entity]);

  return <div ref={ref} className={`world-overlay ${className}`}>{children}</div>;
}
