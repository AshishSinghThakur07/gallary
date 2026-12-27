import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface AnimatedGaugeProps {
  /** Verified current value. */
  value: number;
  /** Meaningful confirmed maximum / capacity / target. */
  max: number;
  /** Optional unit label displayed beneath the central numeral. */
  unitLabel?: string;
  /** Total radial tick marks along the semicircle. */
  tickCount?: number;
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible label for screen readers. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Half-circle scientific instrument gauge with radial ticks, Signature Orange
 * progress arc, animated Deep Navy needle, and crisp central readout.
 */
export function AnimatedGauge({
  value,
  max,
  unitLabel,
  tickCount = 12,
  active = true,
  ariaLabel,
  className,
}: AnimatedGaugeProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const safeMax = Math.max(1, max);
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const ratio = clampedValue / safeMax;

  const cx = 150;
  const cy = 148;
  const radius = 112;
  const arcLength = Math.PI * radius;
  const targetOffset = arcLength * (1 - ratio);
  const targetRotation = -90 + ratio * 180; // -90deg (left) -> +90deg (right)

  const ticks = useMemo(() => {
    return Array.from({ length: tickCount + 1 }, (_, i) => {
      const t = i / tickCount;
      const angleRad = Math.PI + t * Math.PI;
      const isMajor = i % Math.max(1, Math.round(tickCount / 6)) === 0;
      const innerR = radius - (isMajor ? 18 : 11);
      const outerR = radius - 4;
      return {
        x1: cx + Math.cos(angleRad) * innerR,
        y1: cy + Math.sin(angleRad) * innerR,
        x2: cx + Math.cos(angleRad) * outerR,
        y2: cy + Math.sin(angleRad) * outerR,
        isMajor,
      };
    });
  }, [tickCount]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const arc = root.querySelector<SVGPathElement>('[data-gauge-arc]');
      const needle = root.querySelector<SVGGElement>('[data-gauge-needle]');
      const tickEls = root.querySelectorAll<SVGLineElement>('[data-gauge-tick]');
      const numEl = root.querySelector<HTMLSpanElement>('[data-gauge-num]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      tl.fromTo(
        tickEls,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, stagger: 0.02, clearProps: 'opacity' },
        0,
      );

      if (arc) {
        gsap.set(arc, { strokeDasharray: arcLength, strokeDashoffset: arcLength });
        tl.to(arc, { strokeDashoffset: targetOffset, duration: 1.2 }, 0.08);
      }

      if (needle) {
        gsap.set(needle, { rotation: -90, svgOrigin: `${cx} ${cy}` });
        tl.to(
          needle,
          { rotation: targetRotation, duration: 1.28, ease: 'power3.out' },
          0.08,
        );
      }

      if (numEl) {
        const proxy = { v: 0 };
        tl.to(
          proxy,
          {
            v: clampedValue,
            duration: 1.15,
            ease: 'power3.out',
            onUpdate: () => {
              numEl.textContent = String(Math.round(proxy.v));
            },
            onComplete: () => {
              numEl.textContent = String(clampedValue);
            },
          },
          0.08,
        );
      }
    },
    { scope: rootRef, dependencies: [active, clampedValue, targetOffset, targetRotation, prefersReducedMotion] },
  );

  return (
    <div ref={rootRef} className={cn('relative flex flex-col items-center w-full', className)}>
      <span className="sr-only">
        {ariaLabel ?? `${clampedValue} of ${safeMax}${unitLabel ? ` ${unitLabel}` : ''}`}
      </span>

      <svg
        viewBox="0 0 300 176"
        fill="none"
        aria-hidden="true"
        className="w-full max-w-[340px] h-auto overflow-visible"
      >
        {/* Subtle semicircular reference track */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          stroke="rgba(16, 27, 53, 0.14)"
          strokeWidth="6"
          strokeLinecap="butt"
        />

        {/* Animated Signature Orange progress arc */}
        <path
          data-gauge-arc
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          stroke="var(--palette-orange)"
          strokeWidth="6"
          strokeLinecap="butt"
          strokeDasharray={arcLength}
          strokeDashoffset={targetOffset}
        />

        {/* Precision radial tick marks */}
        {ticks.map((tick, idx) => (
          <line
            key={idx}
            data-gauge-tick
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.isMajor ? 'var(--palette-navy)' : 'rgba(16, 27, 53, 0.35)'}
            strokeWidth={tick.isMajor ? 1.5 : 1}
          />
        ))}

        {/* Scale endpoint labels */}
        <text
          x={cx - radius}
          y={cy + 20}
          textAnchor="middle"
          fill="var(--palette-slate-ink)"
          fontSize="11"
          fontFamily="var(--font-sans)"
          fontWeight="600"
        >
          0
        </text>
        <text
          x={cx + radius}
          y={cy + 20}
          textAnchor="middle"
          fill="var(--palette-navy)"
          fontSize="11"
          fontFamily="var(--font-sans)"
          fontWeight="700"
        >
          {safeMax}
        </text>

        {/* Animated Deep Navy needle */}
        <g
          data-gauge-needle
          transform={`rotate(${targetRotation} ${cx} ${cy})`}
        >
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - radius + 24}
            stroke="var(--palette-navy)"
            strokeWidth="2.5"
            strokeLinecap="square"
          />
          <circle cx={cx} cy={cy - radius + 24} r="3" fill="var(--palette-red)" />
        </g>

        {/* Pivot cap */}
        <circle cx={cx} cy={cy} r="6.5" fill="var(--palette-navy)" />
        <circle cx={cx} cy={cy} r="2.5" fill="var(--palette-ivory)" />
      </svg>

      {/* Large central numerical readout anchored cleanly under the pivot */}
      <div
        aria-hidden="true"
        className="flex flex-col items-center gap-1 -mt-2 text-center"
      >
        <div className="inline-flex items-baseline gap-1.5 font-display font-bold type-tabular leading-none">
          <span
            data-gauge-num
            className="text-navy text-[clamp(2.25rem,1.8rem+1.6vw,3.25rem)] tracking-[-0.04em]"
          >
            {clampedValue}
          </span>
          <span className="text-slate-ink text-[1.125rem] font-medium">
            / {safeMax}
          </span>
        </div>
        {unitLabel && (
          <span className="type-label text-slate-ink">{unitLabel}</span>
        )}
      </div>
    </div>
  );
}
