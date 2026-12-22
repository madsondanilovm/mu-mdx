import './mdx.less';
import type { ReactNode } from 'react';
import { runInAction } from 'mobx';
import { observer } from 'mobx-react-lite';
import { uiClick } from '@/controllers/sound/sfx';
import { t, type TextKey } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { KeyBindings, type KeyAction } from '@/controllers/interface/keyBindings';
import { Messenger } from '@/modules/friends/messenger';
import { Hero } from '@/modules/hero';
import { toggleMarketplace } from '@/modules/marketplace/gameBridge';
import { Marketplace } from '@/modules/marketplace/state';
import { skills } from '@/modules/skills';
import { Social } from '@/modules/social/social';

/** The art of the `mdxHud` bar: orbs, menu row and panel, in the bar's 640x51 space. */

type MenuEntry = { labelKey: TextKey; action?: KeyAction; icon: string; toggle: () => void; open: () => boolean };

const windowEntry = (id: string) => ({
  toggle: () => MuWindows.setOpen(id, !MuWindows.isOpen(id)),
  open: () => MuWindows.isOpen(id),
});

/** Icons are 16x16 stroke paths. */
const MENU: readonly MenuEntry[] = [
  { labelKey: 'mdxHud.character', action: 'characterInfo', icon: 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 14c.5-3 2.5-4.5 5.5-4.5s5 1.5 5.5 4.5', ...windowEntry('character_info') },
  { labelKey: 'mdxHud.inventory', action: 'inventory', icon: 'M3 6h10l1 8H2zM5.5 6V4a2.5 2.5 0 0 1 5 0v2', ...windowEntry('inventory') },
  { labelKey: 'mdxHud.skills', action: 'skillList', icon: 'M9 1 3 9h4l-1 6 7-9H9z', ...windowEntry('skills') },
  {
    labelKey: 'mdxHud.party', action: 'party', icon: 'M5.5 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM1 13c.5-3 2-4 4.5-4s4 1 4.5 4M11 3a2 2 0 0 1 0 4M12 9c2 .3 2.8 1.7 3 4',
    toggle: () => runInAction(() => { Social.partyWindowEnabled = !Social.partyWindowEnabled; }),
    open: () => Social.partyWindowEnabled,
  },
  {
    labelKey: 'mdxHud.guild', action: 'guild', icon: 'M8 1.5 13.5 3.5v4c0 3.5-2.3 5.7-5.5 7-3.2-1.3-5.5-3.5-5.5-7v-4z',
    toggle: () => runInAction(() => { Social.guildWindowEnabled = !Social.guildWindowEnabled; }),
    open: () => Social.guildWindowEnabled,
  },
  { labelKey: 'mdxHud.friends', action: 'friends', icon: 'M2 3h12v8H7l-3 3v-3H2z', toggle: () => Messenger.toggleWindow(), open: () => Messenger.windowEnabled },
  { labelKey: 'mdxHud.shop', icon: 'M2 6l1-4h10l1 4M3 6v8h10V6M2 6h12M6.5 14v-4h3v4', toggle: () => toggleMarketplace(), open: () => Marketplace.open },
  { labelKey: 'mdxHud.menu', action: 'windowMenu', icon: 'M2 4h12M2 8h12M2 12h12', ...windowEntry('window_menu') },
];

const MenuButton = observer(({ entry }: { entry: MenuEntry }) => {
  const key = entry.action ? KeyBindings[entry.action].replace('Key', '') : '';
  return (
    <button type="button" className={entry.open() ? 'mdx-menu-button open' : 'mdx-menu-button'} onClick={uiClick(entry.toggle)}>
      {key && <i>{key}</i>}
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={entry.icon} />
      </svg>
      <span>{t(entry.labelKey)}</span>
    </button>
  );
});

const Orb = observer(({ kind, fill, value, sub }: { kind: 'hp' | 'mp'; fill: number; value: number; sub: string }) => (
  <div className={`mdx-orb ${kind}`}>
    <div className="mdx-orb-glass">
      <div className="mdx-orb-fill" style={{ transform: `translateY(${(1 - Math.max(0, Math.min(1, fill))) * 100}%)` }} />
    </div>
    <strong>{value}</strong>
    <span>{sub}</span>
  </div>
));

/** Its own observer: the only part that follows the vitals. */
const MdxOrbs = observer(() => (
  <>
    <Orb kind="hp" fill={Hero.hpPercent} value={Hero.currentHP} sub={`SD ${Hero.currentSD}`} />
    <Orb kind="mp" fill={Hero.mpPercent} value={Hero.currentMP} sub={`AG ${Hero.currentAG}`} />
  </>
));

/** The master bar takes over once the hero levels as a master (`MasterExpBar`). */
const MdxExp = observer(() => {
  const progress = skills.inMasterProgression ? skills.masterExpPercent : Hero.expPercent;
  return (
    <div className="mdx-exp" title={t('exp.title')}>
      <div style={{ transform: `scaleX(${progress})` }} />
      <span>{(progress * 100).toFixed(1)}%</span>
    </div>
  );
});

export const MdxFrame = observer(({ items, slots }: { items: ReactNode; slots: ReactNode }) => (
  <>
    <div className="mdx-menu">
      {MENU.map(entry => (
        <MenuButton key={entry.labelKey} entry={entry} />
      ))}
    </div>
    <div className="mdx-panel" />
    <div className="mdx-items">{items}</div>
    <div className="mdx-skills">{slots}</div>
    <MdxExp />
    <MdxOrbs />
  </>
));
