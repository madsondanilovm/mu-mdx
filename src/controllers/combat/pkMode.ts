/**
 * PK mode (ours): while it is on, other players are targets as if Ctrl were held, the hero's own
 * party aside. A player turns it on himself (`ui/hud/pk_mode`), each time he enters the world.
 */
import { observable, runInAction } from 'mobx';

export const pkMode = observable({ on: false });

export function setPkMode(on: boolean): void {
  runInAction(() => { pkMode.on = on; });
}
