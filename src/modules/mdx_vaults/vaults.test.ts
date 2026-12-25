import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

import type { Item } from '@/ecs/world';
import { Hero } from '../hero';
import { Bag } from '../inventory';
import { StorageKind } from '../inventory/itemStorage';
import { Economy } from '../economy/economy';
import { installVaults, openVault, receive, vaults } from './vaults';

const jewel = (): Item => ({ group: 14, num: 13, lvl: 0 });
const armour = (): Item => ({ group: 8, num: 1, lvl: 0 });

beforeEach(() => {
  Hero.setInventoryExtensions(0);
  Hero.items.fill(null);
  receive({ vault: 1, vaults: 1 });
  Economy.reset();
});

describe('the vaults', () => {
  it('ask for another one only when there is one', () => {
    const sent: object[] = [];
    installVaults({ onPacket: () => () => {}, sendPacket: (bytes: Uint8Array) => sent.push(JSON.parse(new TextDecoder().decode(bytes)) as object) } as never);
    receive({ vault: 2, vaults: 3 });
    expect({ ...vaults }).toEqual({ count: 3, open: 2 });
    openVault(0);
    openVault(4);
    openVault(3);
    expect(sent).toEqual([{ open: 3 }]);
    receive({ vaults: 51, vault: -1 });
    expect({ ...vaults }).toEqual({ count: 3, open: 2 });
  });

  it('have a second sheet, and nothing goes across the two', () => {
    Economy.setVaultItems([{ slot: 239, item: jewel() }]);
    expect(Economy.vaultItems[239]).toMatchObject(jewel());
    // The first sheet is full but for its last two rows: a piece three high goes to the second.
    for (let slot = 0; slot < 13 * 8; slot++) Economy.vaultItems[slot] = jewel();
    expect(Bag.findFreeSquare(StorageKind.Vault, jewel())).toBe(104);
    expect(Bag.findFreeSquare(StorageKind.Vault, armour())).toBe(120);
  });
});

describe('the inventory expansions', () => {
  it('lengthen the bag and keep what is in it', () => {
    Hero.items[12] = jewel();
    receive({ extensions: 2 });
    expect([Hero.items.length, Hero.inventoryExtensions]).toEqual([140, 2]);
    expect(Hero.items[12]).toMatchObject(jewel());
    for (let slot = 12; slot < 12 + 6 * 8; slot++) Hero.items[slot] = jewel();
    expect(Bag.findFreeSquare(StorageKind.Inventory, jewel())).toBe(60);
    expect(Bag.findFreeSquare(StorageKind.Inventory, armour())).toBe(76);
    receive({ extensions: 5 });
    expect(Hero.inventoryExtensions).toBe(2);
  });
});
