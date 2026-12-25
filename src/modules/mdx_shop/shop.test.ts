import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { boughtItem, buildText, CHOICE, coinsFor, inClass, inMasters, leftToday, MASTER_COINS, needOf, parseProduct, PLAIN, receive, shop, shopItem } from './shop';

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
    const sword = parseProduct(['0-3-0--0', 'weapons', 500, 0, 2, '', 0, 1, 3, 1, 700, 100, 600, 1, 2, 13, 1, 0, 1, 2])!;
    expect(sword).toMatchObject({ high: 700, luck: 100, exc: 600, master: 1, choice: CHOICE.excellent, top: 13, hasLuck: true });
    expect([PLAIN, { ...PLAIN, high: true }, { ...PLAIN, option: 1 }].map(b => needOf(sword, b))).toEqual([0, 1, 2]);
    const build = { high: true, luck: true, option: 3 };
    expect([coinsFor(sword, build), buildText(sword, build)]).toEqual([1900, '13le3']);
    expect(shopItem(sword, build)).toMatchObject({ lvl: 13, luck: true, excellentFlags: 0b100 });
    expect([coinsFor(sword, { high: false, luck: false, option: 0 }), buildText(sword, { high: false, luck: false, option: 0 })]).toEqual([500, '']);
    expect(boughtItem(sword, '7l')).toMatchObject({ lvl: 7, luck: true });
    const wing = parseProduct(['12-36-0--0', 'wings', -1, 0, 2, '', 0, 5, 3, 1, 4000, 1000, 3000, 10, 3, 13, 1])!;
    expect(shopItem(wing, { high: false, luck: false, option: 2 })).toMatchObject({ wingOptions: 0b10 });
    const plugin = readFileSync('openmu/plugins/GameLogic/MdxShop/ShopBuild.cs', 'utf8');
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
