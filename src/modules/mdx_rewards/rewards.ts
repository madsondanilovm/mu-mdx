import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { EventBus } from '@/core/eventBus';
import type { InProcessApi } from '../_api/host';

export const rewardState = observable({ seconds: 0, result: '', ready: false });
export type RewardChoice = 'bless' | 'chaos' | 'life' | 'feather';
let api: InProcessApi | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function send(data: object): void {
  try { api?.sendPacket(encoder.encode(JSON.stringify(data))); } catch { /* Disconnected. */ }
}

export function claimReward(choice: RewardChoice): void {
  if (!rewardState.ready || rewardState.seconds < 3600) return;
  runInAction(() => { rewardState.result = ''; rewardState.ready = false; });
  send({ op: 'claim', choice });
}

function stop(): void {
  if (timer) clearInterval(timer);
  timer = undefined;
  runInAction(() => { rewardState.seconds = 0; rewardState.result = ''; rewardState.ready = false; });
}

export function installRewards(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(bytes => {
    try {
      const data = JSON.parse(decoder.decode(bytes)) as { seconds?: number; result?: string };
      if (!Number.isInteger(data.seconds) || data.seconds! < 0 || data.seconds! > 3600) return;
      runInAction(() => {
        rewardState.seconds = data.seconds!;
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
