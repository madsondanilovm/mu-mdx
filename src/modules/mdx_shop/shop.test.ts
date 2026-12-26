import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { boughtItem, buildText, CHOICE, coinsFor, HIGH_LEVEL, inClass, inMasters, leftToday, MASTER_COINS, MOST_OPTIONS, needOf, parseProduct, PLAIN, receive, shop, shopItem } from './shop';

const FENRIR = ['13-37-0-gold-30', 'pets', 3800, 0, 127, 'limited', 1, 2, 2, 1];
const QUEST = ['14-23-1--0', 'quest', 0, 5, 0b0100111, '', 0, 1, 1, 1];

describe('MD Shop', () => {
  beforeEach(() => receive({ op: 'catalogue', part: 0, parts: 1, rows: [FENRIR, QUEST, ['vip-30', 'vip', 2000, 0, 127, 'new', 1, 0, 0, 1], ['broken']] }));

  it('reads what a product is from its id', () => {
    expect(shop.products).toHaveLength(3);
    expect(parseProduct(FENRIR)).toMatchObject({ group: 13, num: 37, variant: 'gold', days: 30, featured: true });
    expect(shopItem(shop.products[0])?.excellentFlags).toBe(4);
    expect(shopItem(shop.products[1])).toMatchObject({ group: 14, num: 23, lvl: 1 });
    expect(shopItem(shop.products[2])).toBeNull();
  });

  it('counts what is left today and knows the classes', () => {
    receive({ op: 'wallet', coins: 10, infinite: false, owner: false, vip: 0, taken: { '14-23-1--0': 3 } });
    expect(leftToday(shop.products[1])).toBe(2);
    expect(leftToday(shop.products[0])).toBeNull();
    expect(inClass(shop.products[1], 0)).toBe(true);
    expect(inClass(shop.products[1], 3)).toBe(false);
  });

  it('prices and writes the choices of a piece as the server does', () => {
    const sword = parseProduct(['0-3-0--0', 'weapons', 500, 0, 2, '', 0, 1, 3, 1, 100, 200, 200, 1, 2, 13, 1, 0, 1, 2])!;
    expect(sword).toMatchObject({ high: 100, luck: 200, exc: 200, master: 1, choice: CHOICE.excellent, top: 13, hasLuck: true });
    expect([PLAIN, { ...PLAIN, level: 9 }, { ...PLAIN, level: 10 }, { ...PLAIN, options: [1] }].map(b => needOf(sword, b))).toEqual([0, 0, 1, 2]);
    // Each level 100, luck and each option 200: the owner's rule.
    expect([1, 2, 13].map(level => coinsFor(sword, { ...PLAIN, level }) - 500)).toEqual([100, 200, 1300]);
    const build = { level: 13, luck: true, options: [3, 6] };
    expect([coinsFor(sword, build), buildText(build)]).toEqual([500 + 1300 + 600, '13le3e6']);
    expect(shopItem(sword, build)).toMatchObject({ lvl: 13, luck: true, excellentFlags: 0b100100 });
    expect([coinsFor(sword, PLAIN), buildText(PLAIN)]).toEqual([500, '']);
    expect(boughtItem(sword, '7l')).toMatchObject({ lvl: 7, luck: true });
    expect(boughtItem(sword, '13le3e6')).toMatchObject({ lvl: 13, excellentFlags: 0b100100 });
    const wing = (choice: number) => parseProduct(['12-36-0--0', 'wings', 10000, 0, 2, '', 0, 5, 3, 1, 100, 200, 200, 10, choice, 13, 1])!;
    for (const choice of [CHOICE.secondWing, CHOICE.thirdWing]) expect(shopItem(wing(choice), { level: 0, luck: false, options: [1, 2] })).toMatchObject({ wingOptions: 0b11 });
    const zen = parseProduct(['zen-500', 'zen', 1700, 0, 127, 'new', 0, 0, 0, 1])!;
    expect([zen.zen, zen.days, shopItem(zen)]).toEqual([500, 0, null]);
    const plugin = readFileSync('openmu/plugins/GameLogic/MdxShop/ShopBuild.cs', 'utf8');
    const catalogue = readFileSync('openmu/plugins/GameLogic/MdxShop/ShopCatalogue.cs', 'utf8');
    const constant = (text: string, name: string) => Number(new RegExp(`const int ${name} = (\\d+);`).exec(text)?.[1]);
    expect([constant(plugin, 'MostOptions'), constant(catalogue, 'HighLevel'), constant(catalogue, 'LevelPrice'), constant(catalogue, 'OptionPrice')]).toEqual([MOST_OPTIONS, HIGH_LEVEL, 100, 200]);
    expect(Object.keys(CHOICE)).toEqual(/enum ShopChoice\s*\{([^}]*)\}/.exec(plugin)![1].match(/\w+/g)!.map(name => name[0].toLowerCase() + name.slice(1)));
  });

  it('gives coins for Master Resets at the server\'s rate, and tells a price in them', () => {
    expect(Number(/MasterCoins = (\d+);/.exec(readFileSync('openmu/plugins/GameLogic/MdxShop/ShopStore.cs', 'utf8'))?.[1])).toBe(MASTER_COINS);
    receive({ op: 'wallet', coins: 0, rate: 1000 });
    expect([10, 1000, 1050].map(inMasters)).toEqual([0.1, 1, 1.1]);
    receive({ op: 'wallet', coins: 0, rate: 500 });
    expect(inMasters(1000)).toBe(2);
    receive({ op: 'wallet', coins: 0 });
    expect(shop.rate).toBe(MASTER_COINS);
  });

  it('waits for every part of the catalogue and takes a changed price in', () => {
    receive({ op: 'catalogue', part: 0, parts: 2, rows: [FENRIR] });
    expect(shop.products).toHaveLength(3);
    receive({ op: 'catalogue', part: 1, parts: 2, rows: [QUEST] });
    expect(shop.products).toHaveLength(2);
    receive({ op: 'changed', row: ['13-37-0-gold-30', 'pets', 10, 0, 127, '', 1, 2, 2, 1] });
    expect(shop.products[0].price).toBe(10);
  });
});
