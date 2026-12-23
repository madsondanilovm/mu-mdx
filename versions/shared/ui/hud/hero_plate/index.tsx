import './style.less';
import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useIsMobile } from '@/controllers/interface/mobile';
import { isOn } from '@/controllers/fidelity';
import { NetStats } from '@/controllers/net/roundTrip';
import { framePacer } from '@/controllers/render/fpsLimit';
import { GameOptions, uiScaleFactor } from '@/controllers/settings';
import { Ecs } from '@/ecs/current';
import { Hero } from '@/modules/hero';
import { getClassName } from '@/modules/hero/characterStats';
import { MuWindows } from '@/controllers/interface/windowManager';
import { t } from '@/i18n';

/** The hero plate (`mdxHud`): level, name, class, the four pools, FPS and ping. */

const SAMPLE_MS = 1000;

const Pool = observer(({ kind, label, read }: { kind: string; label: string; read: () => [number, number] }) => {
  const [current, max] = read();
  const fill = max > 0 ? Math.min(1, current / max) : 0;
  return (
    <div className={`hero-pool ${kind}`}>
      <div className="hero-pool-fill" style={{ transform: `scaleX(${fill})` }} />
      <b>{label}</b>
      <span>
        {current}/{max}
      </span>
    </div>
  );
});

const hp = (): [number, number] => [Hero.currentHP, Hero.maxHP];
const mp = (): [number, number] => [Hero.currentMP, Hero.maxMP];
const sd = (): [number, number] => [Hero.currentSD, Hero.maxSD];
const ag = (): [number, number] => [Hero.currentAG, Hero.maxAG];

const Readout = observer(() => {
  const [now, setNow] = useState({ fps: 0, ping: null as number | null });
  useEffect(() => {
    const id = window.setInterval(() => setNow({ fps: framePacer.fps, ping: NetStats.roundTripMs }), SAMPLE_MS);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="hero-readout">
      <span>FPS {Math.round(now.fps)}</span>
      {now.ping !== null && <span>Ping {Math.round(now.ping)} ms</span>}
    </div>
  );
});

export const HeroPlate = observer(() => {
  const mobile = useIsMobile();
  // Both keys are read so a change in Options redraws; `isOn` itself is not observable.
  const { fidelity, fidelityOverrides, uiScale } = GameOptions;
  void fidelity;
  void fidelityOverrides;
  if (mobile || !isOn('mdxHud') || !Ecs.world?.playerEntity) return null;

  return (
    <div className="hero-plate" style={{ transform: `scale(${uiScaleFactor(uiScale)})` }}>
      <div className="hero-level">
        <span>{Hero.level}</span>
      </div>
      <div className="hero-body">
        <div className="hero-title">
          <strong>{Hero.isGameMaster ? 'GM' : Hero.name}</strong>
          <span>{getClassName(Hero.charClass)}</span>
        </div>
        <Pool kind="hp" label="HP" read={hp} />
        <Pool kind="mp" label="MP" read={mp} />
        <div className="hero-pair">
          <Pool kind="sd" label="SD" read={sd} />
          <Pool kind="ag" label="AG" read={ag} />
        </div>
        <Readout />
      </div>
      <button type="button" className="hero-reward-button" title={t('reward.title')}
        aria-label={t('reward.title')} onClick={() => MuWindows.setOpen('md_reward', true)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h14v9H3zM2 5h16v3H2zM10 5v12M10 5C4 5 5 1 7 2c2 0 3 3 3 3zm0 0c6 0 5-4 3-3-2 0-3 3-3 3z" /></svg>
      </button>
    </div>
  );
});
