import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(ScrollTrigger);

export interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  duration?: number;
  delay?: number;
  className?: string;
}

/**
 * Accessible GSAP ScrollTrigger counter.
 *
 * - Reserves final formatted width via an invisible sr-only/layout ghost so digits
 *   never shift horizontally during animation.
 * - Exposes the exact final value immediately to screen readers.
 * - Animates once per visit and renders statically under prefers-reduced-motion.
 */
export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  locale = 'en-US',
  duration = 1.15,
  delay = 0,
  className,
}: AnimatedCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement>(null);
  const displayRef = useRef<HTMLSpanElement>(null);

  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    [locale],
  );
  const formattedFinal = `${prefix}${formatter.format(value)}${suffix}`;

  useEffect(() => {
    const root = rootRef.current;
    const display = displayRef.current;
    if (!root || !display || prefersReducedMotion || value === 0) return;

    const ctx = gsap.context(() => {
      const proxy = { current: 0 };
      gsap.to(proxy, {
        current: value,
        duration,
        delay,
        ease: GSAP_EASE.entrance,
        scrollTrigger: {
          trigger: root,
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          display.textContent = `${prefix}${formatter.format(Math.round(proxy.current))}${suffix}`;
        },
        onComplete: () => {
          display.textContent = formattedFinal;
        },
      });
    }, root);

    return () => ctx.revert();
  }, [value, prefix, suffix, formatter, formattedFinal, duration, delay, prefersReducedMotion]);

  return (
    <span
      ref={rootRef}
      className={cn('relative inline-block type-tabular leading-none', className)}
    >
      {/* Screen readers always read the exact final value; reserves exact horizontal width */}
      <span className={prefersReducedMotion ? undefined : 'invisible select-none'}>
        {formattedFinal}
      </span>
      {!prefersReducedMotion && (
        <span
          ref={displayRef}
          aria-hidden="true"
          className="absolute inset-0 inline-block"
        >
          {formattedFinal}
        </span>
      )}
    </span>
  );
}
