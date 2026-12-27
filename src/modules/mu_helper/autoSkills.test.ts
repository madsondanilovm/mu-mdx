import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runInAction } from 'mobx';
import type { Entity, World } from '../../ecs/world';

const on = vi.hoisted(() => ({ auto: true }));
vi.mock('../module', () => ({ moduleOn: () => true }));
vi.mock('../servers/serverManifest', async importOriginal => ({
  ...(await importOriginal<object>()),
  serverSetting: (key: string) => key === 'muHelperAuto' && on.auto,
}));

vi.stubGlobal('location', { search: '', hostname: 'localhost', href: 'http://localhost/' });
vi.resetModules();
await (await import('../../version')).loadGameVersion('season6');
const { updateMuHelperLoop } = await import('./loop');
const { MuHelper, MuHelperState } = await import('./state');
const { defaultMuHelperConfig, encodeMuHelperConfig } = await import('./config');
const { learnedForm } = await import('./autoSkills');
const { HeroSkills } = await import('../skills');
const { Hero } = await import('../hero');
const { Session } = await import('../session');
const { CharacterClassNumber: C } = await import('../../core/types');

const BOW = { group: 4, num: 0, durability: 100 };
const ARROWS = { group: 4, num: 15, durability: 100 };

function monster(x: number, z: number, netId: number): Entity {
  return { netId, npcType: 3, worldIndex: 0, transform: { pos: { x, y: 0, z } } } as unknown as Entity;
}

function hunt(monsters: Entity[], hands: object = {}): World {
  return {
    playerEntity: {
      netId: 1, localPlayer: true, transform: { pos: { x: 10, y: 0, z: 10 } }, attributeSystem: { isAboveZero: () => false },
      buffs: new Set<number>(), playerMoveTo: { point: { x: 0, y: 0 } }, charAppearance: { leftHand: null, rightHand: null, ...hands },
    },
    mapIndex: 0, castRequest: null, pickupTarget: null, attackTarget: null, getTerrainFlag: () => 0,
    netObjsQuery: { entities: monsters }, playersQuery: { entities: [] },
  } as unknown as World;
}

const learn = (...numbers: number[]) => HeroSkills.setSkillList(numbers.map((number, index) => ({ index, number, level: 0 })));

/** One tick of a helper just switched on: the skill cast, 'weapon' for a plain swing, or nothing. */
function tick(world: World): number | 'weapon' | null {
  runInAction(() => (MuHelper.active = true));
  updateMuHelperLoop(world, 0.3);
  if (world.castRequest) return HeroSkills.currentSkill;
  return world.attackTarget ? 'weapon' : null;
}

function off(world: World): void {
  runInAction(() => (MuHelper.active = false));
  updateMuHelperLoop(world, 0.3);
}

const one = () => [monster(12, 10, 5)];
const pack = () => [monster(12, 10, 5), monster(12, 11, 6), monster(11, 12, 7)];

beforeEach(() => {
  on.auto = true;
  runInAction(() => {
    Session.isOffline = true;
    MuHelperState.config = defaultMuHelperConfig();
    Object.assign(Hero, { level: 400, str: 500, agi: 500, eng: 500, currentHP: 1000, maxHP: 1000, currentMP: 5000, maxMP: 5000, currentAG: 5000, maxAG: 5000, tileFlag: 0 });
  });
  off(hunt([]));
});

describe('a helper nobody set up', () => {
  // class, skills learned, against a pack, against one, hands
  const CASES: [string, number, number[], number, number, object?][] = [
    ['Dark Wizard', C.DarkWizard, [17, 4, 3], 3, 3],
    ['Soul Master', C.SoulMaster, [17, 3, 9, 38], 9, 3],
    ['Blade Knight', C.BladeKnight, [41, 42, 43], 42, 43],
    ['Muse Elf', C.MuseElf, [52, 51, 235], 235, 51, { leftHand: ARROWS, rightHand: BOW }],
    ['strength Magic Gladiator', C.MagicGladiator, [41, 55, 9], 55, 55],
    ['Dark Lord', C.DarkLord, [60, 61, 78], 78, 61],
    ['Summoner', C.Summoner, [214, 215, 2], 215, 214],
    ['Rage Fighter', C.RageFighter, [262, 264], 264, 262],
  ];

  it.each(CASES)('hunts with a %s', (_, charClass, learned, many, single, hands) => {
    runInAction(() => (Hero.charClass = charClass));
    learn(...learned);
    for (const [monsters, skill] of [[pack(), many], [one(), single]] as const) {
      const world = hunt(monsters, hands);
      expect(tick(world)).toBe(skill);
      off(world);
    }
  });

  it('casts magic with an energy Magic Gladiator', () => {
    runInAction(() => Object.assign(Hero, { charClass: C.MagicGladiator, eng: 3000 }));
    learn(41, 55, 9, 3);
    expect(tick(hunt(pack()))).toBe(9);
  });

  it('swings the weapon with no skill, no mana or no bow', () => {
    runInAction(() => (Hero.charClass = C.DarkKnight));
    learn();
    expect(tick(hunt(one()))).toBe('weapon');
    off(hunt([]));

    runInAction(() => Object.assign(Hero, { charClass: C.SoulMaster, currentMP: 0 }));
    learn(9, 3);
    expect(tick(hunt(pack()))).toBe('weapon');
    off(hunt([]));

    runInAction(() => Object.assign(Hero, { charClass: C.MuseElf, currentMP: 5000 }));
    learn(52);
    expect(tick(hunt(one()))).toBe('weapon');
  });

  it('stands still, as the original, where the server does not allow it', () => {
    on.auto = false;
    runInAction(() => (Hero.charClass = C.SoulMaster));
    learn(9, 3);
    expect(tick(hunt(pack()))).toBeNull();
  });

  it('keeps its own buffs up, once each', () => {
    runInAction(() => (Hero.charClass = C.SoulMaster));
    learn(16, 9);
    const world = hunt(pack());
    expect(tick(world)).toBe(16);
    world.castRequest = null;
    expect(tick(world)).toBe(9); // no effect came back: the hunt goes on all the same
  });
});

describe('a helper the player set up', () => {
  it('casts the master skill that took the place of the chosen one', () => {
    runInAction(() => (Hero.charClass = C.BladeMaster));
    learn(330, 43);
    expect(learnedForm(41)).toBe(330);
    MuHelperState.config.skills = [41, 0, 0];
    expect(tick(hunt(one()))).toBe(330);
  });

  it('forgets the settings of the character before', () => {
    MuHelper.setMuHelperConfig(encodeMuHelperConfig({ ...defaultMuHelperConfig(), skills: [9, 0, 0] }));
    updateMuHelperLoop(hunt([]), 0.1);
    expect(MuHelperState.config.skills[0]).toBe(9);
    MuHelper.stop();
    expect(MuHelperState.config.skills[0]).toBe(0);
    expect(MuHelperState.config.pickZen).toBe(true);
  });

  it('leaves a monster it cannot get to and goes for the next', () => {
    runInAction(() => (Hero.charClass = C.DarkKnight));
    learn();
    const [near, far] = [monster(13, 10, 5), monster(10, 16, 6)];
    const world = hunt([near, far]);
    tick(world);
    expect(world.attackTarget).toBe(near);
    for (let i = 0; i < 14; i++) tick(world);
    expect(world.attackTarget).toBe(far);
  });
});
