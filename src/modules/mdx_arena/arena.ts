import { observable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import type { InProcessApi } from '../_api/host';

export const ARENA_WINDOW = 'md_arena';

export type ArenaRow = { name: string; charClass: number; points: number; wins: number; losses: number; best: number };

/** The league one's points are in, named after MU's jewels (their own names in every language), the lowest first. */
export const TIERS = [
  { from: 0, name: 'Chaos', group: 12, num: 15, color: '#e0a35c' },
  { from: 1000, name: 'Bless', group: 14, num: 13, color: '#b9a7ff' },
  { from: 1100, name: 'Soul', group: 14, num: 14, color: '#ff7f9f' },
  { from: 1250, name: 'Life', group: 14, num: 16, color: '#ffb44f' },
  { from: 1450, name: 'Creation', group: 14, num: 22, color: '#ffb3a0' },
  { from: 1700, name: 'Guardian', group: 14, num: 31, color: '#58d0c4' },
  { from: 2000, name: 'Harmony', group: 14, num: 41, color: '#dfe9f5' },
] as const;

export const tierOf = (points: number): (typeof TIERS)[number] => TIERS.findLast(tier => points >= tier.from) ?? TIERS[0];

export const arena = observable({
  ready: false,
  fighting: 0,
  champion: '',
  /** 0 for one who has not won this month. */
  place: 0,
  points: 1000,
  wins: 0,
  losses: 0,
  streak: 0,
  best: 0,
  top: [] as ArenaRow[],
}, { top: observable.ref });

let api: InProcessApi | undefined;

function send(op: string): void {
  try { api?.sendPacket(new TextEncoder().encode(JSON.stringify({ op }))); } catch { /* Disconnected. */ }
}

export const enterArena = (): void => send('enter');
export const loadRanking = (): void => send('rank');

const isRow = (row: unknown): row is [string, number, number, number, number, number] =>
  Array.isArray(row) && row.length === 6 && typeof row[0] === 'string' && row.slice(1).every(Number.isInteger);

/** Takes one message of the server in. Exported for the tests. */
export function receive(message: Record<string, unknown>): void {
  switch (message.op) {
    case 'busy':
      addNotification(t('arena.busy'));
      return;
    case 'king':
      addNotification(t('arena.king', { name: String(message.name) }));
      return;
    case 'win': {
      const winner = String(message.winner);
      addNotification(t('arena.win', { winner, loser: String(message.loser), points: Number(message.gain) || 0 }));
      if (Number(message.streak) > 0) addNotification(t('arena.spree', { name: winner, count: Number(message.streak) }));
      return;
    }
    case 'rank': {
      if (!Array.isArray(message.top) || !Array.isArray(message.me)) return;
      const [place, points, wins, losses, streak, best] = message.me.map(value => Number(value) || 0);
      const top = message.top.filter(isRow).map(([name, charClass, p, w, l, b]) => ({ name, charClass, points: p, wins: w, losses: l, best: b }));
      runInAction(() => Object.assign(arena, {
        ready: true, fighting: Number(message.fighting) || 0, champion: String(message.champion ?? ''), place, points, wins, losses, streak, best, top,
      }));
    }
  }
}

export function installArena(moduleApi?: InProcessApi): void {
  api = moduleApi;
  api?.onPacket(bytes => {
    try { receive(JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>); } catch { /* Not ours. */ }
  });
}
