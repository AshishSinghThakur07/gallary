import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { OrangeAsterisk } from '@/components/brand';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface GeometricMotionProps {
  size?: number;
  lineWidth?: string;
  color?: string;
  lineColor?: string;
  /** If true, animates automatically on mount. */
  autoPlay?: boolean;
  /** Change this key to replay cleanly. */
  replayKey?: number;
  onComplete?: () => void;
  className?: string;
}

/**
 * Signature restrained geometric motion pairing the exhibition's 6-spoke
 * OrangeAsterisk with thin horizontal Swiss drafting rules extending outward.
 */
export function GeometricMotion({
  size = 44,
  lineWidth = 'w-14 sm:w-24',
  color = 'var(--color-accent-brand)',
  lineColor = 'rgba(247, 244, 236, 0.35)',
  autoPlay = true,
  replayKey = 0,
  onComplete,
  className,
}: GeometricMotionProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !autoPlay) return;

    if (prefersReducedMotion) {
      onComplete?.();
      return;
    }

    const ctx = gsap.context(() => {
      const symbol = el.querySelector<HTMLElement>('[data-geo-symbol]');
      const leftRule = el.querySelector<HTMLElement>('[data-geo-rule-left]');
      const rightRule = el.querySelector<HTMLElement>('[data-geo-rule-right]');

      const tl = gsap.timeline({
        defaults: { ease: GSAP_EASE.entrance },
        onComplete,
      });

      tl.fromTo(
        symbol,
        { scale: 0.65, rotate: -48, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.42 },
      ).fromTo(
        [leftRule, rightRule],
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.36, ease: GSAP_EASE.panel },
        0.1,
      );
    }, el);

    return () => ctx.revert();
  }, [autoPlay, prefersReducedMotion, replayKey, onComplete]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn('inline-flex items-center justify-center gap-4 sm:gap-6', className)}
    >
      <span
        data-geo-rule-left
        className={cn('block h-px origin-right', lineWidth)}
        style={{ backgroundColor: lineColor }}
      />
      <span data-geo-symbol className="inline-flex shrink-0">
        <OrangeAsterisk size={size} strokeWidth={2.5} color={color} />
      </span>
      <span
        data-geo-rule-right
        className={cn('block h-px origin-left', lineWidth)}
        style={{ backgroundColor: lineColor }}
      />
    </div>
  );
}
