import type { ItemRecord } from './item';

/**
 * Items of ours that wear another item's model (`Look`) and follow another's rules (`Like`). What is keyed by the
 * original's item numbers asks here first, so such an item is posed, carried and told as the one it copies.
 */

const key = (group: number, num: number) => group * 512 + num;
const copies = new Map<number, ItemRecord>();

/** Called by the registry for every item it takes in. */
export function noteLookAlike(item: ItemRecord): void {
  if (item.Look !== undefined) copies.set(key(item.Group, item.Index), item);
}

/** The number of the item whose model this one wears: its own for nearly all. */
export const lookNum = (group: number, num: number): number => copies.get(key(group, num))?.Look ?? num;

/** The number of the item whose rules this one follows: its own for nearly all. */
export const likeNum = (group: number, num: number): number => copies.get(key(group, num))?.Like ?? num;

/** The skin it is painted with, or null. */
export const skinOf = (group: number, num: number): number | null => copies.get(key(group, num))?.Skin ?? null;
