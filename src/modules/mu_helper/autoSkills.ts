import { combat } from '@/controllers/combat';
import type { Hands } from '@/controllers/combat/weaponRange';
import { MASTER_REPLACES, masterRoot } from '@versions/shared/skills/skillsDatabase';
import { BaseClass, getBaseClass } from '../hero/characterStats';
import { Hero } from '../hero';
import { HeroSkills, skills } from '../skills';

/**
 * What the helper casts in a slot the player left empty (ours, where the world's `server.json` sets
 * `muHelperAuto`): each class's skills by their base number, best first. Skills that need a pet, a
 * guild or a held button (Nova, Earthshake, Electric Spike, Plasma Storm) are left to the player.
 */
interface ClassSkills {
  /** With two monsters or more around the target. */
  many: readonly number[];
  one: readonly number[];
}

const WIZARD: ClassSkills = { many: [9, 39, 38, 14, 10, 8, 5, 13, 12], one: [3, 2, 7, 1, 11, 4, 17] };
const FORCE_MG: ClassSkills = { many: [236, 55, 41, 56], one: [22, 23, 20, 21, 19] };
const MAGIC_MG: ClassSkills = { many: [237, 9, 14, 10, 8, 5, 13, 12], one: [3, 2, 7, 1, 11, 4, 17] };

const BY_CLASS: Readonly<Record<number, ClassSkills>> = {
  [BaseClass.Wizard]: WIZARD,
  [BaseClass.Knight]: { many: [232, 42, 41], one: [43, 22, 23, 20, 21, 19] },
  [BaseClass.Elf]: { many: [235, 24, 52], one: [51, 24, 52] },
  [BaseClass.DarkLord]: { many: [238, 78, 61, 66, 60], one: [61, 66, 60, 22, 23, 20, 21, 19] },
  [BaseClass.Summoner]: { many: [215, 230, 225, 224, 223, 214], one: [214, 2, 7, 11, 4] },
  [BaseClass.RageFighter]: { many: [264, 263, 265, 270], one: [262, 261, 260, 19] },
};

/** The buffs of each class that only help; Berserker costs life and defense, so it is the player's choice. */
const BUFFS: Readonly<Record<number, readonly number[]>> = {
  [BaseClass.Wizard]: [16, 233],
  [BaseClass.Knight]: [48],
  [BaseClass.Elf]: [27, 28, 77],
  [BaseClass.DarkLord]: [64],
  [BaseClass.Summoner]: [217],
  [BaseClass.RageFighter]: [266, 267, 268],
};

function depth(num: number): number {
  let steps = 0;
  for (let n = num; MASTER_REPLACES[n] !== undefined; n = MASTER_REPLACES[n]) steps++;
  return steps;
}

/**
 * The learned skill a chosen one goes out as: itself, or the master skill that took its place
 * (Twisting Slash Strengthener for a saved Twisting Slash). 0 when the hero has neither.
 */
export function learnedForm(num: number): number {
  if (num <= 0) return 0;
  const root = masterRoot(num);
  let best = 0;
  let bestDepth = -1;
  for (const { number } of HeroSkills.skills) {
    if (masterRoot(number) !== root) continue;
    const d = depth(number);
    if (d > bestDepth) [best, bestDepth] = [number, d];
  }
  return best;
}

function castable(root: number, hands: Hands): number {
  const num = learnedForm(root);
  if (!num || !skills.canUse(num)) return 0;
  return combat.checksArrows(num) && !combat.equippedLauncher(hands) ? 0 : num;
}

function classSkills(): ClassSkills | undefined {
  const base = getBaseClass(Hero.charClass);
  if (base !== BaseClass.MagicGladiator) return BY_CLASS[base];
  const [first, second] = Hero.eng > Hero.str ? [MAGIC_MG, FORCE_MG] : [FORCE_MG, MAGIC_MG];
  return { many: first.many.concat(second.many), one: first.one.concat(second.one) };
}

/** The class's best skill the hero can cast right now, or 0: then the helper swings the weapon. */
export function autoAttackSkill(around: number, hands: Hands): number {
  const list = classSkills();
  if (!list) return 0;
  for (const roots of around >= 2 ? [list.many, list.one] : [list.one, list.many]) {
    for (const root of roots) {
      const num = castable(root, hands);
      if (num) return num;
    }
  }
  return 0;
}

/** The class's own buffs the hero has learned. */
export function autoBuffs(): number[] {
  return (BUFFS[getBaseClass(Hero.charClass)] ?? []).map(learnedForm).filter(num => num > 0);
}
