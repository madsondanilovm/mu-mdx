import { Vector3, type ArcRotateCamera } from '../../controllers/render/babylon/exports';
import type { ISystemFactory } from '../world';
import { AppState, UIState } from '../../controllers/interface/uiState';
import { GameOptions } from '@/controllers/settings';
import { PlayerAction } from '@versions/shared/objects/enum';
import {
  installCameraControl,
  isMouseLookActive,
  releaseMouseLook,
  showHeroBody,
  updateGameCamera,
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

      updateGameCamera(
        camera,
        world.mapIndex,
        world.keyboardInput.pressedKeys,
        playerEntity.modelObject?.node ?? null,
        dt,
        playerEntity.transform.rot.y
      );
      // In first person the local idle pose turns with the view. Combat and
      // movement animations retain their own facing.
      const action = playerEntity.playerAnimation?.action;
      if (GameOptions.firstPersonLock && GameOptions.cameraControl && isMouseLookActive()
          && action !== undefined && action >= PlayerAction.PLAYER_STOP_MALE
          && action <= PlayerAction.PLAYER_STOP_RIDE_WEAPON) {
        playerEntity.transform.rot.y = camera.alpha - Math.PI / 2;
      }
    },
  };
};
