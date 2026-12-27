import type { World } from '@/ecs/world';
import { Color3, CreatePlane, StandardMaterial, Texture } from '@/controllers/render/babylon/exports';
import { setFreeGround } from '@/controllers/combat/pkMode';
import { TW_NOMOVE, TW_SAFEZONE } from '@/controllers/terrain/consts';
import { ENUM_WORLD } from '@/core/types';
import { LETTERING } from '../lorencia/pvpSquare';

/**
 * MU MDx's PvP city, in the coliseum of the Arena's map: safe stands around the sand, joined by a gate at each end that the
 * original keeps shut. `openmu/plugins/GameLogic/MdxArena/ArenaCity.cs` and `openmu/sql/mdx_arena.sql` have the same tiles.
 */
export const CITY = { x1: 49, y1: 130, x2: 77, y2: 186 } as const;
export const CITY_GATES: readonly (readonly [number, number, number, number])[] = [[61, 138, 3, 1], [61, 183, 3, 1]];

/** The pieces of fence across the two gates. */
const inGate = (x: number, y: number): boolean => x > 61.5 && x < 64.5 && ((y > 137 && y < 138) || (y > 183 && y < 184));

export const inCity = (map: number, x: number, y: number): boolean =>
  map === ENUM_WORLD.WD_6STADIUM && x >= CITY.x1 && x <= CITY.x2 && y >= CITY.y1 && y <= CITY.y2;

export function openCity(world: World): void {
  world.terrain!.leavesOut = inGate;
  for (const gate of CITY_GATES) {
    world.setTerrainFlags(...gate, TW_NOMOVE, false);
    world.setTerrainFlags(...gate, TW_SAFEZONE, true);
  }
  // On the sand everybody but the party is a target, with no Ctrl and no PK mode.
  setFreeGround(inCity);

  const { scene } = world;
  const plate = CreatePlane('mdxCityLettering', { width: LETTERING.width * 1.6, height: LETTERING.height * 1.6 }, scene);
  const material = new StandardMaterial('mdxCityLettering', scene);
  plate.setEnabled(false);
  const texture = new Texture(LETTERING.file, scene, { onLoad: () => plate.setEnabled(true) });
  texture.hasAlpha = true;
  material.disableLighting = true;
  material.emissiveTexture = texture;
  material.opacityTexture = texture;
  material.specularColor = Color3.Black();
  material.zOffset = -4;
  plate.material = material;
  plate.isPickable = false;
  plate.position.set(64.5, world.getTerrainHeight(64.5, 161) + LETTERING.lift, 161);
  plate.rotation.set(Math.PI / 2, -Math.PI / 4, 0);
  plate.freezeWorldMatrix();
  world.add({ worldIndex: ENUM_WORLD.WD_6STADIUM, onDispose: () => plate.dispose(false, true) });
}
