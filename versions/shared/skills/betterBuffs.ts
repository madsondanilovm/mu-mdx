import { registerBetterBuffs } from '@/controllers/skills/visuals';
import type { Entity } from '@/ecs/world';
import { CLOAK_EFFECT } from './dark_wizard/_shared';
import type { Seal } from '@/controllers/fx/aura';
import type { RGB } from '@/controllers/fx/core';

/**
 * Ours (`betterBuffs`): each buff is a ring of runes in its own colour and size, so several read as one
 * concentric seal, in place of the original's tangle of ribbons. Registered once by `skills/index.ts`.
 */
const RUNES = '/ui/fx/rune_ring.webp';
const seal = (wearer: Entity, colour: RGB, size: number, spin: number): Seal => ({
  texture: RUNES,
  colour,
  size,
  spin,
  hidden: () => wearer.buffs?.has(CLOAK_EFFECT) === true,
});

registerBetterBuffs({
  // Fairy Elf: Greater Damage, Greater Defense, and the Elf Soldier's blessing.
  1: e => ({ seal: seal(e, [1, 0.3, 0.12], 1.7, 28) }),
  2: e => ({ seal: seal(e, [0.2, 1, 0.35], 2.15, -22) }),
  3: e => ({ seal: seal(e, [1, 0.75, 0.25], 2.15, 24) }),
  // Dark Wizard: Soul Barrier, the ring with three thin blue ribbons round the body.
  4: e => ({
    seal: seal(e, [0.2, 0.55, 1], 2.6, 18),
    spearJoints: { count: 3, width: 0.14, colour: [0.35, 0.7, 1], radius: 0.7, base: 1.1, lift: 0.9, flare: false },
  }),
  // Dark Lord: Critical Damage. Dark Knight: Greater Fortitude.
  5: e => ({ seal: seal(e, [1, 0.15, 0.3], 2.4, -26) }),
  8: e => ({ seal: seal(e, [1, 0.5, 0.08], 3.05, -16) }),
  // Rage Fighter: Ignore Defense, Increase Health, Increase Block.
  129: e => ({ seal: seal(e, [0.75, 0.25, 1], 1.9, 30) }),
  130: e => ({ seal: seal(e, [1, 0.3, 0.7], 2.35, -24) }),
  131: e => ({ seal: seal(e, [0.4, 0.4, 1], 2.8, 20) }),
});
