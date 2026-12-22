import { ENUM_WORLD } from '@/core/types';
import type { World } from '@/ecs/world';
import { Color3, CreateBox, StandardMaterial } from '@/controllers/render/babylon/exports';
import { TW_NOMOVE, TW_SAFEZONE } from '@/controllers/terrain/consts';
import { serverSetting } from '@/modules/servers/serverManifest';

/**
 * MU MDx's PvP square where Lorencia's fountain stood (`pvpSquare` of the world's `server.json`).
 * The server decides who may hit whom there: `openmu/plugins/GameLogic/PvpSquare/`, same tiles.
 */
export const PVP_SQUARE = { x: 137, y: 124, size: 8 } as const;

/** The curb, just inside the outer tiles' edge. */
const CURB = { width: 0.22, height: 0.12 };
const POST = { width: 0.36, height: 0.45 };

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
  stone.diffuseColor = new Color3(0.05, 0.045, 0.05);
  stone.specularColor = Color3.Black();
  const ember = new StandardMaterial('pvpSquareEmber', scene);
  ember.diffuseColor = Color3.Black();
  ember.specularColor = Color3.Black();
  ember.emissiveColor = new Color3(0.55, 0.05, 0.02);

  const box = (cx: number, cy: number, width: number, depth: number, height: number, lift: number, material: StandardMaterial) => {
    const mesh = CreateBox('pvpSquare', { width, height, depth }, scene);
    mesh.material = material;
    mesh.isPickable = false;
    mesh.position.set(cx, world.getTerrainHeight(cx, cy) + lift + height / 2, cy);
    mesh.freezeWorldMatrix();
    return mesh;
  };

  const middle = { x: x + size / 2, y: y + size / 2 };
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

  world.add({
    worldIndex: ENUM_WORLD.WD_0LORENCIA,
    onDispose: () => {
      for (const mesh of meshes) mesh.dispose();
      stone.dispose();
      ember.dispose();
    },
  });
}
