import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { MuWindows } from '@/controllers/interface/windowManager';
import { EventBus } from '@/core/eventBus';
import type { InProcessApi } from '../_api/host';

export const STARTER_WINDOW = 'md_starter';
export const WELCOME_WINDOW = 'md_welcome';

export type KitPart = 'weapon' | 'armor' | 'shield' | 'ring' | 'pendant';
/** Which number of the six excellent options (1-6, OpenMU's order) each part gets. */
export type KitPicks = Partial<Record<KitPart, number>>;
type Piece = readonly [part: KitPart | 'arrows' | 'potions', group: number, num: number];

const set = (num: number, ...groups: number[]): Piece[] => groups.map(group => ['armor', group, num]);
const RING: Piece = ['ring', 13, 8];
const PENDANT_WIZARDRY: Piece = ['pendant', 13, 12];
const PENDANT_DAMAGE: Piece = ['pendant', 13, 13];
const SHIELD: Piece = ['shield', 6, 0];

/** By class family (class number >> 2): DW DK Elf MG DL Summoner RF. The server's `Kits` (StarterKitPlugIn.cs) decides; this draws it. */
export const KITS: readonly (readonly Piece[])[] = [
  [['weapon', 5, 0], ...set(2, 7, 8, 9, 10, 11), SHIELD, RING, PENDANT_WIZARDRY],
  [['weapon', 0, 1], ...set(0, 7, 8, 9, 10, 11), SHIELD, RING, PENDANT_DAMAGE],
  [['weapon', 4, 0], ['arrows', 4, 15], ...set(10, 7, 8, 9, 10, 11), RING, PENDANT_DAMAGE],
  [['weapon', 0, 1], ...set(0, 8, 9, 10, 11), SHIELD, RING, PENDANT_DAMAGE],
  [['weapon', 2, 8], ...set(5, 7, 8, 9, 10, 11), SHIELD, RING, PENDANT_DAMAGE],
  [['weapon', 5, 14], ...set(39, 7, 8, 9, 10, 11), RING, PENDANT_WIZARDRY],
  [['weapon', 0, 32], ...set(5, 7, 8, 9, 11), RING, PENDANT_DAMAGE],
];

/** For everybody: a full stack of large life and of large mana potions (`Potions` in the plugin). */
export const KIT_POTIONS: readonly Piece[] = [['potions', 14, 3], ['potions', 14, 6]];

/** `open`: the account still has its kit to take. `result`: what the server said about the last claim. */
export const starter = observable({ open: false, family: 0, result: '', busy: false });

let api: InProcessApi | undefined;

export const kitParts = (family: number): KitPart[] =>
  [...new Set((KITS[family] ?? []).map(piece => piece[0]))].filter((part): part is KitPart => part !== 'arrows' && part !== 'potions');

function send(data: object): void {
  try { api?.sendPacket(new TextEncoder().encode(JSON.stringify(data))); } catch { /* Disconnected. */ }
}

export function claimKit(picks: KitPicks): void {
  if (!starter.open || starter.busy) return;
  runInAction(() => { starter.busy = true; starter.result = ''; });
  send({ op: 'claim', ...picks });
}

/** Takes one answer of the server in. Exported for the tests. */
export function receive(answer: { open?: unknown; family?: unknown; result?: unknown }): void {
  if (typeof answer.open !== 'boolean' || !Number.isInteger(answer.family) || !KITS[answer.family as number]) return;
  runInAction(() => {
    starter.open = answer.open as boolean;
    starter.family = answer.family as number;
    starter.result = typeof answer.result === 'string' ? answer.result : '';
    starter.busy = false;
  });
  // Told as soon as the first character is in the world, and again at each entry until it is taken: first how the game works, then the kit.
  if (starter.open && !starter.result) MuWindows.setOpen(WELCOME_WINDOW, true);
}

/** The welcome was read: the kit is next. */
export function closeWelcome(): void {
  MuWindows.setOpen(WELCOME_WINDOW, false);
  if (starter.open) MuWindows.setOpen(STARTER_WINDOW, true);
}

function forget(): void {
  runInAction(() => { starter.open = false; starter.result = ''; starter.busy = false; });
  MuWindows.setOpen(STARTER_WINDOW, false);
  MuWindows.setOpen(WELCOME_WINDOW, false);
}

export function installStarter(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(bytes => {
    try { receive(JSON.parse(new TextDecoder().decode(bytes)) as object); } catch { /* Not ours. */ }
  });
  reaction(() => AppState.uiState, state => (state === UIState.World ? send({ op: 'state' }) : forget()), { fireImmediately: true });
  EventBus.on('wsClosed', forget);
}
