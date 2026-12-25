import type { Item } from '@/ecs/world';

/** Potions that wait for each other: 0 life (the complex ones too), 1 mana, 2 shield; null for anything else. `KindOf` in MdxConsumeItemHandler.cs. */
export function potionKind(item: Pick<Item, 'group' | 'num'> | null | undefined): 0 | 1 | 2 | null {
  if (item?.group !== 14) return null;
  const { num } = item;
  if (num <= 3 || (num >= 38 && num <= 40)) return 0;
  if (num <= 6) return 1;
  return num >= 35 && num <= 37 ? 2 : null;
}

/** The server takes one of a kind each half second (`CooldownTime`); a little more, for packets that catch each other up. */
export const POTION_PAUSE_MS = 540;
