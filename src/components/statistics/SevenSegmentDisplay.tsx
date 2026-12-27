import { useId, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

/**
 * Standard 7-segment bitmask order: [a, b, c, d, e, f, g]
 *      aaa
 *     f   b
 *      ggg
 *     e   c
 *      ddd
 */
const SEGMENT_MAP: Record<string, readonly number[]> = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

/** Beveled polygon points for each segment inside a 56 × 96 digit viewBox */
const SEGMENT_POLYGONS: readonly string[] = [
  '10,4 46,4 40,12 16,12',       // a — top
  '48,7 54,13 54,43 47,47 42,41 42,14', // b — top-right
  '47,49 54,53 54,83 48,89 42,82 42,55', // c — bottom-right
  '16,84 40,84 46,92 10,92',     // d — bottom
  '2,53 9,49 14,55 14,82 8,89 2,83',     // e — bottom-left
  '8,7 14,14 14,41 9,47 2,43 2,13',      // f — top-left
  '11,48 17,43 39,43 45,48 39,53 17,53', // g — middle
];

export interface SevenSegmentDisplayProps {
  /** Exact numerical value or preformatted string (supports 0–9, '.', ':', '-'). */
  value: number | string;
  /** Minimum integer digit slots (pads left with leading dim/zero slots). */
  minDigits?: number;
  /** Active segment accent tone. */
  tone?: 'navy' | 'orange';
  /** Visual height scale for the digit SVG. */
  digitClassName?: string;
  /** Trigger state controlled by parent timeline (true starts/plays sequence). */
  active?: boolean;
  /** Optional accessible label override. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Lightweight SVG seven-segment numerical display inspired by precision
 * laboratory readouts. Exposes an exact static text equivalent to screen readers.
 */
export function SevenSegmentDisplay({
  value,
  minDigits = 3,
  tone = 'navy',
  digitClassName = 'h-20 sm:h-28 lg:h-36 w-auto',
  active = true,
  ariaLabel,
  className,
}: SevenSegmentDisplayProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  const finalText = useMemo(() => {
    const raw = typeof value === 'number' ? String(Math.round(value)) : value;
    if (/^\d+$/.test(raw) && raw.length < minDigits) {
      return raw.padStart(minDigits, '0');
    }
    return raw;
  }, [value, minDigits]);

  const chars = useMemo(() => finalText.split(''), [finalText]);
  const activeColor =
    tone === 'orange' ? 'var(--palette-orange)' : 'var(--palette-navy)';
  const inactiveColor = 'rgba(16, 27, 53, 0.075)';
  const inactiveStroke = 'rgba(16, 27, 53, 0.11)';

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const digitEls = Array.from(root.querySelectorAll<SVGGElement>('[data-seg-digit]'));
      if (digitEls.length === 0) return;

      const finalNum = typeof value === 'number' ? value : parseInt(finalText.replace(/[^\d]/g, ''), 10);
      const isNumeric = !Number.isNaN(finalNum) && /^\d+$/.test(finalText);
      const tl = gsap.timeline();

      // Stage 1: subtle progressive illumination across all segment matrices
      digitEls.forEach((digitEl, dIdx) => {
        const segs = Array.from(digitEl.querySelectorAll<SVGPolygonElement>('[data-seg]'));
        tl.fromTo(
          segs,
          { fillOpacity: 0.25 },
          {
            fillOpacity: 1,
            duration: 0.32,
            stagger: 0.025,
            ease: GSAP_EASE.content,
            clearProps: 'fillOpacity',
          },
          dIdx * 0.08,
        );
      });

      // Stage 2: brief calibrated count-in resolving cleanly onto final segments
      if (isNumeric && finalNum > 0) {
        const applyText = (text: string) => {
          const padded = text.padStart(chars.length, '0').slice(-chars.length);
          digitEls.forEach((digitEl, idx) => {
            const ch = padded[idx] ?? ' ';
            const mask = SEGMENT_MAP[ch] ?? SEGMENT_MAP[' '];
            const segs = digitEl.querySelectorAll<SVGPolygonElement>('[data-seg]');
            segs.forEach((seg, sIdx) => {
              const on = mask[sIdx] === 1;
              seg.setAttribute('fill', on ? activeColor : inactiveColor);
              seg.setAttribute('stroke', on ? activeColor : inactiveStroke);
            });
          });
        };

        const proxy = { n: 0 };
        applyText('0');
        tl.to(
          proxy,
          {
            n: finalNum,
            duration: 1.15,
            ease: 'power3.out',
            onUpdate: () => applyText(String(Math.round(proxy.n))),
            onComplete: () => applyText(finalText),
          },
          0.08,
        );
      }
    },
    { scope: rootRef, dependencies: [active, finalText, prefersReducedMotion, activeColor] },
  );

  return (
    <div
      ref={rootRef}
      role="img"
      aria-labelledby={labelId}
      className={cn('inline-flex items-end gap-2.5 sm:gap-3.5 select-none', className)}
    >
      <span id={labelId} className="sr-only">
        {ariaLabel ?? finalText}
      </span>

      {chars.map((char, idx) => {
        if (char === '.') {
          return (
            <svg
              key={`dot-${idx}`}
              viewBox="0 0 16 96"
              fill="none"
              aria-hidden="true"
              className={cn('shrink-0', digitClassName)}
            >
              <rect x="2" y="80" width="12" height="12" fill="var(--palette-orange)" />
            </svg>
          );
        }

        if (char === ':') {
          return (
            <svg
              key={`colon-${idx}`}
              viewBox="0 0 16 96"
              fill="none"
              aria-hidden="true"
              className={cn('shrink-0', digitClassName)}
            >
              <rect x="2" y="28" width="12" height="12" fill="var(--palette-orange)" />
              <rect x="2" y="56" width="12" height="12" fill="var(--palette-orange)" />
            </svg>
          );
        }

        const mask = SEGMENT_MAP[char] ?? SEGMENT_MAP[' '];
        return (
          <svg
            key={`d-${idx}`}
            viewBox="0 0 56 96"
            fill="none"
            aria-hidden="true"
            className={cn('shrink-0', digitClassName)}
          >
            <g data-seg-digit>
              {SEGMENT_POLYGONS.map((points, sIdx) => {
                const isOn = mask[sIdx] === 1;
                return (
                  <polygon
                    key={sIdx}
                    data-seg
                    points={points}
                    fill={isOn ? activeColor : inactiveColor}
                    stroke={isOn ? activeColor : inactiveStroke}
                    strokeWidth="0.75"
                  />
                );
              })}
            </g>
          </svg>
        );
      })}
    </div>
  );
}
