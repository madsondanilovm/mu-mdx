import type { Item } from '@/ecs/world';

/** What a right click in the bag uses up: the potions, and ours (the energy drink 15/120, the expansions 14/162 and 14/163). */
export function isConsumable(item: Item): boolean {
  if (item.group === 15) return item.num === 120;
  if (item.group !== 14) return false;
  const n = item.num;
  return (n >= 0 && n <= 10) || (n >= 35 && n <= 40) || n === 162 || n === 163;
}
