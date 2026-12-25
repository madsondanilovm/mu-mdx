import { Vector3 } from '../render/babylon/exports';
import { TERRAIN_SIZE } from './consts';

/**
 * Expands the packed baked light into real `Vector3`s (Babylon's `copyFrom` reads private `_x`,
 * math.vector.js:1753). A separate module so `parseTerrainLight` stays Babylon-free for the worker.
 */
export function unpackTerrainLight(packed: Float32Array): Vector3[] {
  const out = new Array<Vector3>(TERRAIN_SIZE * TERRAIN_SIZE);

  for (let i = 0; i < TERRAIN_SIZE * TERRAIN_SIZE; i++) {
    const o = i * 3;
    out[i] = new Vector3(packed[o], packed[o + 1], packed[o + 2]);
  }

  return out;
}

/** The least light a tile keeps under the `brightMaps` improvement; a half-lit one gains half of it. */
const DARK_FLOOR = 0.3;
/** How far a tile's own colour is stretched before plain grey fills the rest. */
const MAX_STRETCH = 1.6;

/**
 * Ours: lights the bake's dark side and the pitch-black pools some maps have (Aida, Swamp), most where
 * it is darkest and nothing at full light, keeping each tile's hue; in place.
 */
export function liftDarkLight(packed: Float32Array, floor = DARK_FLOOR, maxStretch = MAX_STRETCH): Float32Array {
  for (let o = 0; o < packed.length; o += 3) {
    const peak = Math.max(packed[o], packed[o + 1], packed[o + 2]);
    if (peak >= 1) continue;
    const target = peak + (1 - peak) * floor;
    const stretch = Math.min(maxStretch, target / Math.max(peak, 0.001));
    const grey = target - peak * stretch;
    packed[o] = packed[o] * stretch + grey;
    packed[o + 1] = packed[o + 1] * stretch + grey;
    packed[o + 2] = packed[o + 2] * stretch + grey;
  }
  return packed;
}
