import { isOn } from '@/controllers/fidelity';

/** December 1 to January 6, on the player's own calendar. */
export function inChristmas(date: Date): boolean {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

/** Read once: the snow sets ask every frame. */
const IN_SEASON = inChristmas(new Date());

/** Whether Lorencia is dressed for Christmas now (`lorenciaChristmas`). */
export const christmasSeason = (): boolean => isOn('lorenciaChristmas') && IN_SEASON;
