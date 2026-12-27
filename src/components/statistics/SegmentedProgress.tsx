import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface SegmentedProgressProps {
  /** Exact numerical value displayed beside/above the segments. */
  value: number;
  /** Number of active illuminated segments (defaults to totalSegments when representing full count scale). */
  filledSegments: number;
  /** Total rectangular segments (recommended 12–20). */
  totalSegments?: number;
  /** Exact unit scale caption (e.g., "1 segment = 3 stalls"). */
  scaleNote?: string;
  /** Optional suffix displayed next to the numeral. */
  suffix?: string;
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible label for screen readers. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Swiss editorial segmented linear indicator with discrete rectangular cells
 * that illuminate sequentially left-to-right in Signature Orange.
 */
export function SegmentedProgress({
  value,
  filledSegments,
  totalSegments = 14,
  scaleNote,
  suffix = '',
  active = true,
  ariaLabel,
  className,
}: SegmentedProgressProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const clampedFilled = Math.max(0, Math.min(totalSegments, filledSegments));

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const activeSegs = root.querySelectorAll<HTMLSpanElement>('[data-seg-bar-on]');
      const numEl = root.querySelector<HTMLSpanElement>('[data-seg-bar-num]');

      const tl = gsap.timeline();

      tl.fromTo(
        activeSegs,
        { backgroundColor: 'rgba(16, 27, 53, 0.1)', scaleY: 0.72 },
        {
          backgroundColor: 'var(--palette-orange)',
          scaleY: 1,
          duration: 0.24,
          stagger: 0.045,
          ease: GSAP_EASE.entrance,
          clearProps: 'backgroundColor,transform',
        },
        0,
      );

      if (numEl) {
        const proxy = { v: 0 };
        tl.to(
          proxy,
          {
            v: value,
            duration: 1.05,
            ease: 'power3.out',
            onUpdate: () => {
              numEl.textContent = `${Math.round(proxy.v)}${suffix}`;
            },
            onComplete: () => {
              numEl.textContent = `${value}${suffix}`;
            },
          },
          0,
        );
      }
    },
    { scope: rootRef, dependencies: [active, value, clampedFilled, suffix, prefersReducedMotion] },
  );

  return (
    <div ref={rootRef} className={cn('flex flex-col gap-5 w-full', className)}>
      <span className="sr-only">
        {ariaLabel ?? `${value}${suffix}${scaleNote ? ` (${scaleNote})` : ''}`}
      </span>

      <div aria-hidden="true" className="flex items-baseline justify-between gap-4">
        <span
          data-seg-bar-num
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.045em] text-[clamp(2.75rem,2.1rem+2.2vw,4.25rem)]"
        >
          {value}
          {suffix}
        </span>
        {scaleNote && (
          <span className="type-label text-slate-ink text-right">{scaleNote}</span>
        )}
      </div>

      {/* Discrete rectangular segments */}
      <div
        aria-hidden="true"
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalSegments }, (_, i) => {
          const isFilled = i < clampedFilled;
          return (
            <span
              key={i}
              data-seg-bar-on={isFilled ? '' : undefined}
              className={cn(
                'block h-7 sm:h-8 rounded-none origin-bottom',
                isFilled ? 'bg-orange' : 'bg-navy/10',
              )}
            />
          );
        })}
      </div>

      {/* Fine baseline tick markers */}
      <div aria-hidden="true" className="flex items-center justify-between pt-1 border-t border-navy/20">
        <span className="type-label type-tabular text-slate-ink text-[0.625rem]">00</span>
        <span className="type-label type-tabular text-navy text-[0.625rem]">
          {String(value).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
