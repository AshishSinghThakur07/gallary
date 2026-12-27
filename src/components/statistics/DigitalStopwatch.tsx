import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface DigitalStopwatchProps {
  /** Optional verified future timestamp (ISO string or ms) for a genuine live countdown. */
  targetTimestamp?: number | string;
  /** Discrete configured count mode (e.g. programme parts when no timestamp is confirmed). */
  value?: number;
  /** Total segments/units for progress tick highlight. */
  maxUnits?: number;
  /** Short readout caption inside the instrument face. */
  unitLabel?: string;
  /** Status text shown under the instrument. */
  statusText?: string;
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible label for screen readers. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Digital stopwatch-inspired instrument panel.
 * Supports either a genuine live countdown derived from a verified timestamp OR
 * a discrete configured sequence counter (never inventing fake timestamps).
 */
export function DigitalStopwatch({
  targetTimestamp,
  value = 0,
  maxUnits = 5,
  unitLabel = 'PARTS',
  statusText,
  active = true,
  ariaLabel,
  className,
}: DigitalStopwatchProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const parsedTarget = useMemo(() => {
    if (targetTimestamp === undefined) return null;
    const ms = typeof targetTimestamp === 'number' ? targetTimestamp : Date.parse(targetTimestamp);
    return Number.isNaN(ms) ? null : ms;
  }, [targetTimestamp]);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (parsedTarget === null) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [parsedTarget]);

  const countdown = useMemo(() => {
    if (parsedTarget === null) return null;
    const diff = Math.max(0, Math.floor((parsedTarget - nowMs) / 1000));
    const hrs = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    return {
      display: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      secs,
    };
  }, [parsedTarget, nowMs]);

  const paddedValue = String(Math.round(value)).padStart(2, '0');
  const tickCount = 20;

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active || countdown) return;

      const numEl = root.querySelector<HTMLSpanElement>('[data-sw-num]');
      const ticks = root.querySelectorAll<HTMLSpanElement>('[data-sw-tick]');
      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      tl.fromTo(
        ticks,
        { opacity: 0.15 },
        { opacity: 1, duration: 0.25, stagger: 0.03, clearProps: 'opacity' },
        0,
      );

      if (numEl) {
        const proxy = { v: 1 };
        tl.to(
          proxy,
          {
            v: value,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => {
              numEl.textContent = String(Math.round(proxy.v)).padStart(2, '0');
            },
            onComplete: () => {
              numEl.textContent = paddedValue;
            },
          },
          0.08,
        );
      }
    },
    { scope: rootRef, dependencies: [active, value, paddedValue, countdown, prefersReducedMotion] },
  );

  const activeTicks = countdown
    ? Math.round(((countdown.secs % 60) / 60) * tickCount)
    : Math.round((Math.min(value, maxUnits) / Math.max(1, maxUnits)) * tickCount);

  return (
    <div
      ref={rootRef}
      className={cn(
        'relative flex flex-col justify-between gap-5 p-5 border border-navy/20 bg-white rounded-none w-full',
        className,
      )}
    >
      <span className="sr-only">
        {ariaLabel ?? (countdown ? `${countdown.display} remaining` : `${paddedValue} ${unitLabel}`)}
      </span>

      {/* Top instrument header */}
      <div aria-hidden="true" className="flex items-center justify-between gap-2 pb-3 border-b border-ivory-rule">
        <span className="type-label text-slate-ink text-[0.625rem] tracking-[0.16em]">
          {countdown ? 'T-MINUS' : 'SEQUENCE'}
        </span>
        <span className="inline-flex items-center gap-1.5 type-label text-navy text-[0.625rem]">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-orange" />
          <span>{countdown ? 'LIVE' : 'IST'}</span>
        </span>
      </div>

      {/* Main digital readout */}
      <div aria-hidden="true" className="flex items-baseline gap-2 font-display font-bold type-tabular text-navy leading-none">
        {countdown ? (
          <span className="text-[clamp(1.75rem,1.4rem+1vw,2.375rem)] tracking-[-0.02em]">
            {countdown.display}
          </span>
        ) : (
          <>
            <span className="text-navy/25 text-[clamp(2rem,1.5rem+1.2vw,2.75rem)] tracking-[-0.04em]">
              01:
            </span>
            <span
              data-sw-num
              className="text-navy text-[clamp(2.5rem,1.8rem+1.6vw,3.5rem)] tracking-[-0.04em]"
            >
              {paddedValue}
            </span>
          </>
        )}
      </div>

      {/* Discrete timing tick rail */}
      <div aria-hidden="true" className="flex items-center justify-between gap-1">
        {Array.from({ length: tickCount }, (_, i) => (
          <span
            key={i}
            data-sw-tick
            className={cn(
              'block w-px',
              i % 5 === 0 ? 'h-3.5' : 'h-2',
              i < activeTicks ? 'bg-orange' : 'bg-navy/20',
            )}
          />
        ))}
      </div>

      {/* Footer note */}
      <div aria-hidden="true" className="flex items-baseline justify-between gap-2 pt-2 border-t border-ivory-rule">
        <span className="type-label text-navy text-[0.625rem]">{unitLabel}</span>
        {statusText && (
          <span className="type-label text-slate-ink text-[0.625rem] text-right">
            {statusText}
          </span>
        )}
      </div>
    </div>
  );
}
