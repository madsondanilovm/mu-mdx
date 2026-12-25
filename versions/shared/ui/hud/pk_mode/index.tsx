import './style.less';
import { observer } from 'mobx-react-lite';
import { pkMode, setPkMode } from '@/controllers/combat/pkMode';
import { uiClick } from '@/controllers/sound/sfx';
import { t } from '@/i18n';

/** Ours: PK mode. While it is on a click attacks other players without Ctrl. The column under the first-person button. */
export const PkMode = observer(({ mobile }: { mobile: boolean }) => (
  <button type="button" className={`pk-mode${mobile ? ' is-mobile' : ''}`} role="switch" aria-checked={pkMode.on} title={t('pk.hint')} onClick={uiClick(() => setPkMode(!pkMode.on))}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4l-9.5 9.5M20 4v4l-8 8M20 4h-4l-8 8M6.5 11.5l6 6M9 15l-5 5" /></svg>
    <span>{t('pk.mode')}</span><b>{pkMode.on ? 'ON' : 'OFF'}</b>
  </button>
));
