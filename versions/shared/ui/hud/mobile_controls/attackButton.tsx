import { t } from '@/i18n';
import { Ecs } from '@/ecs/current';
import { nearestAttackable } from '@/ecs/systems/attackSystem';
import { MobileButton } from './mobileButton';

/** Tiles round the hero a tap looks for a body in. */
const RANGE = 9;

/** Inline: `#root svg` rules carry an id, so a class cannot size it. */
const ICON = { width: 34, height: 34 } as const;

/** The plain attack on the nearest monster: the click on it a thumb cannot aim. A tap goes on until it falls. */
function attackNearest(): void {
  const world = Ecs.world;
  if (!world?.playerEntity || world.playerEntity.dying) return;
  const target = nearestAttackable(world, RANGE);
  if (!target) return;
  world.castRequest = null;
  world.pickupTarget = null;
  world.talkTarget = null;
  world.attackTarget = target;
}

export const AttackButton = () => (
  <MobileButton className="mobile-attack-button" title={t('mobile.attack')} onTap={attackNearest}>
    {pressed => (
      <div className={pressed ? 'mobile-attack-face is-pressed' : 'mobile-attack-face'}>
        <svg viewBox="0 0 24 24" style={ICON} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 4l-9.5 9.5M20 4v4l-8 8M20 4h-4l-8 8M6.5 11.5l6 6M9 15l-5 5" />
        </svg>
      </div>
    )}
  </MobileButton>
);
