import { afterEach, describe, expect, it, vi } from 'vitest';
import { runInAction } from 'mobx';
import type { Entity, World } from '@/ecs/world';
import { setPkMode } from './pkMode';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

// Skills first: they keep the app import cycle in order (versions/shared/skills/readme.md).
await import('@versions/shared/skills/skillVisuals');
const { canAttackPlayer, nearestAttackable } = await import('@/ecs/systems/attackSystem');
const { Social } = await import('@/modules/social/social');

const player = (name: string, netId: number, x: number) => ({ netId, playerAnimation: {}, objectNameInWorld: name, transform: { pos: { x, y: 0, z: 0 } } }) as unknown as Entity;
const rival = player('Rival', 7, 3);
const mate = player('Mate', 8, 2);
const hero = { ...player('Hero', 1, 0), localPlayer: true, attributeSystem: { isAboveZero: () => false } } as unknown as Entity;
const world = { playerEntity: hero, getTerrainFlag: () => 0, netObjsQuery: { entities: [hero, rival, mate] } } as unknown as World;

describe('PK mode', () => {
  afterEach(() => {
    setPkMode(false);
    runInAction(() => { Social.partyMembers = []; });
  });

  it('is off until asked: only Ctrl attacks an innocent player', () => {
    expect(canAttackPlayer(world, rival, false)).toBe(false);
    expect(canAttackPlayer(world, rival, true)).toBe(true);
    expect(nearestAttackable(world, 9)).toBeNull();
  });

  it('attacks without Ctrl, but never the hero\'s own party', () => {
    setPkMode(true);
    runInAction(() => { Social.partyMembers = [{ name: 'Mate' }] as typeof Social.partyMembers; });
    expect(canAttackPlayer(world, rival, false)).toBe(true);
    expect(canAttackPlayer(world, mate, false)).toBe(false);
    expect(nearestAttackable(world, 9)).toBe(rival);
  });
});
