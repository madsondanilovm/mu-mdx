import './style.less';
import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { uiClick } from '@/controllers/sound/sfx';
import { ARENA_WINDOW } from '@/modules/mdx_arena';
import { t } from '@/i18n';

/** Under the map, and among a phone's buttons: the PvP city. */
export const ArenaButton = observer(({ mobile = false }: { mobile?: boolean }) => (
  <button type="button" className={`arena-button${mobile ? ' is-mobile' : ''}`} aria-pressed={MuWindows.isOpen(ARENA_WINDOW)}
    onClick={uiClick(() => MuWindows.setOpen(ARENA_WINDOW, !MuWindows.isOpen(ARENA_WINDOW)))}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v3M20 4v3M6 14l4 4M18 14l-4 4M5 19l3-3M19 19l-3-3" /></svg>
    {t('arena.title')}
  </button>
));
