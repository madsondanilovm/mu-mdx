import './style.less';
import { useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { useIsMobile } from '@/controllers/interface/mobile';
import { uiClick } from '@/controllers/sound/sfx';
import { getClassName } from '@/modules/hero/characterStats';
import { Hero } from '@/modules/hero';
import { arena, ARENA_WINDOW, enterArena, loadRanking, tierOf, TIERS, type ArenaRow } from '@/modules/mdx_arena';
import { t } from '@/i18n';

/** The month's ranking of the PvP city, and the way there. */

const WIDTH = 620;
const HEIGHT = 560;
/** Over the touch controls (400, 1000 in `hud/mobile_controls`), as the MD Shop. */
const MOBILE_LAYER = 1200;
const REFRESH_MS = 15000;

const Jewel = ({ points, size = 30 }: { points: number; size?: number }) => {
  const { group, num, name } = tierOf(points);
  return <i className="arena-jewel" title={name} style={{ width: size, height: size }}><ItemIcon item={{ group, num, lvl: 0 }} /></i>;
};

const Crown = () => <svg className="arena-crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.500 4L12 4l4.500 7L21 7l-2 12H5z" /></svg>;

/** The first three, the king in the middle. */
const Podium = ({ rows }: { rows: ArenaRow[] }) => (
  <div className="arena-podium">
    {[1, 0, 2].map(i => rows[i] && (
      <div key={i} className={`is-${i + 1}`}>
        {i === 0 && <Crown />}
        <Jewel points={rows[i].points} size={i === 0 ? 46 : 36} />
        <b>{rows[i].name}</b>
        <small>{getClassName(rows[i].charClass)}</small>
        <strong style={{ color: tierOf(rows[i].points).color }}>{rows[i].points}</strong>
        <span>{i + 1}</span>
      </div>
    ))}
  </div>
);

export const ArenaWindow = observer(() => {
  const open = MuWindows.isOpen(ARENA_WINDOW);
  const mobile = useIsMobile();
  const close = () => MuWindows.setOpen(ARENA_WINDOW, false);
  const chrome = useWindowChrome(ARENA_WINDOW, { width: WIDTH, height: HEIGHT, onClose: close });

  useEffect(() => {
    if (!open) return;
    loadRanking();
    const id = setInterval(loadRanking, REFRESH_MS);
    return () => clearInterval(id);
  }, [open]);

  if (!open) return null;
  const { top, points, place } = arena;
  const tier = tierOf(points);
  const next = TIERS[TIERS.indexOf(tier) + 1];

  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('arena.title')}
      className={`md-arena${mobile ? ' is-mobile' : ''}`} onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center' } : {}),
      }}>
      <header>
        <div><h2>{t('arena.title')}</h2><small>{t('arena.month')}</small></div>
        <p>{t('arena.inside', { count: arena.fighting })}</p>
        <button type="button" data-no-drag className="arena-close" aria-label={t('common.close')} onClick={uiClick(close)}>×</button>
      </header>
      <div className="arena-body" data-no-drag>
        {arena.champion && <p className="arena-champion"><Crown />{t('arena.champion', { name: arena.champion })}</p>}
        {top.length > 0 ? <Podium rows={top} /> : <p className="arena-empty">{t('arena.empty')}</p>}
        {top.length > 3 && (
          <ol start={4}>
            {top.slice(3).map((row, i) => (
              <li key={row.name} className={row.name === Hero.name ? 'is-me' : ''}>
                <span>{i + 4}</span><Jewel points={row.points} size={24} />
                <b>{row.name}<small>{getClassName(row.charClass)}</small></b>
                <em>{row.wins} / {row.losses}</em><strong style={{ color: tierOf(row.points).color }}>{row.points}</strong>
              </li>
            ))}
          </ol>
        )}
        <p className="arena-rules">{t('arena.rules')}</p>
      </div>
      <div className="arena-me" data-no-drag>
        <Jewel points={points} size={42} />
        <div>
          <b style={{ color: tier.color }}>{tier.name}{place > 0 && ` · #${place}`}</b>
          <i><i style={{ width: `${next ? Math.min(100, ((points - tier.from) / (next.from - tier.from)) * 100) : 100}%`, background: tier.color }} /></i>
          <small>{points}{next && ` / ${next.from}`} · {t('arena.record', { wins: arena.wins, losses: arena.losses, best: arena.best })}</small>
        </div>
        <button type="button" onClick={uiClick(() => { enterArena(); close(); })}>{t('arena.enter')}</button>
      </div>
    </section>
  );
});
