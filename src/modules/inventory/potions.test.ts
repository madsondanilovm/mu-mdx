import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runInAction } from 'mobx';
import type { Item } from '@/ecs/world';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

/** The world's `autoManaPotion`, set per test. */
const world = vi.hoisted(() => ({ allows: true }));
vi.mock('../servers/serverManifest', async importOriginal => ({
  ...(await importOriginal<typeof import('../servers/serverManifest')>()),
  serverSetting: (key: string) => (key === 'autoManaPotion' ? world.allows : false),
}));

// Skills first: they keep the app import cycle in order (versions/shared/skills/readme.md).
await import('@versions/shared/skills/skillVisuals');
const { drinkWhenLow } = await import('./autoPotion');
const { POTION_PAUSE_MS, potionKind } = await import('./potions');
const { Bag } = await import('./state');
const { Hero } = await import('@/modules/hero');
const { Session } = await import('@/modules/session');
const { Ecs } = await import('@/ecs/current');
const { setGameOption } = await import('@/controllers/settings');

const [LIFE, MANA, SHIELD] = [20, 21, 22];
let sent: number[] = [];
let clock = Date.now();

beforeEach(() => {
  vi.useFakeTimers();
  // Each test later than the last: the bag remembers when a potion may go.
  vi.setSystemTime((clock += 60_000));
  sent = [];
  world.allows = true;
  vi.spyOn(Session, 'isOffline', 'get').mockReturnValue(false);
  vi.spyOn(Session, 'sendToGS').mockImplementation((buffer: DataView) => { sent.push(buffer.getUint8(3)); });
  runInAction(() => {
    Ecs.world = { playerEntity: {} } as unknown as typeof Ecs.world;
    Object.assign(Hero, { maxHP: 100, currentHP: 100, maxMP: 100, currentMP: 100, maxSD: 100, currentSD: 100 });
    for (const [slot, num] of [[LIFE, 3], [MANA, 6], [SHIELD, 37]]) Hero.items[slot] = { group: 14, num, durability: 250 } as Item;
  });
});

afterEach(() => {
  vi.advanceTimersByTime(5000);
  vi.restoreAllMocks();
  vi.useRealTimers();
  runInAction(() => { Ecs.world = null; Hero.items.fill(null); });
});

describe('potions', () => {
  it('of one kind wait for each other, once; another kind goes at once', () => {
    Bag.useItemHotkey(0);
    Bag.useItemHotkey(1);
    Bag.useItemHotkey(3);
    expect(sent).toEqual([LIFE, MANA, SHIELD]);
    for (let i = 0; i < 5; i++) Bag.useItemHotkey(0);
    // The server's answer to a use does not shorten its pause.
    Bag.useAnswered();
    Bag.useItemHotkey(0);
    expect(sent).toHaveLength(3);
    vi.advanceTimersByTime(POTION_PAUSE_MS);
    expect(sent).toEqual([LIFE, MANA, SHIELD, LIFE]);
    vi.advanceTimersByTime(5000);
    expect(sent).toHaveLength(4);
  });

  it('have the kinds of the server plugin', () => {
    const plugin = readFileSync('openmu/plugins/GameServer/MessageHandler/MdxConsumeItemHandler.cs', 'utf8');
    expect(plugin).toContain('<= 3 or (>= 38 and <= 40) => 0,');
    expect([0, 3, 40, 4, 6, 35, 37, 8, 13].map(num => potionKind({ group: 14, num }))).toEqual([0, 0, 0, 1, 1, 2, 2, null, null]);
    expect(potionKind({ group: 12, num: 3 })).toBeNull();
  });
});

describe('drinking by itself', () => {
  const low = () => runInAction(() => Object.assign(Hero, { currentHP: 40, currentMP: 10, currentSD: 10 }));

  it('takes what runs low, each at its pace', () => {
    drinkWhenLow();
    expect(sent).toEqual([]);
    low();
    drinkWhenLow();
    drinkWhenLow();
    expect(sent).toEqual([LIFE, MANA, SHIELD]);
    vi.advanceTimersByTime(POTION_PAUSE_MS);
    drinkWhenLow();
    expect(sent).toHaveLength(6);
  });

  it('does nothing in a shop, for a dead hero, with the option off or where the server does not allow it', () => {
    low();
    Bag.shopOpen = () => true;
    drinkWhenLow();
    Bag.shopOpen = null;
    setGameOption('autoPotion', false);
    drinkWhenLow();
    setGameOption('autoPotion', true);
    world.allows = false;
    drinkWhenLow();
    world.allows = true;
    runInAction(() => { Hero.currentHP = 0; });
    drinkWhenLow();
    expect(sent).toEqual([]);
  });
});
