import { CharacterClassNumber, ENUM_WORLD, PlayerClass } from '@/core/types';
import { createAttributeSystem } from '@/core/attributeSystem';
import { gearedNpcFactory } from '@/controllers/actors/playerNpc';
import { MonsterActionType } from '../../objects/enum';
import type { World } from '@/ecs/world';
import { isOn } from '@/controllers/fidelity';
import { loadGLTF } from '@/controllers/assets/modelLoader';
import { ModelObject } from '@/controllers/render/modelObject';
import { Color3, CreatePlane, StandardMaterial, Texture, Vector3 } from '@/controllers/render/babylon/exports';
import { hasPvpSquare } from './pvpSquare';

/** MU MDx's dressing of the square: the emblem on the floor. */

/** The open paving between the fountain and the north planters. */
const EMBLEM = { x: 141.5, y: 134.3, width: 1.8 };
/** The same in the middle of the PvP square, which has the room. */
const SQUARE_EMBLEM = { x: 141, y: 128, width: 5.2 };
const EMBLEM_RATIO = 1.5;

// A local arena herald, dressed as an elf rather than a glowing combat summon.
const ArenaHerald = gearedNpcFactory({
  charClass: CharacterClassNumber.FairyElf,
  playerClass: PlayerClass.FairyElf,
  set: 13,
  level: 0,
  noHelm: true,
  scale: 1,
});

function placeArenaHerald(world: World): void {
  const x = 136;
  const y = 128;
  const attributeSystem = createAttributeSystem();
  attributeSystem.setValue('isFemale', 1);
  attributeSystem.setValue('isFlying', 0);
  world.add({
    worldIndex: world.mapIndex,
    transform: {
      pos: new Vector3(x, world.getTerrainHeight(x, y), y),
      rot: new Vector3(0, Math.PI / 4, 0),
      scale: 1,
    },
    modelFactory: ArenaHerald,
    monsterAnimation: { action: MonsterActionType.Stop1 },
    attributeSystem,
    visibility: { lastChecked: 0, state: 'hidden' },
    screenPosition: { worldOffsetZ: 2.5, x: 0, y: 0 },
    objectNameInWorld: 'Guardiã da MDx Arena',
  });
}

class DecorObject extends ModelObject {
  static Batchable = true;
  static File = '';

  async init(world: World) {
    this.load(await loadGLTF((this.constructor as typeof DecorObject).File, world));
  }
}

const decor = (file: string) =>
  class extends DecorObject {
    static File = file;
  };

function place(world: World, factory: typeof DecorObject, x: number, y: number, scale: number, turn: number, lift = 0): void {
  world.add({
    worldIndex: world.mapIndex,
    transform: {
      pos: new Vector3(x, world.getTerrainHeight(x, y) + lift, y),
      rot: new Vector3(0, turn, 0),
      scale,
    },
    modelFactory: factory,
    visibility: { lastChecked: 0, state: 'hidden' },
  });
}

function placeEmblem(world: World): void {
  const { x, y, width } = hasPvpSquare() ? SQUARE_EMBLEM : EMBLEM;
  const { scene } = world;
  const mesh = CreatePlane('mdxEmblem', { width, height: width / EMBLEM_RATIO }, scene);
  const material = new StandardMaterial('mdxEmblem', scene);
  const texture = new Texture('/backdrops/mdx-arena.svg', scene);
  texture.hasAlpha = true;
  material.diffuseTexture = texture;
  material.useAlphaFromDiffuseTexture = true;
  material.specularColor = Color3.Black();
  material.zOffset = -2;
  mesh.material = material;
  mesh.isPickable = false;
  mesh.position.set(x, world.getTerrainHeight(x, y) + 0.04, y);
  mesh.rotation.set(Math.PI / 2, -Math.PI / 4, 0);
  world.add({
    worldIndex: ENUM_WORLD.WD_0LORENCIA,
    onDispose: () => mesh.dispose(false, true),
  });
}

export function dressSquare(world: World): void {
  if (hasPvpSquare()) {
    place(world, decor('MDx/LorenciaPlaza.glb'), 141, 128, 1, 0, 0.025);
    placeArenaHerald(world);
  }
  if (isOn('lorenciaSquare') && !hasPvpSquare()) placeEmblem(world);
}
