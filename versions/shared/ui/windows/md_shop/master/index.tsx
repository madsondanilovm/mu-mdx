import './style.less';
import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { itemDisplayName } from '@/controllers/interface/itemTooltip';
import { t } from '@/i18n';
import { Hero } from '@/modules/hero';
import { claimReward, costOf, doMasterReset, isWing, loadMaster, master, MASTER_RESET, type Reward, type RewardOption } from '@/modules/mdx_master/master';
import { attackOptions, defenseOptions, wingOptions, type OptionLine } from '../../_shared/excellent_options';
import { number } from '../parts';

const CLASSES = ['DW', 'DK', 'ELF', 'MG', 'DL', 'SUM', 'RF'];
const KINDS = [
  { id: 'wings', key: 'mdShop.cat.wings', has: isWing },
  { id: 'weapons', key: 'mdShop.cat.weapons', has: (r: Reward) => r.group <= 5 },
  { id: 'armors', key: 'mdShop.cat.armors', has: (r: Reward) => r.group >= 6 && r.group <= 11 },
  { id: 'jewelry', key: 'mdShop.cat.jewelry', has: (r: Reward) => r.group === 13 },
] as const;

const PENDANTS = [12, 13, 25, 26, 27, 28];
/** Pendants of Lightning, Ice and Water. */
const WIZARDRY_PENDANTS = [12, 25, 27];

function linesOf(reward: Reward): OptionLine[] {
  if (isWing(reward)) return wingOptions();
  if (reward.group <= 5) return attackOptions(reward.group === 5);
  return reward.group === 13 && PENDANTS.includes(reward.num) ? attackOptions(WIZARDRY_PENDANTS.includes(reward.num)) : defenseOptions();
}

function itemOf(reward: Reward, options: readonly RewardOption[]) {
  const bits = options.filter(o => o !== 'luck').reduce((all, o) => all | (1 << (Number(o) - 1)), 0);
  return { group: reward.group, num: reward.num, lvl: reward.level, luck: options.includes('luck'), ...(isWing(reward) ? { wingOptions: bits } : { excellentFlags: bits }) };
}

/** What a Master Reset takes and gives, in the guide too. */
export const masterRules = (): string[] => [
  t('master.need', { resets: master.need, level: master.level, zen: number(master.zen) }),
  t('master.price'),
  t('master.wings', { count: MASTER_RESET.wings }),
  t('master.item'),
];

/** The balance, and the button that makes a Master Reset of the resets. */
const Balance = observer(() => {
  const [sure, setSure] = useState(false);
  const ready = master.ready && !master.missing;
  return (
    <section className="msr-balance">
      <div className="msr-count"><b>{master.available}</b><span>{t('master.saved')}<small>{t('master.total', { count: master.done })}</small></span></div>
      <div className="msr-progress">
        <span>{t('master.now', { resets: master.resets, max: master.need })}</span>
        <i><em style={{ width: `${Math.min(100, (master.resets / master.need) * 100)}%` }} /></i>
      </div>
      <button type="button" className="mds-gold" disabled={!ready || master.busy} onClick={() => {
        if (sure) doMasterReset();
        setSure(!sure);
      }}>{t(sure ? 'master.sure' : 'master.do')}</button>
      <details open={!master.available}>
        <summary>?</summary>
        <ul>{masterRules().map(rule => <li key={rule}>{rule}</li>)}</ul>
      </details>
    </section>
  );
});

const Choice = observer(({ reward }: { reward: Reward }) => {
  const [options, setOptions] = useState<RewardOption[]>([]);
  const [sure, setSure] = useState(false);
  const cost = costOf(reward, options.length);
  const short = cost > master.available;
  const toggle = (option: RewardOption) => {
    setSure(false);
    setOptions(options.includes(option) ? options.filter(o => o !== option) : [...options, option]);
  };
  const lines: [RewardOption, string][] = linesOf(reward).map(([n, text]) => [`${n}` as RewardOption, text]);
  if (reward.luck) lines.push(['luck', t('master.luck')]);
  const item = itemOf(reward, options);
  return (
    <aside className="msr-choice">
      <header><ItemIcon item={item} /><strong>{itemDisplayName(item)}</strong></header>
      <div className="msr-options">
        <small>{options.length}/{MASTER_RESET.options}</small>
        {lines.map(([option, text]) => (
          <label key={option}>
            <input type="checkbox" checked={options.includes(option)} disabled={!options.includes(option) && options.length >= MASTER_RESET.options} onChange={() => toggle(option)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
      <button type="button" className="mds-gold" disabled={!options.length || short || master.busy} onClick={() => {
        if (sure) claimReward(reward, options);
        setSure(!sure);
      }}>{short ? t('master.short') : sure ? t('master.sure') : t('master.claim', { count: cost })}</button>
    </aside>
  );
});

/** The Master Reset page of the MD Shop. */
export const MasterPage = observer(() => {
  const [kind, setKind] = useState<(typeof KINDS)[number]['id']>('weapons');
  const [family, setFamily] = useState(Hero.charClass >> 2);
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => loadMaster(), []);
  const { has } = KINDS.find(k => k.id === kind)!;
  const listed = master.rewards.filter(r => has(r) && (r.classes & (1 << family)) !== 0);
  const reward = listed.find(r => r.id === picked);
  const { result } = master;
  return (
    <div className="msr">
      <Balance />
      <p className="msr-pick">{t('master.pick')}</p>
      <div className="mds-filters">
        {KINDS.map(k => <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{t(k.key)}</button>)}
        <i />
        {CLASSES.map((name, index) => <button key={name} type="button" aria-pressed={family === index} onClick={() => setFamily(index)}>{name}</button>)}
      </div>
      <div className={`msr-body${reward ? ' has-choice' : ''}`}>
        <div className="msr-grid">
          {listed.map(r => (
            <button key={r.id} type="button" aria-pressed={r.id === picked} onClick={() => setPicked(r.id === picked ? null : r.id)}>
              <ItemIcon item={itemOf(r, [])} /><span>{itemDisplayName(itemOf(r, []))}</span>
            </button>
          ))}
        </div>
        {reward && <Choice key={reward.id} reward={reward} />}
      </div>
      {result && <p className={`mds-notice${result === 'ok' ? ' is-good' : ''}`} role="status">
        {t(result === 'ok' ? 'master.ok' : result === 'bag' ? 'master.bag' : result === 'short' ? 'master.short' : 'master.failed')}
      </p>}
    </div>
  );
});
