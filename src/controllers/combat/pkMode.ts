/**
 * PK mode (ours): while it is on, other players are targets as if Ctrl were held, the hero's own
 * party aside. A player turns it on himself (`ui/hud/pk_mode`), each time he enters the world.
 */
import { observable, runInAction } from 'mobx';

export const pkMode = observable({ on: false });

/** Ground where everybody may be hit without it (ours: the sand of the Arena city, `maps/stadium/city.ts`). */
let freeGround: ((map: number, x: number, y: number) => boolean) | null = null;
export function setFreeGround(is: typeof freeGround): void {
  freeGround = is;
}
export const isFreeGround = (map: number, x: number, y: number): boolean => freeGround?.(map, x, y) ?? false;

export function setPkMode(on: boolean): void {
  runInAction(() => { pkMode.on = on; });
}
