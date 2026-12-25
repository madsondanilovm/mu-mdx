import './style.less';
import { observer } from 'mobx-react-lite';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useIsMobile } from '@/controllers/interface/mobile';
import { useState, useSyncExternalStore } from 'react';
import { t } from '@/i18n';
import { AttackButton } from './attackButton';
import { MoveStick } from './moveStick';
import { MoveButton } from './moveButton';
import { MenuCluster } from './menuCluster';
import { SkillPad } from './skillPad';

/**
 * The touch HUD. This one guard is what makes "mobile only" true for
 * everything under it, so no child widget needs a check of its own: on a
 * mouse none of this exists in the DOM at all.
 *
 * It renders into `.hud`, which is `pointer-events: none`, so each button
 * opts itself back in - the pattern every other widget here follows.
 */
export const MobileControls = observer(() => {
  const portrait = useSyncExternalStore(subscribeOrientation, isPortrait, () => false);
  // An iPhone lets no page turn the screen: with its rotation locked this was a dead end.
  const [upright, setUpright] = useState(false);
  if (!useIsMobile()) return null;
  // Not over the loading screen: `playerEntity` is plain per-frame state and
  // would not re-render this when it arrives, so the observable state is what
  // gates the pad.
  if (AppState.uiState !== UIState.World) return null;
  if (portrait && !upright) return (
    <div className="mobile-rotate-screen" role="dialog" aria-modal="true">
      <span aria-hidden="true">↻</span>
      <p>{t('mobile.rotate')}</p>
      <button type="button" onClick={enableLandscape}>{t('mobile.fullscreen')}</button>
      <button type="button" onClick={() => setUpright(true)}>{t('mobile.playUpright')}</button>
    </div>
  );

  // The bag and what is docked beside it lie where the buttons are, and took no touch under them.
  return (
    <div className="mobile-controls">
      <MoveButton />
      <MoveStick />
      {!MuWindows.isOpen('inventory') && (
        <>
          <MenuCluster />
          <SkillPad />
          <AttackButton />
        </>
      )}
    </div>
  );
});

function isPortrait() {
  return typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
}

function subscribeOrientation(callback: () => void) {
  window.addEventListener('resize', callback);
  window.addEventListener('orientationchange', callback);
  return () => {
    window.removeEventListener('resize', callback);
    window.removeEventListener('orientationchange', callback);
  };
}

async function enableLandscape() {
  try {
    await document.documentElement.requestFullscreen?.();
    const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: string) => Promise<void> };
    await orientation?.lock?.('landscape');
  } catch {
    // Some mobile browsers require the user to rotate the device manually.
  }
}
