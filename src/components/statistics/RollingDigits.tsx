import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface RollingDigitsProps {
  /** Verified integer value to display. */
  value: number;
  /** Optional prefix / suffix rendered beside the rolling digits. */
  prefix?: string;
  suffix?: string;
  /** Number of extra digit cycles before settling (keep restrained: 0–1). */
  cycles?: number;
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Custom font sizing class. */
  digitClassName?: string;
  /** Accessible label override. */
  ariaLabel?: string;
  className?: string;
}

const DIGIT_WHEEL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Independent vertical-rolling odometer digit columns inspired by mechanical
 * counters. Uses masked GSAP yPercent transforms and reserves exact width.
 */
export function RollingDigits({
  value,
  prefix = '',
  suffix = '',
  cycles = 0,
  active = true,
  digitClassName = 'text-[clamp(3.25rem,2.1rem+3.4vw,5.25rem)]',
  ariaLabel,
  className,
}: RollingDigitsProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const formatted = useMemo(() => String(Math.round(Math.max(0, value))), [value]);
  const chars = useMemo(() => formatted.split(''), [formatted]);

  const wheelItems = useMemo(() => {
    const repeats = cycles + 1;
    const out: number[] = [];
    for (let r = 0; r < repeats; r += 1) {
      out.push(...DIGIT_WHEEL);
    }
    return out;
  }, [cycles]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion) return;

      const columns = root.querySelectorAll<HTMLSpanElement>('[data-odo-col]');
      columns.forEach((col, idx) => {
        const targetDigit = Number(col.dataset.target ?? '0');
        const targetIndex = cycles * 10 + targetDigit;
        const pct = -(targetIndex / wheelItems.length) * 100;

        if (!active) {
          gsap.set(col, { yPercent: pct });
          return;
        }

        gsap.fromTo(
          col,
          { yPercent: 0 },
          {
            yPercent: pct,
            duration: 1.05 + idx * 0.14,
            delay: idx * 0.08,
            ease: 'power3.out',
          },
        );
      });
    },
    { scope: rootRef, dependencies: [active, formatted, cycles, wheelItems.length, prefersReducedMotion] },
  );

  return (
    <div
      ref={rootRef}
      className={cn(
        'inline-flex items-baseline font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em]',
        digitClassName,
        className,
      )}
    >
      <span className="sr-only">{ariaLabel ?? `${prefix}${formatted}${suffix}`}</span>

      {prefix && (
        <span aria-hidden="true" className="mr-0.5 text-orange">
          {prefix}
        </span>
      )}

      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((char, idx) => {
          const digit = Number(char);
          if (Number.isNaN(digit)) {
            return (
              <span key={`sep-${idx}`} className="inline-block">
                {char}
              </span>
            );
          }

          if (prefersReducedMotion) {
            return (
              <span key={`static-${idx}`} className="inline-block w-[0.64em] text-center">
                {char}
              </span>
            );
          }

          return (
            <span
              key={`col-${idx}`}
              className="relative inline-block overflow-hidden h-[1.06em] w-[0.65em] align-bottom"
            >
              <span
                data-odo-col
                data-target={digit}
                className="flex flex-col will-change-transform"
              >
                {wheelItems.map((num, wIdx) => (
                  <span
                    key={wIdx}
                    className="flex items-center justify-center shrink-0 h-[1.06em] leading-none"
                  >
                    {num}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>

      {suffix && (
        <span aria-hidden="true" className="ml-0.5 text-red">
          {suffix}
        </span>
      )}
    </div>
  );
}
