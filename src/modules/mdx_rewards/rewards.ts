import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { EventBus } from '@/core/eventBus';
import type { InProcessApi } from '../_api/host';

export const rewardState = observable({ seconds: 0, daySeconds: 0, weekSeconds: 0, weekClaimed: false, periodsAvailable: false, result: '', ready: false });
/** MD Coins an hour online gives besides a Jewel of Bless: `HourCoins` in OnlineRewardPlugIn.cs. */
export const HOUR_COINS = 100;
export const HOUR = 3600;
export const WEEK_GOAL = 36000;
let api: InProcessApi | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function send(data: object): void {
  try { api?.sendPacket(encoder.encode(JSON.stringify(data))); } catch { /* Disconnected. */ }
}

export function claimReward(): void {
  if (!rewardState.ready || rewardState.seconds < HOUR) return;
  runInAction(() => { rewardState.result = ''; rewardState.ready = false; });
  send({ op: 'claim' });
}

export function claimWeeklyReward(): void {
  if (!rewardState.ready || !rewardState.periodsAvailable || rewardState.weekSeconds < WEEK_GOAL || rewardState.weekClaimed) return;
  runInAction(() => { rewardState.result = ''; rewardState.ready = false; });
  send({ op: 'claimWeekly' });
}

function stop(): void {
  if (timer) clearInterval(timer);
  timer = undefined;
  runInAction(() => {
    rewardState.seconds = 0; rewardState.daySeconds = 0; rewardState.weekSeconds = 0;
    rewardState.weekClaimed = false; rewardState.periodsAvailable = false;
    rewardState.result = ''; rewardState.ready = false;
  });
}

export function installRewards(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(bytes => {
    try {
      const data = JSON.parse(decoder.decode(bytes)) as { seconds?: number; daySeconds?: number; weekSeconds?: number; weekClaimed?: boolean; result?: string };
      if (!Number.isInteger(data.seconds) || data.seconds! < 0 || data.seconds! > 3600) return;
      runInAction(() => {
        rewardState.seconds = data.seconds!;
        rewardState.periodsAvailable = Number.isInteger(data.daySeconds) && data.daySeconds! >= 0 &&
          Number.isInteger(data.weekSeconds) && data.weekSeconds! >= 0 && typeof data.weekClaimed === 'boolean';
        if (rewardState.periodsAvailable) {
          rewardState.daySeconds = data.daySeconds!;
          rewardState.weekSeconds = data.weekSeconds!;
          rewardState.weekClaimed = data.weekClaimed!;
        }
        if (data.result) rewardState.result = data.result;
        rewardState.ready = true;
      });
    } catch { /* Ignore invalid frames. */ }
  });
  const start = () => {
    stop();
    send({ op: 'pulse' });
    timer = setInterval(() => send({ op: 'pulse' }), 30000);
  };
  reaction(() => AppState.uiState, state => state === UIState.World ? start() : stop(), { fireImmediately: true });
  EventBus.on('wsClosed', stop);
}
