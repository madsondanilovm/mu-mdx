import './mdx.less';
import { useState, type ReactNode } from 'react';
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
import { Economy } from '@/modules/economy/economy';
import { addNotification } from '@/modules/chat';
import { events } from '@/modules/events';
import { eventSchedule, refreshEventSchedule } from '@/modules/events/schedule';
import { rowText } from '@/modules/events/scheduleClock';

type MenuEntry = { labelKey: TextKey; action?: KeyAction; icon: string; toggle: () => void; open: () => boolean };

const windowEntry = (id: string) => ({
  toggle: () => MuWindows.setOpen(id, !MuWindows.isOpen(id)),
  open: () => MuWindows.isOpen(id),
});

const MENU: readonly MenuEntry[] = [
  { labelKey: 'mdxHud.character', action: 'characterInfo', icon: 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 14c.5-3 2.5-4.5 5.5-4.5s5 1.5 5.5 4.5', ...windowEntry('character_info') },
  { labelKey: 'mdxHud.inventory', action: 'inventory', icon: 'M3 6h10l1 8H2zM5.5 6V4a2.5 2.5 0 0 1 5 0v2', ...windowEntry('inventory') },
  { labelKey: 'mdxHud.friends', action: 'friends', icon: 'M2 3h12v8H7l-3 3v-3H2z', toggle: () => Messenger.toggleWindow(), open: () => Messenger.windowEnabled },
  {
    labelKey: 'mdxHud.treasure', icon: 'M2 7h12v7H2zM2 7V5c0-2 2-3 6-3s6 1 6 3v2M7 8h2v3H7z',
    toggle: () => {
      if (Economy.vaultOpen) MuWindows.setOpen('inventory', true);
      else addNotification(t('mdxHud.treasureHint'));
    },
    open: () => Economy.vaultOpen,
  },
  { labelKey: 'mdxHud.shop', icon: 'M2 6l3-4h8l1 4M3 6v8h10V6M2 6h12M6.5 14v-4h3v4', toggle: () => toggleMarketplace(), open: () => Marketplace.open },
  { labelKey: 'mdxHud.menu', action: 'windowMenu', icon: 'M2 4h12M2 8h12M2 12h12', ...windowEntry('window_menu') },
];

const MenuButton = observer(({ entry }: { entry: MenuEntry }) => {
  const key = entry.action ? KeyBindings[entry.action].replace('Key', '') : '';
  return (
    <button type="button" className={entry.open() ? 'mdx-menu-button open' : 'mdx-menu-button'} onClick={uiClick(entry.toggle)}>
      {key && <i>{key}</i>}
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d={entry.icon} /></svg>
      <span>{t(entry.labelKey)}</span>
    </button>
  );
});

const Orb = observer(({ kind, fill, value, sub }: { kind: 'hp' | 'mp'; fill: number; value: number; sub: string }) => (
  <div className={`mdx-orb ${kind}`}>
    <div className="mdx-orb-glass">
      <div className="mdx-orb-fill" style={{ transform: `translateY(${(1 - Math.max(0, Math.min(1, fill))) * 100}%)` }} />
    </div>
    <small className="mdx-orb-label">{kind.toUpperCase()}</small>
    <strong>{value.toLocaleString()}</strong><span>{sub}</span>
  </div>
));

const MdxOrbs = observer(() => (
  <>
    <Orb kind="hp" fill={Hero.hpPercent} value={Hero.currentHP} sub={`SD ${Hero.currentSD}`} />
    <Orb kind="mp" fill={Hero.mpPercent} value={Hero.currentMP} sub={`AG ${Hero.currentAG}`} />
  </>
));

const MdxExp = observer(() => {
  const progress = skills.inMasterProgression ? skills.masterExpPercent : Hero.expPercent;
  return (
    <div className="mdx-exp" title={t('exp.title')}>
      <div style={{ transform: `scaleX(${progress})` }} /><span>{(progress * 100).toFixed(1)}%</span>
    </div>
  );
});

const EventMenu = observer(({ close }: { close: () => void }) => (
  <div className="mdx-event-menu">
    <button type="button" onClick={close}>×</button>
    {eventSchedule().map(row => (
      <button key={row.key} type="button" onClick={() => {
        if (!row.open) refreshEventSchedule(row.key);
        else if (row.key === 'bloodCastle') events.openBloodCastle();
        else if (row.key === 'devilSquare') events.openDevilSquare();
        else events.askChaosCastleOpening();
      }}>
        {row.key === 'bloodCastle' ? 'Blood Castle' : row.key === 'devilSquare' ? 'Devil Square' : 'Chaos Castle'} · {rowText(row)}
      </button>
    ))}
  </div>
));

export const MdxFrame = observer(({ items, slots }: { items: ReactNode; slots: ReactNode }) => {
  const [eventsOpen, setEventsOpen] = useState(false);
  return (
    <>
      <div className="mdx-menu">
        {MENU.slice(0, 5).map(entry => <MenuButton key={entry.labelKey} entry={entry} />)}
        <MenuButton entry={{ labelKey: 'mdxHud.events', icon: 'M4 15V2m0 1h9l-2 3 2 3H4', toggle: () => setEventsOpen(!eventsOpen), open: () => eventsOpen }} />
        <MenuButton entry={{ labelKey: 'mdShop.title', action: 'mdShop', icon: 'M3 6h10v8H3zM2 6l2-4h8l2 4M6 14v-4h4v4', ...windowEntry('md_shop') }} />
        <MenuButton entry={MENU[5]} />
      </div>
      {eventsOpen && <EventMenu close={() => setEventsOpen(false)} />}
      <div className="mdx-panel" />
      <div className="mdx-items">{items}</div>
      <div className="mdx-skills">{slots}</div>
      <MdxExp />
      <MdxOrbs />
    </>
  );
});
