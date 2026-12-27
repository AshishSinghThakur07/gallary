import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface BarChartDatum {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  highlight?: boolean;
}

export interface MiniBarChartProps {
  /** Verified distribution dataset (e.g., published exhibits per zone). */
  data: BarChartDatum[];
  /** Optional unit label appended in screen-reader summary. */
  unit?: string;
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible summary override. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Compact editorial bar visualization growing cleanly from a hairline baseline.
 * Bar heights reflect true proportional values without exaggerated scaling.
 */
export function MiniBarChart({
  data,
  unit = 'featured',
  active = true,
  ariaLabel,
  className,
}: MiniBarChartProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const maxValue = useMemo(
    () => Math.max(1, ...data.map((d) => d.value)),
    [data],
  );

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const bars = root.querySelectorAll<HTMLDivElement>('[data-bar-fill]');
      const values = root.querySelectorAll<HTMLSpanElement>('[data-bar-val]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      tl.fromTo(
        bars,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.72,
          stagger: 0.065,
          clearProps: 'transform',
        },
        0,
      );

      tl.fromTo(
        values,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        0.28,
      );
    },
    { scope: rootRef, dependencies: [active, maxValue, prefersReducedMotion] },
  );

  return (
    <div ref={rootRef} className={cn('flex flex-col gap-3 w-full', className)}>
      <span className="sr-only">
        {ariaLabel ?? data.map((d) => `${d.label}: ${d.value} ${unit}`).join(', ')}
      </span>

      {/* Plot area */}
      <div
        aria-hidden="true"
        className="grid items-end gap-2.5 sm:gap-3.5 h-32 sm:h-36 pt-6 border-b border-navy/30"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
      >
        {data.map((item) => {
          const pct = Math.max(0, Math.min(100, (item.value / maxValue) * 100));
          return (
            <div key={item.id} className="flex flex-col items-center justify-end gap-2 h-full min-w-0">
              <span
                data-bar-val
                className={cn(
                  'type-label type-tabular text-[0.6875rem] leading-none',
                  item.highlight ? 'text-red font-bold' : 'text-navy font-semibold',
                )}
              >
                {String(item.value).padStart(2, '0')}
              </span>
              <div className="relative w-full max-w-[34px] flex-1 flex items-end">
                <div
                  data-bar-fill
                  className={cn(
                    'w-full origin-bottom rounded-none',
                    item.highlight ? 'bg-orange' : 'bg-navy',
                  )}
                  style={{ height: `${Math.max(8, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Category labels */}
      <div
        aria-hidden="true"
        className="grid gap-2.5 sm:gap-3.5"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
      >
        {data.map((item) => (
          <span
            key={item.id}
            title={item.label}
            className="type-label text-[0.625rem] sm:text-[0.6875rem] text-slate-ink text-center truncate"
          >
            {item.shortLabel}
          </span>
        ))}
      </div>
    </div>
  );
}
