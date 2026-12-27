import type { Events } from '@/core/eventBus/events';

type Hit = Events['objectDamaged'];

/** The most one hit packet carries: OpenMU sends a bigger blow as several (`ShowHitPlugIn.cs`), the last one short. */
export const MOST_IN_A_PACKET = 0xffff;
/** The parts leave together; a blow of exact multiples has no short one, and is told after this. */
const LAST_PART_MS = 60;

/** Puts the parts of a blow together again, so it shows as one number and not as a pile of 65535. */
export function joinHitParts(emit: (hit: Hit) => void): (hit: Hit) => void {
  const held = new Map<Hit['entity'], { hit: Hit; timer: ReturnType<typeof setTimeout> }>();

  const tell = (entity: Hit['entity']) => {
    const part = held.get(entity);
    if (!part) return;
    clearTimeout(part.timer);
    held.delete(entity);
    emit(part.hit);
  };

  return hit => {
    const { entity } = hit;
    const before = held.get(entity)?.hit;
    if (before && before.kind !== hit.kind) tell(entity);
    const first = held.get(entity);
    const whole = first
      ? { ...first.hit, healthDamage: first.hit.healthDamage + hit.healthDamage, shieldDamage: first.hit.shieldDamage + hit.shieldDamage }
      : hit;
    if (first) clearTimeout(first.timer);
    held.set(entity, { hit: whole, timer: setTimeout(() => tell(entity), LAST_PART_MS) });
    if (hit.healthDamage < MOST_IN_A_PACKET && hit.shieldDamage < MOST_IN_A_PACKET) tell(entity);
  };
}
