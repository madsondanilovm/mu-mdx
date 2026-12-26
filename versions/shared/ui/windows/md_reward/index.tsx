import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { useIsMobile } from '@/controllers/interface/mobile';
import { uiClick } from '@/controllers/sound/sfx';
import { t } from '@/i18n';
import { claimReward, claimWeeklyReward, HOUR, HOUR_COINS, rewardState, WEEK_GOAL } from '@/modules/mdx_rewards/rewards';
import { Coin } from '../md_shop/parts';
import './style.less';

const ID = 'md_reward';
const WIDTH = 480;
const HEIGHT = 400;
/** Over the touch controls (400, 1000 in `hud/mobile_controls`), as the MD Shop. */
const MOBILE_LAYER = 1200;
const RADIUS = 52;
const ROUND = 2 * Math.PI * RADIUS;
const MARKS = [1800, 3600, 7200, 14400];

function duration(seconds: number): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}min`;
}

/** The hour that runs, as a ring that fills. */
const Ring = ({ share, minutes }: { share: number; minutes: number | null }) => (
  <div className="reward-ring">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r={RADIUS} />
      <circle className="is-fill" cx="60" cy="60" r={RADIUS} strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - share)} />
    </svg>
    <b>{minutes === null ? '...' : minutes > 0 ? minutes : '✓'}{minutes ? <small>min</small> : null}</b>
  </div>
);

export const RewardWindow = observer(() => {
  const mobile = useIsMobile();
  const close = () => MuWindows.setOpen(ID, false);
  const chrome = useWindowChrome(ID, { width: WIDTH, height: HEIGHT, onClose: close });
  if (!MuWindows.isOpen(ID)) return null;
  const { ready, seconds, daySeconds, weekSeconds, weekClaimed, result } = rewardState;
  const remaining = Math.max(0, HOUR - seconds);
  const periods = ready && rewardState.periodsAvailable;
  const weekDone = weekSeconds >= WEEK_GOAL;
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('reward.title')}
      className={`md-reward${mobile ? ' is-mobile' : ''}`} onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center' } : {}),
      }}>
      <header>
        <h2>{t('reward.title')}</h2>
        <button data-no-drag type="button" className="reward-close" onClick={uiClick(close)} aria-label={t('common.close')}>×</button>
      </header>
      <div className="reward-content" data-no-drag>
        <div className={`reward-hour${ready && !remaining ? ' is-ready' : ''}`}>
          <Ring share={Math.min(1, seconds / HOUR)} minutes={ready ? Math.ceil(remaining / 60) : null} />
          <div>
            <h3>{t('reward.hourly')}</h3>
            <div className="reward-gifts">
              <span><i><ItemIcon item={{ group: 14, num: 13, lvl: 0 }} /></i><b>1</b>{t('reward.bless')}</span>
              <span><i><Coin size={34} /></i><b>{HOUR_COINS}</b>MD Coins</span>
            </div>
            <button type="button" className="reward-claim" disabled={!ready || remaining > 0} onClick={uiClick(claimReward)}>
              {!ready ? t('reward.connecting') : remaining > 0 ? `${t('reward.next')} ${duration(remaining + 59)}` : t('reward.receive')}
            </button>
          </div>
        </div>
        <div className="reward-periods">
          <div className="reward-card">
            <div className="reward-line"><span>{t('reward.today')}</span><b>{periods ? duration(daySeconds) : '-'}</b></div>
            <div className="reward-track"><i style={{ width: `${Math.min(100, (daySeconds / MARKS[MARKS.length - 1]) * 100)}%` }} /></div>
            <div className="reward-milestones">{MARKS.map(mark => (
              <span key={mark} className={periods && daySeconds >= mark ? 'reached' : ''}>{periods && daySeconds >= mark ? '✓ ' : ''}{mark < HOUR ? '30m' : `${mark / HOUR}h`}</span>
            ))}</div>
          </div>
          <div className="reward-card">
            <div className="reward-line"><span>{t('reward.week')}</span><b>{periods ? `${duration(weekSeconds)} / 10h` : '-'}</b></div>
            <div className="reward-track"><i style={{ width: `${Math.min(100, (weekSeconds / WEEK_GOAL) * 100)}%` }} /></div>
            <div className="reward-week">
              <i><ItemIcon item={{ group: 13, num: 14, lvl: 0 }} /></i>
              <button type="button" disabled={!periods || !weekDone || weekClaimed} onClick={uiClick(claimWeeklyReward)}>{t(weekClaimed ? 'reward.claimed' : 'reward.weekClaim')}</button>
            </div>
          </div>
        </div>
        <footer role="status" className={result === 'ok' ? 'is-good' : ''}>
          {result === 'ok' ? t('reward.success') : result === 'inventory' ? t('reward.inventory') : result ? t('reward.error') : ''}
        </footer>
      </div>
    </section>
  );
});
