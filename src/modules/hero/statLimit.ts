import { StatType } from './characterStats';
import { Hero } from './state';

/** The most points a player may put in a stat: `Most` in openmu/plugins/GameLogic/MdxStatLimitPlugIn.cs. Game masters have no such end. */
export const MOST_POINTS = 32000;

const FIELDS = { [StatType.Strength]: 'str', [StatType.Agility]: 'agi', [StatType.Vitality]: 'sta', [StatType.Energy]: 'eng', [StatType.Leadership]: 'leadership' } as const;

/** How many points still go into it. */
export const roomFor = (stat: StatType): number => (Hero.isGameMaster ? Infinity : Math.max(0, MOST_POINTS - Hero[FIELDS[stat]]));

/** What went over the end is free again, as the server has it. */
export function limitStats(): void {
  if (Hero.isGameMaster) return;
  for (const field of Object.values(FIELDS)) {
    const over = Hero[field] - MOST_POINTS;
    if (over <= 0) continue;
    Hero[field] = MOST_POINTS;
    Hero.points += over;
  }
}
