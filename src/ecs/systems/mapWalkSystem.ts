import { observable, runInAction } from 'mobx';
import { Commands } from '@/modules/chat/commands';
import { Ecs } from '../current';
import type { ISystemFactory, World } from '../world';

/**
 * Ours: the walk a click on the map asks for. The whole way is searched once (`pathfinding.far`), further than a click on the
 * ground looks, and the hero then walks it as any other. The goal stands, for the map to show, until he is there or the
 * player does something else.
 */
export const mapWalk = observable({ goal: null as { map: number; x: number; y: number } | null }, { goal: observable.ref });

/** How far from the click a tile one can stand on is looked for. */
const NEAR = 10;
const ARRIVED = 1.5;
/** A walk the server cut short (a push, a monster in the way) is asked for again, this many times without getting nearer. */
const TRIES = 3;
const EVERY = 0.5;

let tries = 0;
let nearest = Infinity;
let wait = 0;

function setGoal(goal: typeof mapWalk.goal): void {
  runInAction(() => { mapWalk.goal = goal; });
}

/** The walkable tile nearest to a point, ring by ring. */
export function standableNear(world: Pick<World, 'isWalkable'>, x: number, y: number): { x: number; y: number } | null {
  for (let ring = 0; ring <= NEAR; ring++) {
    let best: { x: number; y: number } | null = null;
    let least = Infinity;
    for (let dy = -ring; dy <= ring; dy++) {
      for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const [tx, ty] = [x + dx, y + dy];
        const far = dx * dx + dy * dy;
        if (tx < 0 || ty < 0 || tx > 255 || ty > 255 || far >= least || !world.isWalkable(tx, ty)) continue;
        best = { x: tx, y: ty };
        least = far;
      }
    }
    if (best) return best;
  }
  return null;
}

function ask(world: World, goal: { x: number; y: number }): void {
  const hero = world.playerEntity!;
  hero.playerMoveTo.point.x = goal.x + 0.5;
  hero.playerMoveTo.point.y = goal.y + 0.5;
  hero.playerMoveTo.handled = false;
  hero.playerMoveTo.sendToServer = true;
  hero.pathfinding.far = true;
  world.attackTarget = null;
  world.pickupTarget = null;
  world.talkTarget = null;
  world.castRequest = null;
}

/** Walks the hero to a tile of his map; false where there is no ground near it. */
export function walkOnMap(x: number, y: number): boolean {
  const world = Ecs.world;
  if (!world?.playerEntity || world.playerEntity.dying) return false;
  const tile = standableNear(world, Math.floor(x), Math.floor(y));
  if (!tile) return false;
  Commands.stopFollowing();
  tries = 0;
  nearest = Infinity;
  wait = EVERY;
  ask(world, tile);
  setGoal({ map: world.mapIndex, ...tile });
  return true;
}

export const MapWalkSystem: ISystemFactory = world => ({
  update: dt => {
    const { goal } = mapWalk;
    if (!goal) return;
    const hero = world.playerEntity;
    const other =
      !hero || hero.dying || world.mapIndex !== goal.map || world.attackTarget || world.castRequest || world.pickupTarget || world.talkTarget ||
      hero.playerMoveTo.point.x !== goal.x + 0.5 || hero.playerMoveTo.point.y !== goal.y + 0.5;
    if (other) {
      if (hero) hero.pathfinding.far = false;
      setGoal(null);
      return;
    }
    const left = Math.hypot(hero.transform.pos.x - goal.x - 0.5, hero.transform.pos.z - goal.y - 0.5);
    if (left < ARRIVED) {
      hero.pathfinding.far = false;
      setGoal(null);
      return;
    }
    if (hero.pathfinding.path?.length) {
      wait = EVERY;
      return;
    }
    wait -= dt;
    if (wait > 0) return;
    wait = EVERY;
    tries = left < nearest - 1 ? 0 : tries + 1;
    nearest = Math.min(nearest, left);
    if (tries >= TRIES) {
      hero.pathfinding.far = false;
      setGoal(null);
    } else ask(world, goal);
  },
});
