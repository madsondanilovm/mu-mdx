import { ENUM_WORLD } from '@/core/types';
import type { World } from '@/ecs/world';
import { Color3, CreateBox, CreatePlane, StandardMaterial, Texture } from '@/controllers/render/babylon/exports';
import { TW_NOMOVE, TW_SAFEZONE } from '@/controllers/terrain/consts';
import { serverSetting } from '@/modules/servers/serverManifest';
import { addNotification } from '@/modules/chat';
import { t } from '@/i18n';

/**
 * MU MDx's PvP square where Lorencia's fountain stood (`pvpSquare` of the world's `server.json`).
 * The server decides who may hit whom there: `openmu/plugins/GameLogic/PvpSquare/`, same tiles.
 */
export const PVP_SQUARE = { x: 137, y: 124, size: 8 } as const;

/** The curb, just inside the outer tiles' edge. */
const CURB = { width: 0.22, height: 0.12 };
const POST = { width: 0.36, height: 0.45 };

/** "MDx - Arena PvP" on the floor, facing the camera (art: `tools/arena_lettering.html`). */
const LETTERING = { file: '/backdrops/mdx-arena-pvp.webp', width: 7, height: 3.5, lift: 0.09 };

export const hasPvpSquare = (): boolean => serverSetting('pvpSquare');

export function inPvpSquare(x: number, y: number): boolean {
  const { x: left, y: top, size } = PVP_SQUARE;
  return x >= left && x < left + size && y >= top && y < top + size;
}

export function openPvpSquare(world: World): void {
  const { x, y, size } = PVP_SQUARE;
  const { scene } = world;
  world.terrain!.leavesOut = inPvpSquare;
  world.setTerrainFlags(x, y, size, size, TW_NOMOVE | TW_SAFEZONE, false);

  const stone = new StandardMaterial('pvpSquareStone', scene);
  stone.diffuseColor = new Color3(0.24, 0.17, 0.11);
  stone.specularColor = new Color3(0.12, 0.09, 0.05);
  const ember = new StandardMaterial('pvpSquareEmber', scene);
  ember.diffuseColor = Color3.Black();
  ember.specularColor = Color3.Black();
  ember.emissiveColor = new Color3(0.48, 0.25, 0.07);

  const box = (cx: number, cy: number, width: number, depth: number, height: number, lift: number, material: StandardMaterial) => {
    const mesh = CreateBox('pvpSquare', { width, height, depth }, scene);
    mesh.material = material;
    mesh.isPickable = false;
    mesh.position.set(cx, world.getTerrainHeight(cx, cy) + lift + height / 2, cy);
    mesh.freezeWorldMatrix();
    return mesh;
  };

  const middle = { x: x + size / 2, y: y + size / 2 };
  const floor = CreatePlane('mdxPvpFloor', { width: size, height: size }, scene);
  const floorMaterial = new StandardMaterial('mdxPvpFloorMaterial', scene);
  // A solid translucent overlay keeps the terrain visible. A missing texture
  // otherwise renders Babylon's red/black fallback checkerboard.
  floorMaterial.disableLighting = true;
  floorMaterial.emissiveColor = new Color3(0.65, 0.09, 0.055);
  floorMaterial.alpha = 0.22;
  floorMaterial.backFaceCulling = false;
  floorMaterial.specularColor = Color3.Black();
  floorMaterial.zOffset = -2;
  floor.material = floorMaterial;
  floor.isPickable = false;
  floor.position.set(middle.x, world.getTerrainHeight(middle.x, middle.y) + 0.06, middle.y);
  floor.rotation.x = Math.PI / 2;
  const lettering = CreatePlane('mdxPvpLettering', { width: LETTERING.width, height: LETTERING.height }, scene);
  const letteringMaterial = new StandardMaterial('mdxPvpLettering', scene);
  const letteringTexture = new Texture(LETTERING.file, scene);
  letteringTexture.hasAlpha = true;
  letteringTexture.anisotropicFilteringLevel = 8;
  letteringMaterial.disableLighting = true;
  letteringMaterial.emissiveTexture = letteringTexture;
  letteringMaterial.opacityTexture = letteringTexture;
  letteringMaterial.specularColor = Color3.Black();
  letteringMaterial.zOffset = -4;
  lettering.material = letteringMaterial;
  lettering.isPickable = false;
  lettering.position.set(middle.x, world.getTerrainHeight(middle.x, middle.y) + LETTERING.lift, middle.y);
  lettering.rotation.set(Math.PI / 2, -Math.PI / 4, 0);
  lettering.freezeWorldMatrix();

  let wasInside = false;
  const noticeTimer = window.setInterval(() => {
    const position = world.playerEntity?.transform?.pos;
    const inside = !!position && inPvpSquare(position.x, position.z);
    if (inside && !wasInside) addNotification(t('pvp.enterNotice'));
    wasInside = inside;
  }, 200);
  const meshes = [y, y + size].flatMap(edge => [
    box(middle.x, edge, size, CURB.width, CURB.height, 0, stone),
    box(middle.x, edge, size, CURB.width / 4, 0.02, CURB.height, ember),
  ]);
  meshes.push(
    ...[x, x + size].flatMap(edge => [
      box(edge, middle.y, CURB.width, size, CURB.height, 0, stone),
      box(edge, middle.y, CURB.width / 4, size, 0.02, CURB.height, ember),
    ]),
    ...[x, x + size].flatMap(cx =>
      [y, y + size].flatMap(cy => [
        box(cx, cy, POST.width, POST.width, POST.height, 0, stone),
        box(cx, cy, POST.width * 0.7, POST.width * 0.7, 0.08, POST.height, ember),
      ])
    )
  );

  // Segmented stonework and inset brass tiles follow the same arena boundary.
  // The server's PvP coordinates and movement flags remain unchanged.
  for (let i = 0; i < size; i++) {
    for (const edge of [y, y + size]) {
      meshes.push(box(x + i + 0.5, edge, 0.14, 0.3, 0.035, CURB.height + 0.02, ember));
    }
    for (const edge of [x, x + size]) {
      meshes.push(box(edge, y + i + 0.5, 0.3, 0.14, 0.035, CURB.height + 0.02, ember));
    }
  }

  world.add({
    worldIndex: ENUM_WORLD.WD_0LORENCIA,
    onDispose: () => {
      window.clearInterval(noticeTimer);
      floor.dispose();
      floorMaterial.dispose();
      lettering.dispose(false, true);
      for (const mesh of meshes) mesh.dispose();
      stone.dispose();
      ember.dispose();
    },
  });
}
