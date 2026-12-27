import './style.less';
import { observer } from 'mobx-react-lite';
import { cameraView, resetCamera, setFirstPerson } from '@/controllers/camera';
import { MuButton } from '@/controllers/interface/components/mu_button';
import { useUiStageScale } from '@/controllers/interface/components/ui_stage';
import { GameOptions, setGameOption, uiScaleFactor } from '@/controllers/settings';
import { uiClick } from '@/controllers/sound/sfx';
import { Social } from '@/modules/social/social';
import { useIsMobile } from '@/controllers/interface/mobile';
import { t } from '@/i18n';
import { ArenaButton } from '../../windows/md_arena/button';
import { PkMode } from '../pk_mode';
import { cornerPanelSpan } from '../minimap/corner';

/** The party list's plates (77 stage px, 2 in from their edge), which this sits left of. */
const PARTY_SPAN = 79;
const GAP = 8;
const TOP = 10;
/** Under a phone's own row of buttons. */
const MOBILE_TOP = 74;

/**
 * Ours (`cameraKeepsView`): Reset camera, shown while the view is zoomed, turned or tilted off the
 * map's opening frame; under it, playing in first person (`firstPersonLock`) and, while that is on,
 * whether W A S D walk. Top right, left of the corner minimap and the party list. A phone has the
 * first-person button alone, where its own buttons leave room: the stick already walks and turns.
 */
export const CameraReset = observer(() => {
  const stage = useUiStageScale();
  const mobile = useIsMobile();
  const first = GameOptions.firstPersonLock && GameOptions.cameraControl;

  const minimap = GameOptions.minimapCorner ? cornerPanelSpan() : 0;
  const party = Social.partyMembers.length > 0 ? PARTY_SPAN * stage : 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: mobile ? MOBILE_TOP : TOP,
        right: minimap + party + GAP,
        transform: `scale(${uiScaleFactor(GameOptions.uiScale)})`,
        transformOrigin: '100% 0',
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 4,
        zIndex: 10,
      }}
    >
      {cameraView.moved && !mobile && (
        <MuButton
          file="newui_btn_empty.OZT"
          width={108}
          height={29}
          frames={{ up: 0, active: 1, down: 2 }}
          label={t('camera.reset')}
          labelStyle={{ fontWeight: 'bold', fontSize: 11 }}
          onClick={resetCamera}
        />
      )}
      <div className={`first-person${mobile ? ' is-mobile' : ''}`}>
        <button type="button" aria-pressed={first} onClick={uiClick(() => setFirstPerson(!first))}>
          {t(first ? 'camera.firstPerson.leave' : 'camera.firstPerson')}
        </button>
        {first && !mobile && (
          <>
            <button type="button" className="walk-keys" role="switch" aria-checked={GameOptions.wsadMovement}
              onClick={uiClick(() => setGameOption('wsadMovement', !GameOptions.wsadMovement))}>
              <span>{t('camera.walkKeys')}</span>
              <b>{t(GameOptions.wsadMovement ? 'camera.on' : 'camera.off')}</b>
            </button>
            {GameOptions.wsadMovement && <p>{t('camera.walkKeys.hint')}</p>}
          </>
        )}
      </div>
      <PkMode mobile={mobile} />
      {(mobile || !GameOptions.minimapCorner) && <ArenaButton mobile={mobile} />}
    </div>
  );
});
