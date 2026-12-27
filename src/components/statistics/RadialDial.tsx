import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface RadialDialProps {
  /** Number of radial tick marks (e.g., 24 ticks for 24 participating classes). */
  tickCount?: number;
  /** Optional verified central numeric value. */
  value?: number | string;
  /** Optional short caption beneath the value. */
  unitLabel?: string;
  /** Position index for the Signature Orange accent marker (0..tickCount-1). */
  accentTickIndex?: number;
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible label for screen readers (if omitted, treated as decorative). */
  ariaLabel?: string;
  className?: string;
}

/**
 * Precision circular instrument dial with radial tick marks, fine navy strokes,
 * Signature Orange index marker, and optional central statistic.
 */
export function RadialDial({
  tickCount = 24,
  value,
  unitLabel,
  accentTickIndex = 0,
  active = true,
  ariaLabel,
  className,
}: RadialDialProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const size = 188;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 82;

  const ticks = useMemo(() => {
    return Array.from({ length: tickCount }, (_, i) => {
      const angle = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
      const isMajor = i % Math.max(1, Math.round(tickCount / 4)) === 0;
      const isAccent = i === accentTickIndex;
      const innerR = outerR - (isAccent ? 18 : isMajor ? 14 : 9);
      return {
        x1: cx + Math.cos(angle) * innerR,
        y1: cy + Math.sin(angle) * innerR,
        x2: cx + Math.cos(angle) * outerR,
        y2: cy + Math.sin(angle) * outerR,
        isMajor,
        isAccent,
      };
    });
  }, [tickCount, accentTickIndex, cx, cy]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const tickEls = root.querySelectorAll<SVGLineElement>('[data-dial-tick]');
      const centerNum = root.querySelector<HTMLSpanElement>('[data-dial-num]');
      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      tl.fromTo(
        tickEls,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, stagger: 0.024, clearProps: 'opacity' },
        0,
      );

      if (centerNum && typeof value === 'number') {
        const proxy = { v: 0 };
        tl.to(
          proxy,
          {
            v: value,
            duration: 1.0,
            ease: 'power3.out',
            onUpdate: () => {
              centerNum.textContent = String(Math.round(proxy.v));
            },
            onComplete: () => {
              centerNum.textContent = String(value);
            },
          },
          0.12,
        );
      }
    },
    { scope: rootRef, dependencies: [active, value, prefersReducedMotion] },
  );

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-flex items-center justify-center', className)}
      aria-hidden={value === undefined && !ariaLabel ? true : undefined}
    >
      {(ariaLabel || value !== undefined) && (
        <span className="sr-only">
          {ariaLabel ?? `${value}${unitLabel ? ` ${unitLabel}` : ''}`}
        </span>
      )}

      <svg
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        aria-hidden="true"
        className="w-40 h-40 sm:w-44 sm:h-44 lg:w-48 lg:h-48"
      >
        {/* Outer fine crosshair ring */}
        <circle
          cx={cx}
          cy={cy}
          r={outerR + 4}
          stroke="rgba(16, 27, 53, 0.14)"
          strokeWidth="1"
        />

        {/* Inner reference circle */}
        <circle
          cx={cx}
          cy={cy}
          r={outerR - 22}
          stroke="rgba(16, 27, 53, 0.12)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />

        {/* Staggered radial ticks */}
        {ticks.map((tick, idx) => (
          <line
            key={idx}
            data-dial-tick
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={
              tick.isAccent
                ? 'var(--palette-orange)'
                : tick.isMajor
                  ? 'var(--palette-navy)'
                  : 'rgba(16, 27, 53, 0.35)'
            }
            strokeWidth={tick.isAccent ? 2.75 : tick.isMajor ? 1.5 : 1}
          />
        ))}
      </svg>

      {value !== undefined && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center pointer-events-none"
        >
          <span
            data-dial-num
            className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2rem,1.6rem+1.2vw,2.75rem)]"
          >
            {value}
          </span>
          {unitLabel && (
            <span className="type-label text-slate-ink text-[0.625rem] tracking-[0.14em]">
              {unitLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
