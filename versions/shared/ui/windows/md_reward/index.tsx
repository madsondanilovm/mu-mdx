import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { t } from '@/i18n';
import { claimReward, rewardState, type RewardChoice } from '@/modules/mdx_rewards/rewards';
import '../md_shop/style.less';

const choices: readonly RewardChoice[] = ['bless', 'chaos', 'life', 'feather'];

export const RewardWindow = observer(() => {
  const close = () => MuWindows.setOpen('md_reward', false);
  const chrome = useWindowChrome('md_reward', { width: 420, height: 280, onClose: close });
  if (!MuWindows.isOpen('md_reward')) return null;
  const remaining = Math.max(0, 3600 - rewardState.seconds);
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" className="md-shop"
      onPointerDown={chrome.onPointerDown}
      style={{ ...chrome.style, ...(chrome.anchored ? {
        left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center',
      } : {}), width: 420, height: 280 }}>
      <header><div><small>MU MDx</small><h2>{t('reward.title')}</h2></div>
        <button data-no-drag type="button" onClick={close}>×</button></header>
      <p>{t('reward.description')}</p>
      <p>{!rewardState.ready ? t('reward.connecting') : remaining
        ? `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
        : t('reward.available')}</p>
      <nav data-no-drag>{choices.map(choice => (
        <button key={choice} type="button" disabled={!rewardState.ready || remaining > 0}
          onClick={() => claimReward(choice)}>{t((`reward.${choice}`) as 'reward.bless' | 'reward.chaos' | 'reward.life' | 'reward.feather')}</button>
      ))}</nav>
      <footer>{rewardState.result === 'ok' ? t('reward.success') : rewardState.result === 'inventory'
        ? t('reward.inventory') : rewardState.result ? t('reward.error') : ''}</footer>
    </section>
  );
});
