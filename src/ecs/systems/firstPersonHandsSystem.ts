import type { ArcRotateCamera } from '../../controllers/render/babylon/exports';
import { AppState, UIState } from '../../controllers/interface/uiState';
import { updateHeroHands } from '../../controllers/camera';
import type { ISystemFactory } from '../world';

/** First person's hands (`controllers/camera/heroHands.ts`): right after RenderSystem, which places the hero. */
export const FirstPersonHandsSystem: ISystemFactory = world => ({
  update: dt => {
    if (AppState.uiState !== UIState.World) return;
    const camera = world.scene.activeCamera as ArcRotateCamera | null;
    if (camera) updateHeroHands(camera, world.playerEntity?.modelObject ?? null, dt);
  },
});
