import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { t, type TextKey } from '@/i18n';
import { Hero } from '@/modules/hero';
import { claimReward, claimWeeklyReward, rewardState, type RewardChoice } from '@/modules/mdx_rewards/rewards';
import './style.less';

const choices: readonly { id: RewardChoice; label: TextKey; group: number; num: number }[] = [
  { id: 'chaos', label: 'reward.chaos', group: 12, num: 15 },
  { id: 'bless', label: 'reward.bless', group: 14, num: 13 },
  { id: 'life', label: 'reward.life', group: 14, num: 16 },
  { id: 'feather', label: 'reward.feather', group: 13, num: 14 },
];

function duration(seconds: number): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}min`;
}

export const RewardWindow = observer(() => {
  const [choice, setChoice] = useState<RewardChoice>('bless');
  const close = () => MuWindows.setOpen('md_reward', false);
  const chrome = useWindowChrome('md_reward', { width: 460, height: 420, onClose: close });
  if (!MuWindows.isOpen('md_reward')) return null;
  const remaining = Math.max(0, 3600 - rewardState.seconds);
  const daily = rewardState.daySeconds;
  const weekly = rewardState.weekSeconds;
  const periods = rewardState.ready && rewardState.periodsAvailable;
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('reward.title')}
      className="md-reward" onPointerDown={chrome.onPointerDown}
      style={{ ...chrome.style, ...(chrome.anchored ? {
        left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center',
      } : {}), width: 460, height: 420 }}>
      <header><div><small>MU MDx Online</small><h2>{t('reward.title')}</h2></div>
        <button data-no-drag type="button" className="reward-close" onClick={close} aria-label="×">×</button>
      </header>
      <div className="reward-content" data-no-drag>
        <div className="reward-identity"><span className="reward-medallion">✦</span>
          <div className="reward-hero-info"><strong>{Hero.name}</strong>
            <small>Lv. {Hero.level} · EXP {(Hero.expPercent * 100).toFixed(1)}%</small>
            <div className="reward-track"><i style={{ width: `${Hero.expPercent * 100}%` }} /></div>
          </div>
        </div>
        <h3>✦ {t('reward.daily')}</h3>
        <div className="reward-card">
          <div className="reward-line"><span>{t('reward.today')}</span><b>{periods ? duration(daily) : '—'}</b></div>
          <div className="reward-track"><i style={{ width: `${Math.min(100, daily / 14400 * 100)}%` }} /></div>
          <div className="reward-milestones">{[1800, 3600, 7200, 14400].map(n =>
            <span key={n} className={daily >= n && periods ? 'reached' : ''}>{daily >= n && periods ? '✓ ' : ''}{n / 3600 === 0.5 ? '30m' : `${n / 3600}h`}</span>
          )}</div>
        </div>
        <div className="reward-card">
          <div className="reward-line"><span>{t('reward.week')}</span><b>{periods ? `${duration(weekly)} / 10h` : '—'}</b></div>
          <div className="reward-track"><i style={{ width: `${Math.min(100, weekly / 36000 * 100)}%` }} /></div>
          <button type="button" className="reward-week-button" disabled={!periods || weekly < 36000 || rewardState.weekClaimed}
            onClick={claimWeeklyReward}>{rewardState.weekClaimed ? t('reward.claimed') : t('reward.weekClaim')}</button>
        </div>
        <h3>{t('reward.choose')}</h3>
        <div className="reward-choices">{choices.map(c => (
          <button key={c.id} type="button" aria-pressed={choice === c.id} onClick={() => setChoice(c.id)}>
            <ItemIcon item={{ group: c.group, num: c.num, lvl: 0 }} /><span>{t(c.label)}</span>
          </button>
        ))}</div>
        <button type="button" className="reward-claim" disabled={!rewardState.ready || remaining > 0}
          onClick={() => claimReward(choice)}>{!rewardState.ready ? t('reward.connecting') : remaining > 0
            ? `${t('reward.next')} ${duration(remaining + 59)}` : t('reward.receive')}</button>
        <footer role="status">{rewardState.result === 'ok' ? t('reward.success') : rewardState.result === 'inventory'
          ? t('reward.inventory') : rewardState.result ? t('reward.error') : ''}</footer>
      </div>
    </section>
  );
});
