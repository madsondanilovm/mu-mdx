import './style.less';
import { useEffect, useState } from 'react';
import { runInAction } from 'mobx';
import { observer } from 'mobx-react-lite';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { itemDisplayName } from '@/controllers/interface/itemTooltip';
import { t } from '@/i18n';
import { Hero } from '@/modules/hero';
import { claimReward, costOf, doMasterReset, loadMaster, master, MASTER_RESET, type Reward, type RewardOption } from '@/modules/mdx_master/master';
import { gearOptions } from '../../_shared/excellent_options';
import { Compare } from '../compare';
import { MasterPrice, number } from '../parts';

const CLASSES = ['DW', 'DK', 'ELF', 'MG', 'DL', 'SUM', 'RF'];
const KINDS = [
  { id: 'wings', key: 'mdShop.cat.wings', has: (r: Reward) => r.wing },
  { id: 'weapons', key: 'mdShop.cat.weapons', has: (r: Reward) => r.group <= 5 },
  { id: 'armors', key: 'mdShop.cat.armors', has: (r: Reward) => r.group >= 6 && r.group <= 11 },
  { id: 'jewelry', key: 'mdShop.cat.jewelry', has: (r: Reward) => r.group === 13 },
] as const;

function itemOf(reward: Reward, options: readonly RewardOption[]) {
  const bits = options.filter(o => o !== 'luck').reduce((all, o) => all | (1 << (Number(o) - 1)), 0);
  return { group: reward.group, num: reward.num, lvl: reward.level, luck: options.includes('luck'), ...(reward.wing ? { wingOptions: bits } : { excellentFlags: bits }) };
}

/** What a Master Reset takes and gives, in the guide too. */
export const masterRules = (): string[] => [
  t('master.need', { resets: master.need, level: master.level, zen: number(master.zen) }),
  t('master.power', { count: Math.min(master.done, MASTER_RESET.power) }),
  t('master.price'),
  t('master.wings', { count: MASTER_RESET.wings }),
  t('master.item'),
  t('master.gate'),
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
  const lines: [RewardOption, string, string][] = gearOptions(reward, reward.wing ? 'third' : null).map(([n, text, help]) => [`${n}` as RewardOption, text, help]);
  if (reward.luck) lines.push(['luck', t('master.luck'), `${t('item.luckSoul')} · ${t('item.luckCritical')}`]);
  const item = itemOf(reward, options);
  return (
    <aside className="msr-choice">
      <header><ItemIcon item={item} /><strong>{itemDisplayName(item)}</strong></header>
      <div className="msr-options">
        <small>{options.length}/{MASTER_RESET.options}</small>
        {lines.map(([option, text, help]) => (
          <label key={option}>
            <input type="checkbox" checked={options.includes(option)} disabled={!options.includes(option) && options.length >= MASTER_RESET.options} onChange={() => toggle(option)} />
            <span>{text}{help && <em>{help}</em>}</span>
          </label>
        ))}
      </div>
      <Compare item={item} />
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
  const { wantedItem } = master;
  useEffect(() => {
    const wanted = master.rewards.find(r => r.id === wantedItem);
    if (!wanted) return;
    setKind(KINDS.find(k => k.has(wanted))!.id);
    if (!(wanted.classes & (1 << family))) setFamily(Math.log2(wanted.classes & -wanted.classes));
    setPicked(wanted.id);
    runInAction(() => { master.wantedItem = null; });
  }, [wantedItem, master.rewards]);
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
              <ItemIcon item={itemOf(r, [])} /><span>{itemDisplayName(itemOf(r, []))}</span><MasterPrice value={r.price} />
            </button>
          ))}
        </div>
        {reward && <Choice key={reward.id} reward={reward} />}
      </div>
      {result && <p className={`mds-notice${result === 'ok' ? ' is-good' : ''}`} role="status">
        {t(result === 'ok' ? 'master.ok' : result === 'bag' ? 'master.bag' : result === 'short' ? 'master.short' : result === 'price' ? 'mdShop.err.price' : 'master.failed')}
      </p>}
    </div>
  );
});
