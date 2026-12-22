import { defineImprovement } from '@/controllers/fidelity';

/**
 * Lorencia at dusk: lower exposure, a cooler sky and a low sun, and the MU MDx emblem on the square.
 * Classic: the map's plain daylight. Read in `maps/lorencia/lighting.ts` and `decor.ts` on map load.
 */
export default defineImprovement({
  id: 'lorenciaDusk',
  preset: 'enhanced',
  labelKey: 'fidelity.lorenciaDusk',
  hintKey: 'fidelity.lorenciaDusk.hint',
});
