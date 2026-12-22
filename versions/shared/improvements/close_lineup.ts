import { defineImprovement } from '@/controllers/fidelity';

/**
 * The character select from close up: the five fill the screen's width, each under a plate, with named
 * buttons. Classic: the original's distant shot, one plate and its button art. Read in
 * `ecs/systems/loginSceneSystem.ts` and `ui/pages/character_select/`.
 */
export default defineImprovement({
  id: 'closeLineup',
  preset: 'enhanced',
  labelKey: 'fidelity.closeLineup',
  hintKey: 'fidelity.closeLineup.hint',
});
