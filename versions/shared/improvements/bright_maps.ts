import { defineImprovement } from '@/controllers/fidelity';

/**
 * Every map half a stop brighter on the graded tiers. Classic: each map at its own level. Read in
 * `src/controllers/lighting/director.ts`.
 */
export default defineImprovement({
  id: 'brightMaps',
  preset: 'enhanced',
  labelKey: 'fidelity.brightMaps',
  hintKey: 'fidelity.brightMaps.hint',
});
