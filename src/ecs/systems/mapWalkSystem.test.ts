import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { World } from '../world';

vi.mock('@/modules/chat/commands', () => ({ Commands: { stopFollowing: () => undefined } }));
const { Ecs } = await import('../current');
const { MapWalkSystem, mapWalk, standableNear, walkOnMap } = await import('./mapWalkSystem');

const hero = () => ({ transform: { pos: { x: 10, y: 0, z: 10 } }, playerMoveTo: { point: { x: 0, y: 0 }, handled: true }, pathfinding: { path: [] as object[] } });
let world: World;

beforeEach(() => {
  world = { mapIndex: 0, playerEntity: hero(), isWalkable: (x: number, y: number) => x < 200 && y !== 50 } as unknown as World;
  // The store keeps its own copy of a plain object.
  Object.assign(Ecs, { world });
  world = Ecs.world!;
});

describe('a click on the map', () => {
  it('goes to the nearest ground, and nowhere from a blank part of the map', () => {
    expect(standableNear(world, 30, 50)).toEqual({ x: 30, y: 49 });
    expect(walkOnMap(240, 20)).toBe(false);
    expect(walkOnMap(120.4, 80.7)).toBe(true);
    expect(world.playerEntity.playerMoveTo).toMatchObject({ point: { x: 120.5, y: 80.5 }, handled: false, sendToServer: true });
    expect(world.playerEntity.pathfinding.far).toBe(true);
  });

  it('asks again when the walk is cut short, and ends there, on another walk or without getting nearer', () => {
    const { update } = MapWalkSystem(world) as { update: (dt: number) => void };
    walkOnMap(120, 80);
    world.playerEntity.playerMoveTo.handled = true;
    update(0.6);
    expect(world.playerEntity.playerMoveTo.handled).toBe(false);
    for (let i = 0; i < 5; i++) update(0.6);
    expect(mapWalk.goal).toBeNull();

    walkOnMap(120, 80);
    world.playerEntity.transform.pos.x = 120;
    world.playerEntity.transform.pos.z = 80;
    update(0.1);
    expect(mapWalk.goal).toBeNull();

    walkOnMap(30, 30);
    world.playerEntity.playerMoveTo.point.x = 5;
    update(0.1);
    expect(mapWalk.goal).toBeNull();
    expect(world.playerEntity.pathfinding.far).toBe(false);
  });
});
