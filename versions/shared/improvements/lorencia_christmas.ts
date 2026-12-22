import { defineImprovement } from '@/controllers/fidelity';

/**
 * From December 1 to January 6: snow over Lorencia, Santa Village's trees and gift boxes on the
 * square. Classic: none. Read in `maps/lorencia/index.ts` and `decor.ts` on map load.
 */
export default defineImprovement({
  id: 'lorenciaChristmas',
  preset: 'enhanced',
  labelKey: 'fidelity.lorenciaChristmas',
  hintKey: 'fidelity.lorenciaChristmas.hint',
});
