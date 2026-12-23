import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { EventBus } from '@/core/eventBus';
import type { Item } from '@/ecs/world';
import type { InProcessApi } from '../_api/host';

export type ShopTag = '' | 'new' | 'promo' | 'limited' | 'best';
export type ShopProduct = {
  id: string; category: string; price: number; daily: number; classes: number; tag: ShopTag;
  featured: boolean; width: number; height: number; onSale: boolean;
  group: number; num: number; level: number; variant: string; days: number;
};
export type ShopPurchase = { id: number; product: string; price: number; at: number; delivered: boolean; until: number };
export type ShopCharge = { id: string; code: string; cents: number; coins: number; paid: boolean };
export type ShopChange = Pick<ShopProduct, 'price' | 'daily' | 'tag' | 'onSale'>;

/** What the server last said about a request; `error` empty is a success. */
export type ShopMessage = { what: string; error: string };

const empty = () => ({
  ready: false,
  products: [] as ShopProduct[],
  packages: [] as [coins: number, bonus: number, cents: number][],
  pix: false,
  coins: 0,
  infinite: false,
  owner: false,
  vip: 0,
  taken: {} as Record<string, number>,
  purchases: [] as ShopPurchase[],
  charge: null as ShopCharge | null,
  message: null as ShopMessage | null,
  busy: false,
});

export const shop = observable(empty(), { products: observable.ref, packages: observable.ref, taken: observable.ref, purchases: observable.ref });

/** The Fenrir's colour is an excellent option bit (`FENRIR_VARIANT`, itemTooltip.ts). */
const FENRIR_FLAGS: Record<string, number> = { black: 1, blue: 2, gold: 4 };
const BUSY_TIMEOUT = 20_000;

let api: InProcessApi | undefined;
let parts: ShopProduct[][] = [];
let busyTimer: ReturnType<typeof setTimeout> | undefined;

/** `[id, category, price, daily, classes, tag, featured, width, height, onSale]`, as `Row` in MdxShopPlugIn.cs writes it. */
export function parseProduct(row: unknown): ShopProduct | null {
  if (!Array.isArray(row) || typeof row[0] !== 'string' || typeof row[1] !== 'string') return null;
  const [id, category, price, daily, classes, tag, featured, width, height, onSale] = row as [string, string, number, number, number, ShopTag, number, number, number, number];
  if (![price, daily, classes].every(Number.isInteger)) return null;
  const common = { id, category, price, daily, classes, tag, featured: !!featured, width, height, onSale: !!onSale };
  const vip = /^vip-(\d+)$/.exec(id);
  if (vip) return { ...common, group: -1, num: -1, level: 0, variant: '', days: Number(vip[1]) };
  const item = /^(\d+)-(\d+)-(\d+)-([a-z]*)-(\d+)$/.exec(id);
  if (!item) return null;
  return { ...common, group: Number(item[1]), num: Number(item[2]), level: Number(item[3]), variant: item[4], days: Number(item[5]) };
}

/** The item a product hands over, for its icon and description; null for VIP. */
export function shopItem(product: ShopProduct): Item | null {
  if (product.group < 0) return null;
  return { group: product.group, num: product.num, lvl: product.level, excellentFlags: FENRIR_FLAGS[product.variant] ?? 0 };
}

/** How many of it the account may still take today; null where there is no limit. */
export function leftToday(product: ShopProduct): number | null {
  return product.daily > 0 ? Math.max(0, product.daily - (shop.taken[product.id] ?? 0)) : null;
}

export const inClass = (product: ShopProduct, family: number): boolean => (product.classes & (1 << family)) !== 0;

function setBusy(on: boolean): void {
  clearTimeout(busyTimer);
  if (on) busyTimer = setTimeout(() => runInAction(() => { shop.busy = false; }), BUSY_TIMEOUT);
  shop.busy = on;
}

function ask(data: object): void {
  if (!api) return;
  runInAction(() => { shop.message = null; setBusy(true); });
  try {
    api.sendPacket(new TextEncoder().encode(JSON.stringify(data)));
  } catch {
    runInAction(() => setBusy(false));
  }
}

export const openShop = (): void => ask(shop.ready ? { op: 'wallet' } : { op: 'open' });
export const loadPurchases = (): void => ask({ op: 'history' });
export const collect = (purchase: number): void => ask({ op: 'collect', purchase });
export const sendCoins = (to: string, amount: number): void => ask({ op: 'send', to, amount });
export const buy = (product: ShopProduct, count: number): void => ask({ op: 'buy', id: product.id, count, price: product.price });
export const changeProduct = (product: ShopProduct, change: ShopChange): void =>
  ask({ op: 'price', id: product.id, price: change.price, daily: change.daily, tag: change.tag, sale: change.onSale ? 1 : 0 });
export function payPackage(pack: number): void {
  runInAction(() => { shop.charge = null; });
  ask({ op: 'pix', pack });
}
export const closeCharge = (): void => runInAction(() => { shop.charge = null; });

type Answer = Record<string, unknown> & { op?: string };

/** Takes one answer of the server in. Exported for the tests. */
export function receive(answer: Answer): void {
  runInAction(() => {
    switch (answer.op) {
      case 'catalogue': {
        if (answer.part === 0) parts = [];
        parts[answer.part as number] = (answer.rows as unknown[]).map(parseProduct).filter(p => p !== null);
        if (parts.filter(Boolean).length === answer.parts) {
          shop.products = parts.flat();
          shop.ready = true;
        }
        break;
      }
      case 'packages':
        shop.packages = answer.rows as [number, number, number][];
        shop.pix = answer.pix === true;
        break;
      case 'wallet':
        shop.coins = Number(answer.coins) || 0;
        shop.infinite = answer.infinite === true;
        shop.owner = answer.owner === true;
        shop.vip = Number(answer.vip) || 0;
        shop.taken = (answer.taken as Record<string, number>) ?? {};
        break;
      case 'history':
        shop.purchases = answer.rows as ShopPurchase[];
        break;
      case 'changed': {
        const changed = parseProduct(answer.row);
        if (changed) shop.products = shop.products.map(p => (p.id === changed.id ? changed : p));
        break;
      }
      case 'pix':
        shop.charge = { id: String(answer.id), code: String(answer.code), cents: Number(answer.cents), coins: Number(answer.coins), paid: false };
        break;
      case 'paid':
        if (shop.charge && shop.charge.id === answer.id) shop.charge.paid = true;
        break;
      case 'result':
        setBusy(false);
        if (answer.what !== 'open' && answer.what !== 'wallet' && answer.what !== 'history') shop.message = { what: String(answer.what), error: String(answer.error) };
        else if (answer.error) shop.message = { what: '', error: String(answer.error) };
        break;
      default:
    }
  });
}

function reset(): void {
  parts = [];
  runInAction(() => { setBusy(false); Object.assign(shop, empty()); });
}

export function installShop(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(bytes => {
    try {
      receive(JSON.parse(new TextDecoder().decode(bytes)) as Answer);
    } catch { /* Ignore invalid frames. */ }
  });
  reaction(() => AppState.uiState, state => { if (state !== UIState.World) reset(); });
  EventBus.on('wsClosed', reset);
}
