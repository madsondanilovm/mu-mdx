import { Vector3, type ArcRotateCamera } from '../../controllers/render/babylon/exports';
import type { ISystemFactory } from '../world';
import { AppState, UIState } from '../../controllers/interface/uiState';
import { GameOptions } from '@/controllers/settings';
import { PlayerAction } from '@versions/shared/objects/enum';
import { reaction } from 'mobx';
import { MuWindows } from '@/controllers/interface/windowManager';
import { WALK_KEYS } from '@/controllers/interface/keyBindings';
import {
  installCameraControl,
  isFirstPerson,
  isMouseLookActive,
  releaseMouseLook,
  showHeroBody,
  updateGameCamera,
  type Steer,
} from '../../controllers/camera';

const v3Temp = Vector3.Zero();

export const CameraFollowSystem: ISystemFactory = world => {
  const scene = world.scene;

  // At factory time nothing has moved the camera yet, so the classic framing
  // the module captures is the constructor's.
  installCameraControl(
    scene.defaultCamera,
    () => AppState.uiState === UIState.World
  );

  // A window needs the cursor: the look lets it go when one comes up.
  reaction(() => MuWindows.shownCount, (now, before) => { if (now > before) releaseMouseLook(); });

  const steer: Steer = { follow: null, turn: 0 };
  /** The walk the keys began, its last steps after they are let go included: the view does not turn after it. */
  let keyWalk = false;

  /** In first person the view goes after the hero while he walks or swings on his own, and turns with A and D. */
  function readSteer(hero: NonNullable<typeof world.playerEntity>): void {
    const keys = world.keyboardInput.pressedKeys;
    const stick = world.touchStick;
    const held = (code: string) => (GameOptions.wsadMovement && keys.has(code) ? 1 : 0);
    steer.turn = stick ? stick.strafe : held(WALK_KEYS.right) - held(WALK_KEYS.left);
    const steering = !!stick || held(WALK_KEYS.forward) + held(WALK_KEYS.back) + held(WALK_KEYS.left) + held(WALK_KEYS.right) > 0;
    const action = hero.playerAnimation?.action;
    const idle = action !== undefined && action >= PlayerAction.PLAYER_STOP_MALE && action <= PlayerAction.PLAYER_STOP_RIDE_WEAPON;
    keyWalk = steering || (keyWalk && !idle);
    steer.follow = keyWalk || idle ? null : hero.transform.rot.y;
  }

  return {
    update: dt => {
      const camera = scene.activeCamera as ArcRotateCamera;

      if (!camera) return;

      const playerEntity = world.playerEntity;
      if (!playerEntity) return;

      v3Temp.copyFrom(playerEntity.transform.pos as any);

      const offset = playerEntity.transform.posOffset;
      if (offset !== undefined) {
        // Component-wise: posOffset may be a plain {x, y, z} (see renderSystem).
        v3Temp.x += offset.x;
        v3Temp.y += offset.y;
        v3Temp.z += offset.z;
      }

      camera.target.copyFrom(v3Temp);

      // The login/character screens keep their own camera (loginSceneSystem).
      if (AppState.uiState !== UIState.World) {
        // Leaving the world with the camera zoomed into the hero's head would
        // strand the body hidden - and the pointer locked.
        showHeroBody();
        releaseMouseLook();
        return;
      }

      readSteer(playerEntity);
      updateGameCamera(
        camera,
        world.mapIndex,
        world.keyboardInput.pressedKeys,
        playerEntity.modelObject ?? null,
        dt,
        steer
      );
      // In first person the local idle pose turns with the view. Combat and
      // movement animations retain their own facing.
      const action = playerEntity.playerAnimation?.action;
      if (isFirstPerson() && (GameOptions.firstPersonLock || isMouseLookActive())
          && action !== undefined && action >= PlayerAction.PLAYER_STOP_MALE
          && action <= PlayerAction.PLAYER_STOP_RIDE_WEAPON) {
        playerEntity.transform.rot.y = camera.alpha - Math.PI / 2;
      }
    },
  };
};
