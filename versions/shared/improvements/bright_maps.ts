import { defineImprovement } from '@/controllers/fidelity';

/**
 * Every map half a stop brighter on the graded tiers. Classic: each map at its own level. Read in
 * `src/controllers/lighting/director.ts`. On every tier it also lifts the bake's pitch-black pools
 * (`src/controllers/terrain/unpackTerrainLight.ts`).
 */
export default defineImprovement({
  id: 'brightMaps',
  preset: 'enhanced',
  labelKey: 'fidelity.brightMaps',
  hintKey: 'fidelity.brightMaps.hint',
});
