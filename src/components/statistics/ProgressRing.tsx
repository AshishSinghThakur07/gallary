import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface ProgressRingProps {
  /** Verified current count. */
  value: number;
  /** Verified denominator / total. */
  max: number;
  /** Short center caption below the percentage/ratio. */
  centerLabel?: string;
  /** Optional display format inside the ring. */
  displayMode?: 'percent' | 'ratio';
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible text equivalent for screen readers. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Minimal circular completion ring built with SVG stroke-dasharray / stroke-dashoffset
 * and fine outer instrument markings.
 */
export function ProgressRing({
  value,
  max,
  centerLabel,
  displayMode = 'percent',
  active = true,
  ariaLabel,
  className,
}: ProgressRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const safeMax = Math.max(1, max);
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const ratio = clampedValue / safeMax;
  const percent = Math.round(ratio * 100);

  const size = 188;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - ratio);

  const ticks = useMemo(() => {
    const count = 24;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const isMajor = i % 6 === 0;
      const r1 = radius + 12;
      const r2 = radius + (isMajor ? 20 : 16);
      return {
        x1: cx + Math.cos(angle) * r1,
        y1: cy + Math.sin(angle) * r1,
        x2: cx + Math.cos(angle) * r2,
        y2: cy + Math.sin(angle) * r2,
        isMajor,
      };
    });
  }, [cx, cy]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const progressCircle = root.querySelector<SVGCircleElement>('[data-ring-progress]');
      const numEl = root.querySelector<HTMLSpanElement>('[data-ring-num]');
      const tickEls = root.querySelectorAll<SVGLineElement>('[data-ring-tick]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      tl.fromTo(
        tickEls,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, stagger: 0.015, clearProps: 'opacity' },
        0,
      );

      if (progressCircle) {
        gsap.set(progressCircle, {
          strokeDasharray: circumference,
          strokeDashoffset: circumference,
        });
        tl.to(
          progressCircle,
          { strokeDashoffset: targetOffset, duration: 1.35, ease: 'power3.out' },
          0.1,
        );
      }

      if (numEl) {
        const targetNum = displayMode === 'percent' ? percent : clampedValue;
        const suffix = displayMode === 'percent' ? '%' : '';
        const proxy = { v: 0 };
        tl.to(
          proxy,
          {
            v: targetNum,
            duration: 1.25,
            ease: 'power3.out',
            onUpdate: () => {
              numEl.textContent = `${Math.round(proxy.v)}${suffix}`;
            },
            onComplete: () => {
              numEl.textContent = `${targetNum}${suffix}`;
            },
          },
          0.1,
        );
      }
    },
    { scope: rootRef, dependencies: [active, clampedValue, percent, targetOffset, displayMode, prefersReducedMotion] },
  );

  return (
    <div ref={rootRef} className={cn('relative inline-flex items-center justify-center', className)}>
      <span className="sr-only">
        {ariaLabel ?? `${clampedValue} of ${safeMax} (${percent}%)${centerLabel ? ` ${centerLabel}` : ''}`}
      </span>

      <svg
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        aria-hidden="true"
        className="w-40 h-40 sm:w-44 sm:h-44 lg:w-48 lg:h-48"
      >
        {/* Outer fine radial markings */}
        {ticks.map((tick, idx) => (
          <line
            key={idx}
            data-ring-tick
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.isMajor ? 'var(--palette-navy)' : 'rgba(16, 27, 53, 0.28)'}
            strokeWidth={tick.isMajor ? 1.5 : 1}
          />
        ))}

        {/* Track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke="rgba(16, 27, 53, 0.12)"
          strokeWidth="5"
        />

        {/* Animated Signature Orange ring */}
        <circle
          data-ring-progress
          cx={cx}
          cy={cy}
          r={radius}
          stroke="var(--palette-orange)"
          strokeWidth="5"
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={targetOffset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </svg>

      {/* Center typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center pointer-events-none"
      >
        <div className="inline-flex items-baseline gap-0.5 font-display font-bold type-tabular text-navy leading-none">
          <span
            data-ring-num
            className="text-[clamp(1.875rem,1.5rem+1.1vw,2.5rem)] tracking-[-0.04em]"
          >
            {displayMode === 'percent' ? `${percent}%` : clampedValue}
          </span>
          {displayMode === 'ratio' && (
            <span className="text-[1rem] text-slate-ink font-medium">/{safeMax}</span>
          )}
        </div>
        {centerLabel && (
          <span className="type-label text-slate-ink text-[0.625rem] tracking-[0.14em]">
            {centerLabel}
          </span>
        )}
      </div>
    </div>
  );
}
