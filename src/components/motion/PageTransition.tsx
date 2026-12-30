import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE, MOTION_DURATION_SEC } from '@/lib/motion';

export interface PageTransitionProps {
  onTransitionChange?: (isTransitioning: boolean) => void;
}

/**
 * Global inter-route curtain transition (~0.42s total):
 * Deep Navy vertical sweep with a crisp 2px Signature Orange leading edge.
 *
 * Skips initial load, hash-only anchor jumps, and reduced-motion mode.
 * Kills any prior in-flight tween on rapid clicks so curtains never stack.
 */
export function PageTransition({ onTransitionChange }: PageTransitionProps) {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const curtainRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef<string | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }

    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const curtain = curtainRef.current;
    const edge = edgeRef.current;
    if (prefersReducedMotion || !curtain || !edge) return;

    timelineRef.current?.kill();
    onTransitionChange?.(true);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onTransitionChange?.(false);
    };
    const fallbackTimer = window.setTimeout(finish, 600);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(fallbackTimer);
          finish();
        },
      });

      tl.set(curtain, {
        visibility: 'visible',
        scaleY: 0,
        transformOrigin: 'bottom center',
      })
        .set(edge, { opacity: 1 })
        .to(curtain, {
          scaleY: 1,
          duration: MOTION_DURATION_SEC.microFast,
          ease: GSAP_EASE.panel,
        })
        .set(curtain, { transformOrigin: 'top center' })
        .to(curtain, {
          scaleY: 0,
          duration: MOTION_DURATION_SEC.page - MOTION_DURATION_SEC.microFast,
          ease: GSAP_EASE.entrance,
        })
        .set(curtain, { visibility: 'hidden' })
        .set(edge, { opacity: 0 });

      timelineRef.current = tl;
    });

    return () => {
      window.clearTimeout(fallbackTimer);
      timelineRef.current?.kill();
      gsap.set(curtain, { visibility: 'hidden', scaleY: 0 });
      gsap.set(edge, { opacity: 0 });
      ctx.revert();
      onTransitionChange?.(false);
    };
  }, [pathname, prefersReducedMotion, onTransitionChange]);

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[var(--z-transition)] bg-navy invisible will-change-transform"
    >
      <div
        ref={edgeRef}
        className="absolute inset-x-0 top-0 h-[2px] bg-orange opacity-0"
      />
    </div>
  );
}
