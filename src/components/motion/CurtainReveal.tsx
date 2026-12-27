import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface CurtainRevealProps {
  /** Controls visibility of the single directional curtain. */
  active: boolean;
  tone?: 'navy' | 'ivory';
  duration?: number;
  onComplete?: () => void;
  className?: string;
}

/**
 * Single consistent global vertical curtain reveal with a crisp 2px
 * Signature Orange accent leading edge.
 */
export function CurtainReveal({
  active,
  tone = 'navy',
  duration = 0.42,
  onComplete,
  className,
}: CurtainRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !active) return;

    if (prefersReducedMotion) {
      onComplete?.();
      return;
    }

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onComplete?.();
    };
    const fallbackTimer = window.setTimeout(finish, Math.round(duration * 1000) + 180);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panel,
        { clipPath: 'inset(0% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration,
          ease: GSAP_EASE.panel,
          onComplete: () => {
            window.clearTimeout(fallbackTimer);
            finish();
          },
        },
      );
    }, panel);

    return () => {
      window.clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, [active, duration, prefersReducedMotion, onComplete]);

  if (!active || prefersReducedMotion) return null;

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 z-[var(--z-transition)]',
        tone === 'ivory' ? 'bg-ivory' : 'bg-navy',
        className,
      )}
    >
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-orange" />
    </div>
  );
}
