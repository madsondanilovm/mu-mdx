import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Events } from '@/core/eventBus/events';

vi.stubGlobal('location', { search: '', hostname: 'localhost', href: 'http://localhost/' });
const { spawnsFor, premiumSpawnsFor, mdxSpawnsFor } = await import('.');

const hit = { entity: {}, healthDamage: 120, shieldDamage: 0, kind: 0, isDouble: false, isTriple: false } as unknown as Events['objectDamaged'];

// The original's numbers move and run out in its logic, seen or not (CreatePoint / MovePoints).
describe('damage numbers', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('makes none while the page is hidden: they would all rise together when it shows', () => {
    vi.stubGlobal('document', { hidden: true });
    expect(spawnsFor(hit, false)).toEqual([]);
    vi.stubGlobal('document', { hidden: false });
    expect(spawnsFor(hit, false)).toHaveLength(1);
  });
});

describe('premium damage numbers', () => {
  it('retains the kind and multiplier for each hit', () => {
    vi.stubGlobal('document', { hidden: false });
    const numbers = mdxSpawnsFor({ ...hit, kind: 2, isTriple: true, shieldDamage: 30 }, false);
    expect(numbers.map(n => [n.value, n.mdx.kind, n.mdx.times, n.mdx.big])).toEqual([
      [120, 'excellent', 3, true], [30, 'shield', 1, false],
    ]);
  });
  it('shows a triple hit once, with its multiplier and a separate shield value', () => {
    const numbers = premiumSpawnsFor({ ...hit, isTriple: true, shieldDamage: 35 }, false);
    expect(numbers.map(n => [n.value, n.tone, n.multiplier])).toEqual([
      [120, 'critical', 3], [35, 'shield', undefined],
    ]);
  });

  it('keeps miss and incoming damage distinct', () => {
    expect(premiumSpawnsFor({ ...hit, healthDamage: 0 }, true)[0]?.tone).toBe('miss');
    expect(premiumSpawnsFor(hit, true)[0]?.tone).toBe('self');
  });
});
