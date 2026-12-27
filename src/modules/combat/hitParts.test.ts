import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Events } from '@/core/eventBus/events';
import { joinHitParts, MOST_IN_A_PACKET } from './hitParts';

type Hit = Events['objectDamaged'];
const [one, other] = [{}, {}] as Hit['entity'][];
const part = (entity: Hit['entity'], healthDamage: number, kind = 0): Hit => ({ entity, healthDamage, shieldDamage: 0, kind, isDouble: false, isTriple: false }) as Hit;

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('tells a blow sent in parts once, with all it took', () => {
  const told: Hit[] = [];
  const add = joinHitParts(hit => told.push(hit));
  for (let i = 0; i < 20; i++) add(part(one, MOST_IN_A_PACKET, 2));
  add(part(other, 300));
  add(part(one, 7977, 2));
  expect(told.map(h => [h.entity === one, h.healthDamage])).toEqual([[false, 300], [true, 20 * MOST_IN_A_PACKET + 7977]]);
});

it('tells ordinary blows at once, each its own, and an exact multiple after a moment', () => {
  const told: number[] = [];
  const add = joinHitParts(hit => told.push(hit.healthDamage));
  add(part(one, 10));
  add(part(one, 0));
  expect(told).toEqual([10, 0]);
  add(part(one, MOST_IN_A_PACKET));
  expect(told).toHaveLength(2);
  vi.advanceTimersByTime(100);
  expect(told[2]).toBe(MOST_IN_A_PACKET);
});
