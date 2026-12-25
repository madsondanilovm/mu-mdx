import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { MuWindows } from '@/controllers/interface/windowManager';
import { EventBus } from '@/core/eventBus';
import type { InProcessApi } from '../_api/host';

/** The server's rules (`MasterResetPlugIn.cs`, the wings' first price ShopCatalogue.cs), for what the page says before it has answered; `master.test.ts` compares them. */
export const MASTER_RESET = { zen: 1_000_000_000, options: 3, wings: 10, power: 50 } as const;

/** "1" to "6": the excellent option (a wing's own, to "4") of that number. */
export type RewardOption = '1' | '2' | '3' | '4' | '5' | '6' | 'luck';
/** `price`: Master Resets for each option, for a third wing (`wing`) whatever it carries. */
export type Reward = { id: string; group: number; num: number; classes: number; level: number; wing: boolean; luck: boolean; price: number };

const empty = () => ({
  ready: false,
  done: 0,
  available: 0,
  resets: 0,
  need: 50,
  level: 400,
  zen: MASTER_RESET.zen as number,
  /** What a Master Reset still lacks: resets, level, zen, pk or busy; empty when nothing. */
  missing: 'resets',
  result: '',
  busy: false,
  rewards: [] as Reward[],
  /** The MD Shop is to open on this page. */
  wanted: false,
  /** The reward the page is to show first. */
  wantedItem: null as string | null,
});

export const master = observable(empty(), { rewards: observable.ref });

let api: InProcessApi | undefined;

export const costOf = (reward: Reward, options: number): number => reward.price * (reward.wing ? 1 : Math.max(1, options));

function send(data: object, busy = false): void {
  runInAction(() => { master.busy = busy; if (busy) master.result = ''; });
  try { api?.sendPacket(new TextEncoder().encode(JSON.stringify(data))); } catch { runInAction(() => { master.busy = false; }); }
}

export function loadMaster(): void {
  send({ op: 'state' });
  // Always: the owner may have changed a price.
  send({ op: 'list' });
}
export const doMasterReset = (): void => send({ op: 'reset' }, true);
export const claimReward = (reward: Reward, options: readonly RewardOption[]): void => send({ op: 'claim', item: reward.id, options, cost: costOf(reward, options.length) }, true);

export function showMasterPage(item: string | null = null): void {
  runInAction(() => { master.wanted = true; master.wantedItem = item; });
  MuWindows.setOpen('md_shop', true);
}

/** Takes one answer of the server in. Exported for the tests. */
export function receive(answer: Record<string, unknown>): void {
  runInAction(() => {
    if (answer.op === 'list' && Array.isArray(answer.rows)) {
      master.rewards = (answer.rows as number[][]).filter(row => Array.isArray(row) && row.length === 7 && row.every(Number.isInteger))
        .map(([group, num, classes, level, wing, luck, price]) => ({ id: `${group}-${num}`, group, num, classes, level, wing: wing === 1, luck: luck === 1, price }));
      return;
    }
    if (answer.op !== 'state' && answer.op !== 'result') return;
    master.busy = false;
    master.result = String(answer.result ?? '');
    if (answer.op === 'result') return;
    for (const key of ['done', 'available', 'resets', 'need', 'level', 'zen'] as const) master[key] = Number(answer[key]) || 0;
    master.missing = String(answer.missing ?? '');
    master.ready = true;
  });
}

function reset(): void {
  runInAction(() => Object.assign(master, empty()));
}

export function installMaster(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(bytes => {
    try { receive(JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>); } catch { /* Not ours. */ }
  });
  reaction(() => AppState.uiState, state => { if (state !== UIState.World) reset(); });
  EventBus.on('wsClosed', reset);
}
