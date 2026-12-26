import { Ecs } from '@/ecs/current';
import { GameOptions } from '@/controllers/settings';
import { Hero } from '@/modules/hero';
import { serverSetting } from '../servers/serverManifest';
import { findHotkeyItem, UNBOUND_HOTKEY } from './itemHotkeys';
import { Bag } from './state';

const CHECK_MS = 200;

/** What is watched: its potion kind (`potionKind`), the key whose potion it drinks (Q, W, R unbound) and under what share of the bar. */
const WATCHED: readonly { kind: number; key: number; under: number; share: () => number }[] = [
  { kind: 0, key: 0, under: 0.5, share: () => Hero.hpPercent },
  { kind: 1, key: 1, under: 0.2, share: () => Hero.mpPercent },
  { kind: 2, key: 3, under: 0.3, share: () => (Hero.maxSD > 0 ? Hero.currentSD / Hero.maxSD : 1) },
];

/** One look at the bars. Exported for the tests. */
export function drinkWhenLow(): void {
  if (!Ecs.world?.playerEntity || Hero.currentHP <= 0 || !GameOptions.autoPotion || !serverSetting('autoManaPotion')) return;
  // Drinking closes a shop, a vault or a trade: never by itself.
  if (Bag.shopOpen?.() || Bag.grids?.storageOpen()) return;
  for (const { kind, key, under, share } of WATCHED) {
    if (share() >= under || !Bag.potionReady(kind)) continue;
    const slot = findHotkeyItem(Hero.items, key, UNBOUND_HOTKEY);
    if (slot >= 0) Bag.consumeItemRequest(slot);
  }
}

/**
 * Ours, where the world's `server.json` sets `autoManaPotion` and the player's option is on: low life, mana or shield
 * drinks the potion its key would, through the same request. The original never drinks by itself. Readme: "Automatic potions".
 */
export function installAutoPotion(): void {
  setInterval(drinkWhenLow, CHECK_MS);
}
