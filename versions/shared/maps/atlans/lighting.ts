import type { MapLighting } from '@/controllers/lighting';
import { ENCLOSED_SUN_SHARE, sun } from '../shared/looks';
import { ATLANS_LIGHTS } from './spec';

/** Atlans' lighting (`MapLayer.lighting`), read by the lighting controller. */
export const ATLANS_LIGHTING: MapLighting = {
  look: {
    ev: 2.5,
    whiteBalance: [0.98, 1.02, 1.04],
    // Skyless: the haze is the water's own murk, in its colour, and it
    // starts past the hero like every other map's (a 4-tile start veiled the
    // whole frame: lrms 0.012).
    sky: null,
    fog: { start: 25, density: 0.025, cap: 0.8, height: 0.015, color: [0.26, 0.50, 0.58] },
    sun: sun(0, 80, ENCLOSED_SUN_SHARE),
  },
  // Ours: the original's sea floor is half dark and all blue, and its red a tenth: bodies were hard to make out.
  bakeLift: 0.65,
  objectLights: ATLANS_LIGHTS,
};
