import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { Economy } from '../economy/economy';
import { Hero } from '../hero';
import type { InProcessApi } from '../_api/host';

/** `Vaults.Most` in openmu/plugins/GameLogic/MdxVault/Vaults.cs. */
export const MOST_VAULTS = 50;
/** `MaximumNumberOfExtensions`: times an inventory grows. */
export const MOST_EXTENSIONS = 4;

/** `count`: the account's vaults. `open`: the number of the one on the screen. */
export const vaults = observable({ count: 1, open: 1 });

let api: InProcessApi | undefined;

function send(data: object): void {
  try { api?.sendPacket(new TextEncoder().encode(JSON.stringify(data))); } catch { /* Disconnected. */ }
}

/** `/bau <number>`, from the window's arrows. */
export function openVault(number: number): void {
  if (number < 1 || number > vaults.count || (Economy.vaultOpen && number === vaults.open)) return;
  send({ open: number });
}

/** Takes one answer of the server in: it comes before the vault it is about. Exported for the tests. */
export function receive(answer: { vault?: unknown; vaults?: unknown; extensions?: unknown }): void {
  const whole = (value: unknown, most: number): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= most;
  runInAction(() => {
    if (whole(answer.vaults, MOST_VAULTS)) vaults.count = Math.max(1, answer.vaults);
    if (whole(answer.vault, MOST_VAULTS)) vaults.open = Math.max(1, answer.vault);
  });
  if (whole(answer.extensions, MOST_EXTENSIONS)) Hero.setInventoryExtensions(answer.extensions);
}

export function installVaults(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(bytes => {
    try { receive(JSON.parse(new TextDecoder().decode(bytes)) as object); } catch { /* Not ours. */ }
  });
  reaction(() => AppState.uiState, state => {
    if (state === UIState.World) send({ state: 1 });
    else runInAction(() => { vaults.count = 1; vaults.open = 1; });
  }, { fireImmediately: true });
}
