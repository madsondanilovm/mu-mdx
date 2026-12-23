import { observable, reaction, runInAction } from 'mobx';
import { Merchant } from '../npc_shop';
import type { InProcessApi } from '../_api/host';

const prices = observable.map<string, number>();
export function npcPrice(group: number, number: number): number | undefined {
  return prices.get(`${group}:${number}`);
}

export function installNpcPrices(api?: InProcessApi): void {
  if (!api) return;
  api.onPacket(bytes => {
    try {
      const rows: unknown = JSON.parse(new TextDecoder().decode(bytes));
      if (!Array.isArray(rows)) return;
      runInAction(() => {
        prices.clear();
        for (const row of rows) {
          if (Number.isInteger(row?.group) && Number.isInteger(row?.number) && Number.isInteger(row?.price) && row.price >= 0)
            prices.set(`${row.group}:${row.number}`, row.price);
        }
      });
    } catch { /* Ignore invalid frames. */ }
  });
  reaction(() => Merchant.npcShop, shop => {
    runInAction(() => prices.clear());
    if (shop) {
      try { api.sendPacket(new Uint8Array([1])); } catch { /* Disconnected. */ }
    }
  }, { fireImmediately: true });
}
