import { observable, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { clearCacheAndReload } from '@/controllers/assets/cacheReset';
export const updateNotice = observable({ build: '', notes: {} as Record<string, string[]>, dismissed: '' });

/**
 * A tab left open across a deploy keeps running the old build. Every build ships `build.json`
 * with its id (`vite.config.ts`); the page asks for it at start, every few minutes and on coming
 * back to the tab. On another build it clears the cache and reloads (`clearCacheAndReload`, the
 * Options button): at once while there is no game session (the server list, where a disconnect lands
 * too), else once the session ends: never from the login, the characters or the world. Readme: "Builds".
 */

const CHECK_EVERY_MS = 5 * 60_000;
/** The build a reload was made for, so a cache that keeps serving the old page never loops. */
const RELOADED_FOR = 'mu_reloaded_for_build';

export type BuildAction = 'none' | 'reload' | 'later';

export function buildAction(own: string, served: string | null, inSession: boolean, reloadedFor: string | null): BuildAction {
  if (!served || served === own || served === reloadedFor) return 'none';
  return inSession ? 'later' : 'reload';
}

async function servedBuild(): Promise<string | null> {
  try {
    const res = await fetch(`./build.json?t=${Date.now().toString(36)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const body = (await res.json()) as { build?: unknown };
    return typeof body.build === 'string' ? body.build : null;
  } catch {
    // Dev serves the page for any path; an older build has no file.
    return null;
  }
}

function reloadedFor(): string | null {
  try {
    return sessionStorage.getItem(RELOADED_FOR);
  } catch {
    return null;
  }
}

function reloadFor(build: string): void {
  try {
    sessionStorage.setItem(RELOADED_FOR, build);
  } catch {
    // Without storage the loop guard is gone; one reload per check still.
  }
  void clearCacheAndReload();
}

/** A game server session is up: from the login screen on. The server list has none. */
export const inGameSession = (state: UIState) => state !== UIState.Preloader && state !== UIState.Servers;

async function check(): Promise<void> {
  const served = await servedBuild();
  const own = typeof BUILD_ID === 'string' ? BUILD_ID : 'dev';
  const action = buildAction(own, served, inGameSession(AppState.uiState), reloadedFor());
  if (!served || action === 'none' || updateNotice.build === served) return;
  const notes: Record<string, string[]> = {};
  try {
    const response = await fetch('./release-notes.json', { cache: 'no-store' });
    const data = await response.json() as Record<string, unknown>;
    for (const [lang, list] of Object.entries(data)) {
      if (Array.isArray(list)) notes[lang] = list.filter((x): x is string => typeof x === 'string').slice(0, 20);
    }
  } catch { /* Release notes are optional. */ }
  runInAction(() => { updateNotice.build = served; updateNotice.notes = notes; });
}

/** Only an explicit player action may reload an active session. */
export function applyUpdate(): void {
  if (updateNotice.build) reloadFor(updateNotice.build);
}

/** Started once by `boot.tsx`. */
export function startBuildCheck(): void {
  void check();
  setInterval(() => void check(), CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void check();
  });
}
