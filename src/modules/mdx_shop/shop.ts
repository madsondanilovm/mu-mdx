import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { EventBus } from '@/core/eventBus';
import type { Item } from '@/ecs/world';
import type { InProcessApi } from '../_api/host';

export type ShopTag = '' | 'new' | 'promo' | 'limited' | 'best';
/** What a product offers to choose: nothing, a level and luck, or excellent (a second or third wing's own) options too. `ShopChoice` in ShopBuild.cs. */
export const CHOICE = { none: 0, plain: 1, excellent: 2, thirdWing: 3, secondWing: 4 } as const;
/** `price`: MD Coins, `NOT_FOR_COINS` where they do not buy it. `master`: Master Resets, 0 where they do not. */
export type ShopProduct = {
  id: string; category: string; price: number; daily: number; classes: number; tag: ShopTag;
  featured: boolean; width: number; height: number; onSale: boolean;
  group: number; num: number; level: number; variant: string; days: number;
  /** Millions of zen it hands over, 0 for anything else. */
  zen: number;
  /** On top of the price: each level, luck, each option. */
  high: number; luck: number; exc: number; master: number; choice: number; top: number; hasLuck: boolean;
  /** Master Resets one must have done before coins buy it: plain, from `HIGH_LEVEL` on, with an option. */
  needs: readonly [number, number, number];
};
/** A piece as ordered: its level, luck and the numbers of its excellent (a wing's own) options, `MOST_OPTIONS` at most. */
export type ShopBuild = { level: number; luck: boolean; options: readonly number[] };
export const PLAIN: ShopBuild = { level: 0, luck: false, options: [] };
/** `MostOptions` in ShopBuild.cs and `HighLevel` in ShopCatalogue.cs. */
export const MOST_OPTIONS = 2;
export const HIGH_LEVEL = 10;
export const NOT_FOR_COINS = -1;
export type ShopPurchase = { id: number; product: string; build?: string; price: number; masters?: boolean; at: number; delivered: boolean; until: number };
export type ShopCharge = { id: string; code: string; cents: number; coins: number; paid: boolean };
export type ShopChange = Pick<ShopProduct, 'price' | 'daily' | 'tag' | 'onSale' | 'high' | 'luck' | 'exc' | 'master'>;

/** What the server last said about a request; `error` empty is a success. */
export type ShopMessage = { what: string; error: string };

/** `MasterCoins` in ShopStore.cs, until the server says its own. */
export const MASTER_COINS = 1000;

const empty = () => ({
  ready: false,
  products: [] as ShopProduct[],
  packages: [] as [coins: number, bonus: number, cents: number][],
  pix: false,
  coins: 0,
  /** MD Coins for one Master Reset; the owner sets it. */
  rate: MASTER_COINS as number,
  infinite: false,
  owner: false,
  /** Sends MD Coins without having them: the owner, and a game master on his character. */
  gives: false,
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

/** `[id, category, price, daily, classes, tag, featured, width, height, onSale, high, luck, exc, master, choice, top, hasLuck, need, needTop, needOption]`, as `Row` in MdxShopPlugIn.cs writes it. */
export function parseProduct(row: unknown): ShopProduct | null {
  if (!Array.isArray(row) || typeof row[0] !== 'string' || typeof row[1] !== 'string') return null;
  const [id, category, price, daily, classes, tag, featured, width, height, onSale] = row as [string, string, number, number, number, ShopTag, number, number, number, number];
  if (![price, daily, classes].every(Number.isInteger)) return null;
  const [high, luck, exc, master, choice, top, hasLuck, ...needs] = Array.from({ length: 10 }, (_, i) => Number(row[10 + i]) || 0);
  const common = { zen: 0, id, category, price, daily, classes, tag, featured: !!featured, width, height, onSale: !!onSale, high, luck, exc, master, choice, top, hasLuck: !!hasLuck, needs: needs as [number, number, number] };
  const vip = /^vip-(\d+)$/.exec(id);
  if (vip) return { ...common, group: -1, num: -1, level: 0, variant: '', days: Number(vip[1]) };
  const zen = /^zen-(\d+)$/.exec(id);
  if (zen) return { ...common, group: -1, num: -1, level: 0, variant: '', days: 0, zen: Number(zen[1]) };
  const item = /^(\d+)-(\d+)-(\d+)-([a-z]*)-(\d+)$/.exec(id);
  if (!item) return null;
  return { ...common, group: Number(item[1]), num: Number(item[2]), level: Number(item[3]), variant: item[4], days: Number(item[5]) };
}

const isWing = (product: ShopProduct): boolean => product.choice === CHOICE.thirdWing || product.choice === CHOICE.secondWing;
/** Whether options can be picked for it. */
export const hasOptions = (product: ShopProduct): boolean => product.choice === CHOICE.excellent || isWing(product);

/** The item a product hands over, for its icon and description; null for VIP and zen. */
export function shopItem(product: ShopProduct, build: ShopBuild = PLAIN): Item | null {
  if (product.group < 0) return null;
  const bits = build.options.reduce((all, option) => all | (1 << (option - 1)), 0);
  const item: Item = { group: product.group, num: product.num, lvl: build.level || product.level, excellentFlags: FENRIR_FLAGS[product.variant] ?? 0 };
  if (product.choice === CHOICE.none) return item;
  return { ...item, luck: build.luck, hasSkill: true, ...(isWing(product) ? { wingOptions: bits } : { excellentFlags: bits }) };
}

/** MD Coins for one, as `CoinsFor` in ShopCatalogue.cs. */
export const coinsFor = (product: ShopProduct, build: ShopBuild): number =>
  product.price + build.level * product.high + (build.luck ? product.luck : 0) + build.options.length * product.exc;

/** As `NeedOf` in ShopCatalogue.cs. */
export const needOf = (product: ShopProduct, build: ShopBuild): number => product.needs[build.options.length ? 2 : build.level >= HIGH_LEVEL ? 1 : 0];

/** The order as ShopBuild.cs reads it, "13le3"; empty for the plain piece. */
export const buildText = (build: ShopBuild): string =>
  build.level || build.luck || build.options.length ? `${build.level}${build.luck ? 'l' : ''}${build.options.map(o => `e${o}`).join('')}` : '';

/** What was ordered, for a purchase's picture and name; `level` as it was ("7l" from before the choice). */
export function boughtItem(product: ShopProduct, text = ''): Item | null {
  const order = /^(\d+)(l?)((?:e\d)*)$/.exec(text);
  return shopItem(product, order ? { level: Number(order[1]), luck: !!order[2], options: [...order[3].matchAll(/\d/g)].map(Number) } : PLAIN);
}

/** Gear with options goes for Master Resets by the option, on the Master Reset page. */
export const byOption = (product: ShopProduct): boolean => product.choice === CHOICE.excellent || product.choice === CHOICE.thirdWing;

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
export const buy = (product: ShopProduct, count: number, build: ShopBuild = PLAIN): void =>
  ask({ op: 'buy', id: product.id, count, price: coinsFor(product, build), build: buildText(build) });
export const buyWithMasters = (product: ShopProduct, count: number): void => ask({ op: 'buy', id: product.id, count, price: product.master, pay: 'mr' });
export const changeProduct = (product: ShopProduct, change: ShopChange): void =>
  ask({ op: 'price', id: product.id, price: change.price, daily: change.daily, tag: change.tag, sale: change.onSale ? 1 : 0, high: change.high, luck: change.luck, exc: change.exc, mr: change.master });
/** Trades saved Master Resets of the character for MD Coins of the account. */
export const exchange = (count: number): void => ask({ op: 'exchange', count, rate: shop.rate });
export const changeRate = (coins: number): void => ask({ op: 'rate', coins });
/** What an amount of MD Coins is in Master Resets, to a tenth, never under it. */
export const inMasters = (coins: number): number => Math.ceil((coins / shop.rate) * 10) / 10;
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
        shop.rate = Number(answer.rate) || MASTER_COINS;
        shop.infinite = answer.infinite === true;
        shop.owner = answer.owner === true;
        shop.gives = answer.gives === true;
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
