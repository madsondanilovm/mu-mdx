import type { ReactNode } from 'react';
import { KeyBindings, KEY_ACTION_LABEL_KEYS, keyLabel, type KeyAction } from '@/controllers/interface/keyBindings';
import { MuWindows } from '@/controllers/interface/windowManager';
import { uiClick } from '@/controllers/sound/sfx';
import { t, type TextKey } from '@/i18n';
import { starter, STARTER_WINDOW } from '@/modules/mdx_starter/starter';
import { HOUR_COINS } from '@/modules/mdx_rewards/rewards';
import { MASTER_RESET, showMasterPage } from '@/modules/mdx_master/master';
import { masterRules } from '../md_shop/master';
import { MOST_POINTS } from '@/modules/hero/statLimit';
import { ARENA_SPOTS } from '@versions/shared/maps/stadium/arena';
import { BUFF_LEVEL, LEVEL_ROUTE, MASTER, PK_CLEAR_ZEN, RESET, RESET_ROWS } from './rules';

const number = (value: number): string => value.toLocaleString(document.documentElement.lang || undefined);
const key = (action: KeyAction): string => keyLabel(KeyBindings[action]);
const range = (from: number, to: number): string => (from === to ? `${from}` : `${from} - ${to}`);

type Params = Record<string, string | number>;
type Line = TextKey | [TextKey, Params];
const say = (line: Line): string => (typeof line === 'string' ? t(line) : t(line[0], line[1]));
const list = (...lines: Line[]): ReactNode => <ul>{lines.map(line => <li key={typeof line === 'string' ? line : line[0]}>{say(line)}</li>)}</ul>;
const steps = (...lines: Line[]): ReactNode => <ol>{lines.map(line => <li key={typeof line === 'string' ? line : line[0]}>{say(line)}</li>)}</ol>;

const Start = () => (
  <>
    <p className="guide-news">{t('guide.news')}</p>
    <p>{t('guide.goal')}</p>
    {steps(
      'guide.kit',
      ['guide.points', { key: key('characterInfo') }],
      ['guide.speed', { max: number(MOST_POINTS) }],
      'guide.spellsFree',
      ['guide.buff', { level: BUFF_LEVEL }],
      ['guide.travel', { key: key('warpList') }],
      'guide.zen',
      'guide.potions',
      'guide.drink',
      ['guide.helper', { key: key('muHelper') }],
      'guide.chat',
    )}
    {starter.open && <button type="button" className="guide-gold" onClick={uiClick(() => MuWindows.setOpen(STARTER_WINDOW, true))}>{t('guide.openKit')}</button>}
  </>
);

const ARENA_LEVELS = ARENA_SPOTS.map(spot => spot.level);
const Level = () => (
  <>
    <p>{t('guide.levelIntro', { key: key('minimap') })}</p>
    <table>
      <thead><tr><th>{t('guide.colLevel')}</th><th>{t('warp.map')}</th><th>{t('guide.colMonsters')}</th></tr></thead>
      <tbody>{LEVEL_ROUTE.map(row => (
        <tr key={row.map}><td>{range(row.from, row.to)}</td><td>{row.map}{row.wings && ' *'}</td><td>{range(...row.monsters)}</td></tr>
      ))}</tbody>
    </table>
    <small>* {t('guide.wings')}</small>
    <p className="guide-news">{t('guide.arenaMap', { count: ARENA_SPOTS.length, from: Math.min(...ARENA_LEVELS), to: Math.max(...ARENA_LEVELS) })}</p>
    <h4>{t('guide.byReset')}</h4>
    <dl>
      <dt>0</dt><dd>{t('guide.r0')}</dd>
      <dt>1 - 10</dt><dd>{t('guide.r1')}</dd>
      <dt>11 - 30</dt><dd>{t('guide.r2')}</dd>
      <dt>31+</dt><dd>{t('guide.r3')}</dd>
    </dl>
    <small>{t('guide.rNote')}</small>
  </>
);

const Reset = () => (
  <>
    <p>{t('guide.resetNeed', { level: RESET.level })}</p>
    {steps('guide.resetChat', ['guide.resetButton', { key: key('characterInfo') }], 'guide.resetNpc')}
    <table>
      <thead><tr><th>{t('guide.s.reset')}</th><th>Zen</th><th>{t('guide.colPoints')}</th></tr></thead>
      <tbody>{RESET_ROWS.map(n => <tr key={n}><td>{n}</td><td>{number(RESET.zen)}</td><td>{number(n * RESET.points)}</td></tr>)}</tbody>
    </table>
    {list('guide.resetAfter', ['guide.resetPoints', { points: RESET.points }], ['guide.resetMax', { max: number(RESET.most) }], 'guide.resetInfo', 'guide.resetTip')}
  </>
);

const Master = () => (
  <>
    {list(['guide.masterWhat', { mob: MASTER.monster, max: MASTER.max }], ['guide.masterPoints', { key: key('masterSkills') }], 'guide.masterKeep')}
    <h4>Master Reset</h4>
    <p className="guide-news">{t('guide.masterReset', { max: MASTER.resets, level: RESET.level, zen: number(MASTER_RESET.zen) })}</p>
    <ul>{masterRules().slice(1).map(rule => <li key={rule}>{rule}</li>)}</ul>
    <button type="button" className="guide-gold" onClick={uiClick(() => showMasterPage())}>Master Reset</button>
  </>
);

const Spells = () => (
  <>
    {steps('guide.spellsFree', ['guide.spellsLearn', { key: key('inventory') }], ['guide.spellsUse', { key: key('skillList') }])}
    <button type="button" className="guide-gold" onClick={uiClick(() => MuWindows.setOpen('md_shop', true))}>MD Shop</button>
  </>
);

const ClassChange = () => list('guide.class2', 'guide.class22', 'guide.class3', 'guide.classItems', 'guide.resetTip');
const Shop = () => list('guide.coins', 'guide.pay', 'guide.build', 'guide.vaults', 'guide.vip', ['guide.online', { coins: HOUR_COINS }], 'guide.spellsFree', 'guide.classItems');
const Pvp = () => list('guide.pvpTime', 'guide.pvpPots', 'guide.fight', 'guide.arena', 'arena.rules', ['guide.pk', { zen: number(PK_CLEAR_ZEN) }], 'guide.death', 'guide.pkMode');

/** Each class: the stats that make a fighter of it (`Fights` in MdxPvpBalancePlugIn.cs) and what its energy gives as a support. */
const BUILDS: readonly { name: string; fights: readonly TextKey[]; support?: TextKey }[] = [
  { name: 'Blade Knight', fights: ['stat.short.strength', 'stat.short.agility'], support: 'guide.sup.bk' },
  { name: 'Soul Master', fights: ['stat.short.energy', 'stat.short.agility'], support: 'guide.sup.sm' },
  { name: 'Muse Elf', fights: ['stat.short.agility', 'stat.short.strength'], support: 'guide.sup.elf' },
  { name: 'Magic Gladiator', fights: ['stat.short.strength', 'stat.short.agility'] },
  { name: 'Dark Lord', fights: ['stat.short.strength', 'stat.short.agility', 'stat.command'], support: 'guide.sup.dl' },
  { name: 'Summoner', fights: ['stat.short.energy', 'stat.short.agility'], support: 'guide.sup.sum' },
  { name: 'Rage Fighter', fights: ['stat.short.strength', 'stat.short.vitality', 'stat.short.agility'], support: 'guide.sup.rf' },
];
const Builds = () => (
  <>
    <p>{t('guide.buildIntro')}</p>
    <table>
      <thead><tr><th /><th>PvP</th><th>{t('stat.energy')}</th></tr></thead>
      <tbody>{BUILDS.map(({ name, fights, support }) => (
        <tr key={name}><td>{name}</td><td>{fights.map(stat => t(stat)).join(' + ')}</td><td>{support ? t(support) : '-'}</td></tr>
      ))}</tbody>
    </table>
    <p>{t('guide.speed', { max: number(MOST_POINTS) })}</p>
  </>
);

const KEYS: readonly KeyAction[] = ['characterInfo', 'inventory', 'warpList', 'skillList', 'masterSkills', 'quests', 'minimap', 'party', 'guild', 'friends', 'muHelper', 'muHelperConfig', 'options'];
const COMMANDS: readonly [string, TextKey][] = [
  ['/reset', 'cmd.reset'], ['/masterreset', 'master.do'], ['/addstr 100', 'cmd.add'], ['/addagi 100', 'cmd.add'], ['/addvit 100', 'cmd.add'], ['/addene 100', 'cmd.add'], ['/addcmd 100', 'cmd.add'],
  ['/move Devias', 'cmd.move'], ['/pkclear', 'cmd.pkclear'], ['/post', 'cmd.post'], ['/re auto', 'cmd.re'],
];
const Keys = () => (
  <>
    <dl>{KEYS.filter(action => KeyBindings[action]).map(action => [<dt key={action}>{key(action)}</dt>, <dd key={`${action}-is`}>{t(KEY_ACTION_LABEL_KEYS[action])}</dd>])}</dl>
    <dl className="is-wide">{COMMANDS.map(([name, help]) => [<dt key={name}>{name}</dt>, <dd key={`${name}-is`}>{t(help)}</dd>])}</dl>
  </>
);

/** Read inside the window's observer render, so a language or key change redraws them. */
export const PAGES: readonly { id: string; title: TextKey; body: () => ReactNode }[] = [
  { id: 'start', title: 'guide.s.start', body: Start },
  { id: 'level', title: 'guide.s.level', body: Level },
  { id: 'reset', title: 'guide.s.reset', body: Reset },
  { id: 'master', title: 'guide.s.master', body: Master },
  { id: 'spells', title: 'guide.s.spells', body: Spells },
  { id: 'class', title: 'guide.s.class', body: ClassChange },
  { id: 'builds', title: 'guide.s.builds', body: Builds },
  { id: 'shop', title: 'guide.s.shop', body: Shop },
  { id: 'pvp', title: 'guide.s.pvp', body: Pvp },
  { id: 'keys', title: 'guide.s.keys', body: Keys },
];
