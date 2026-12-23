import './style.less';
import { observer } from 'mobx-react-lite';
import { t } from '@/i18n';
import { Loading } from '../loadingState';

/** World transitions share the MDx loading artwork and the real scene progress. */
export const LoadingScreen = observer(({ hidden }: { hidden: () => boolean }) => {
  if (hidden() || !Loading.isLoading) return null;
  const progress = Math.max(0, Math.min(1, Loading.loadingProgress));
  const percent = Math.round(progress * 100);

  return (
    <div className="mdx-world-loading">
      <div className="mdx-world-loading-brand">MU <strong>MDx</strong> <small>ONLINE</small></div>
      <div className="mdx-world-loading-progress" role="progressbar"
        aria-label={t('loading.word')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="mdx-world-loading-knight" style={{ left: `${progress * 100}%` }}>
          <span className="mdx-knight-walk" aria-hidden="true" />
        </div>
        <div className="mdx-world-loading-fill" style={{ transform: `scaleX(${progress})` }} />
        <p>{t('loading.word')} {percent}%</p>
      </div>
    </div>
  );
});
