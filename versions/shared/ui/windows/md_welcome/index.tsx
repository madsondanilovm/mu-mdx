import './style.less';
import { useState, type ReactNode } from 'react';
import { observer } from 'mobx-react-lite';
import { KeyBindings, keyLabel, type KeyAction } from '@/controllers/interface/keyBindings';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { useIsMobile } from '@/controllers/interface/mobile';
import { uiClick } from '@/controllers/sound/sfx';
import { i18n, t, type TextKey } from '@/i18n';
import { closeWelcome, WELCOME_WINDOW } from '@/modules/mdx_starter/starter';
import { HOUR_COINS } from '@/modules/mdx_rewards/rewards';
import { MASTER_RESET } from '@/modules/mdx_master/master';
import { MASTER_COINS } from '@/modules/mdx_shop/shop';
import { DiscordButton } from '../_shared/discord_button';
import { BUFF_LEVEL, MASTER, RESET } from '../md_guide/rules';

const WIDTH = 640;
const HEIGHT = 540;
/** Over the touch controls (400, 1000 in `hud/mobile_controls`), as the MD Shop. */
const MOBILE_LAYER = 1200;

const key = (action: KeyAction): string => keyLabel(KeyBindings[action]);
const number = (value: number): string => value.toLocaleString(document.documentElement.lang || undefined);
const list = (...lines: string[]): ReactNode => <ol>{lines.map(line => <li key={line}>{line}</li>)}</ol>;

/** The guide's own lines, only the few a first character needs. */
const TABS: readonly { title: TextKey | 'Discord'; body: () => ReactNode }[] = [
  {
    title: 'guide.s.level',
    body: () => list(
      t('guide.points', { key: key('characterInfo') }), t('guide.buff', { level: BUFF_LEVEL }), t('guide.helper', { key: key('muHelper') }),
      t('guide.zen'), t('guide.travel', { key: key('warpList') }), t('guide.goal'),
    ),
  },
  { title: 'guide.s.class', body: () => list(t('guide.class2'), t('guide.class22'), t('guide.class3'), t('guide.classItems'), t('guide.spellsFree')) },
  {
    title: 'guide.s.shop',
    body: () => (
      <>
        <p className="welcome-rule">{t('mdShop.noMoney', { coins: number(MASTER_COINS) })}</p>
        {list(t('guide.kit'), t('guide.masterReset', { max: MASTER.resets, level: RESET.level, zen: number(MASTER_RESET.zen) }), t('mdShop.how'), t('guide.pay'), t('guide.online', { coins: HOUR_COINS }))}
      </>
    ),
  },
  { title: 'Discord', body: () => <><p>{t('welcome.discord')}</p><DiscordButton /></> },
];
const titleOf = (title: TextKey | 'Discord'): string => (title === 'Discord' ? title : t(title));

/** What a new account sees first: its language, how to level, change class and get gear, and where to read on. The starter kit comes after it. */
export const WelcomeWindow = observer(() => {
  const mobile = useIsMobile();
  const [tab, setTab] = useState(0);
  const chrome = useWindowChrome(WELCOME_WINDOW, { width: WIDTH, height: HEIGHT, onClose: closeWelcome });
  if (!MuWindows.isOpen(WELCOME_WINDOW)) return null;
  const next = TABS[tab + 1];
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('welcome.title')}
      className={`md-welcome${mobile ? ' is-mobile' : ''}`} onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center' } : {}),
      }}>
      <header>
        <h2>{t('welcome.title')}</h2>
        <label data-no-drag>{t('welcome.language')}
          <select value={i18n.current.code} onChange={e => i18n.setLanguage(e.target.value)}>
            {i18n.languages.map(language => <option key={language.code} value={language.code}>{language.label}</option>)}
          </select>
        </label>
        <button type="button" data-no-drag className="welcome-close" onClick={uiClick(closeWelcome)} aria-label={t('common.close')}>×</button>
      </header>
      <nav data-no-drag>{TABS.map(({ title }, index) => (
        <button key={title} type="button" aria-pressed={index === tab} onClick={uiClick(() => setTab(index))}><b>{index + 1}</b>{titleOf(title)}</button>
      ))}</nav>
      <article key={tab} data-no-drag>{TABS[tab].body()}</article>
      <footer data-no-drag>
        <p>{t('welcome.more', { tab: t('guide.tab') })}</p>
        <button type="button" onClick={uiClick(() => (next ? setTab(tab + 1) : closeWelcome()))}>{next ? `${titleOf(next.title)} ›` : t('welcome.start')}</button>
      </footer>
    </section>
  );
});
