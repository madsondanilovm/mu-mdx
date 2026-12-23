import { useEffect, useRef } from 'react';
import { t } from '@/i18n';
import { Ecs } from '@/ecs/current';

/** Pixels the knob travels, and the share of it that is still standing. */
const TRAVEL = 48;
const DEAD_ZONE = 0.16;

/**
 * The thumb stick, bottom left. It writes `world.touchStick`, which the walk keys' own code reads
 * (`playerControllerSystem`), so the hero walks by the same rules and packets. The knob moves on the DOM.
 */
export const MoveStick = () => {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const finger = useRef<number | null>(null);

  const release = () => {
    finger.current = null;
    if (Ecs.world) Ecs.world.touchStick = null;
    if (knob.current) knob.current.style.transform = '';
  };

  const steer = (e: React.PointerEvent) => {
    const box = base.current?.getBoundingClientRect();
    if (!box || !Ecs.world) return;
    let x = (e.clientX - box.left - box.width / 2) / TRAVEL;
    let y = (e.clientY - box.top - box.height / 2) / TRAVEL;
    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    if (knob.current) knob.current.style.transform = `translate(${x * TRAVEL}px, ${y * TRAVEL}px)`;
    const strength = length < DEAD_ZONE ? 0 : (Math.min(length, 1) - DEAD_ZONE) / (1 - DEAD_ZONE);
    Ecs.world.touchStick = strength === 0 ? null : {
      forward: -y / Math.min(length, 1) * strength,
      strafe: x / Math.min(length, 1) * strength,
    };
  };

  // Hidden mid-walk (a map change, a call coming in): the hero must not walk on by himself.
  useEffect(() => {
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('blur', release);
      release();
    };
  }, []);

  return (
    <div
      ref={base}
      className="mobile-stick"
      role="application"
      aria-label={t('mobile.walk')}
      onPointerDown={e => {
        e.stopPropagation();
        if (finger.current !== null) return;
        finger.current = e.pointerId;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        steer(e);
      }}
      onPointerMove={e => {
        if (finger.current === e.pointerId) steer(e);
      }}
      onPointerUp={e => {
        e.stopPropagation();
        if (finger.current === e.pointerId) release();
      }}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={e => e.preventDefault()}
    >
      <div ref={knob} className="mobile-stick-knob" />
    </div>
  );
};
