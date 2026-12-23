/**
 * Bootstrap: resolve the game version, then boot the app.
 *
 * The version comes from the active server profile's tag (the persisted
 * selection; `versionIdForTag` defaults to season6), its body from a
 * dynamic import (versions/registry.ts) - one build carries every version,
 * the page loads one. The awaits are the async boundary: `app/boot.tsx` and the
 * whole app graph behind it read `gameVersion` at module scope, so they are
 * imported only after it is assigned.
 */
import { ServerConfig } from '../modules/servers/serverConfig';
import { loadGameVersion, versionIdForTag } from '../version';
// Imported for its one side effect: the `mu-mobile` root class has to be on
// the document before the first paint, or a phone flashes the desktop rules.
import '../controllers/interface/mobile';
import { watchInstallState } from '../modules/options/pwaInstall';

// The browser offers the install once, early, and takes the offer back if
// nobody catches it. Listening here rather than when the options window
// mounts is what lets that window install the app at any point afterwards.
watchInstallState();

/** `public/boot-watch.js` follows the start; absent in tests and in dev tools. */
const bootStage = (name: string) => (window as { __mdxStage?: (name: string) => void }).__mdxStage?.(name);

async function bootstrap() {
  bootStage('js');
  await loadGameVersion(versionIdForTag(ServerConfig.active.version));
  bootStage('version');
  await import('./boot');
  bootStage('boot');
}

bootstrap().catch(e => {
  console.error('boot failed:', e);
  bootStage('boot failed');
  // Thrown outside the promise so the start watch shows it on the page.
  setTimeout(() => { throw e; });
});
