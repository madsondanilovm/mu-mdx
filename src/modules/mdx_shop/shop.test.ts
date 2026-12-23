import { beforeEach, describe, expect, it } from 'vitest';
import { inClass, leftToday, parseProduct, receive, shop, shopItem } from './shop';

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

  it('waits for every part of the catalogue and takes a changed price in', () => {
    receive({ op: 'catalogue', part: 0, parts: 2, rows: [FENRIR] });
    expect(shop.products).toHaveLength(3);
    receive({ op: 'catalogue', part: 1, parts: 2, rows: [QUEST] });
    expect(shop.products).toHaveLength(2);
    receive({ op: 'changed', row: ['13-37-0-gold-30', 'pets', 10, 0, 127, '', 1, 2, 2, 1] });
    expect(shop.products[0].price).toBe(10);
  });
});
