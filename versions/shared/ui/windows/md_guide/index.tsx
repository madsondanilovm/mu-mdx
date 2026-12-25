import './style.less';
import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { useIsMobile } from '@/controllers/interface/mobile';
import { uiClick } from '@/controllers/sound/sfx';
import { t } from '@/i18n';
import { DiscordButton } from '../_shared/discord_button';
import { PAGES } from './pages';

const ID = 'md_guide';
const WIDTH = 640;
const HEIGHT = 540;
/** Over the touch controls (400, 1000 in `hud/mobile_controls`), as the MD Shop. */
const MOBILE_LAYER = 1200;

export const GuideWindow = observer(() => {
  const mobile = useIsMobile();
  const [page, setPage] = useState(0);
  const close = () => MuWindows.setOpen(ID, false);
  const chrome = useWindowChrome(ID, { width: WIDTH, height: HEIGHT, onClose: close });
  const { id, title, body } = PAGES[page];
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('guide.title')}
      className={`md-guide${mobile ? ' is-mobile' : ''}`} onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: 44, top: '50%', transform: `translateY(-50%) scale(${chrome.scale})`, transformOrigin: '0 50%' } : {}),
      }}>
      <header>
        <h2>{t('guide.title')}</h2>
        <div data-no-drag><DiscordButton /></div>
        <button type="button" data-no-drag className="guide-close" onClick={uiClick(close)} aria-label={t('common.close')}>×</button>
      </header>
      <div className="guide-body" data-no-drag>
        <nav>{PAGES.map((entry, index) => (
          <button key={entry.id} type="button" aria-pressed={index === page} onClick={uiClick(() => setPage(index))}>{t(entry.title)}</button>
        ))}</nav>
        <article key={id}><h3>{t(title)}</h3>{body()}</article>
      </div>
    </section>
  );
});

/** The tutorial (ours): a tab on the left edge of the screen, and the guide it opens. */
export const Guide = observer(() => {
  const open = MuWindows.isOpen(ID);
  return (
    <>
      <button type="button" className="md-guide-tab" aria-pressed={open} onClick={uiClick(() => MuWindows.setOpen(ID, !open))}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4C6 2.6 4 2.400 1.800 2.800v9.600C4 12 6 12.200 8 13.600c2-1.400 4-1.600 6.200-1.200V2.800C12 2.400 10 2.600 8 4zM8 4v9.600" /></svg>
        <span>{t('guide.tab')}</span>
      </button>
      {open && <GuideWindow />}
    </>
  );
});
