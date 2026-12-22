import { defineImprovement } from '@/controllers/fidelity';

/**
 * MU MDx's own HUD: the hero plate in the top left and the main bar with two large orbs, labelled
 * menu buttons and framed slots. Classic: the original main frame alone (NewUIMainFrameWindow.cpp).
 * Read in `ui/hud/bottom_bar` and `ui/hud/hero_plate`.
 */
export default defineImprovement({
  id: 'mdxHud',
  preset: 'enhanced',
  labelKey: 'fidelity.mdxHud',
  hintKey: 'fidelity.mdxHud.hint',
});
