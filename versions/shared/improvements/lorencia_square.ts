import { defineImprovement } from '@/controllers/fidelity';

/**
 * The MU MDx emblem on Lorencia's square. Classic: the bare paving. Read in
 * `maps/lorencia/decor.ts` on map load.
 */
export default defineImprovement({
  id: 'lorenciaSquare',
  preset: 'enhanced',
  labelKey: 'fidelity.lorenciaSquare',
  hintKey: 'fidelity.lorenciaSquare.hint',
});
