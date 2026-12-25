import { itemOptionTables, itemSetTables } from '@/controllers/assets';
import type { Item } from '@/ecs/world';
import { Hero } from '@/modules/hero';
import { deriveCharacterStats } from '@/modules/hero/characterStats';
import { HeroSkills, skills } from '@/modules/skills';
import { Social } from '@/modules/social/social';
import { skillDefinition } from '@versions/shared/skills/skillsDatabase';

/** What the character window works out for the hero, with `items` worn: his own, or his own with one swapped. */
export function heroDerivedStats(items: (Item | null)[], picked: { slot: number; item: Item } | null = null) {
  return deriveCharacterStats({
    charClass: Hero.charClass,
    level: Hero.level,
    strength: Hero.str,
    agility: Hero.agi,
    vitality: Hero.sta,
    energy: Hero.eng,
    leadership: Hero.leadership,
    items,
    sets: itemSetTables(),
    options: itemOptionTables(),
    masterLevel: skills.masterLevel,
    maxLife: Hero.maxHP,
    maxMana: Hero.maxMP,
    magicSkill: { number: HeroSkills.currentSkill, damage: skillDefinition(HeroSkills.currentSkill)?.damage ?? 0 },
    buffs: HeroSkills.buffs,
    partySize: Social.partyMembers.length,
    picked,
  });
}
