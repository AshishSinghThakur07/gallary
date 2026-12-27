import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';
import { cn } from '@/lib/cn';

export interface TileVisualHandle {
  play: () => void;
  settle: () => void;
}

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
};

const SEGMENT_POLYGONS: readonly string[] = [
  '10,4 46,4 40,12 16,12',
  '48,7 54,13 54,43 47,47 42,41 42,14',
  '47,49 54,53 54,83 48,89 42,82 42,55',
  '16,84 40,84 46,92 10,92',
  '2,53 9,49 14,55 14,82 8,89 2,83',
  '8,7 14,14 14,41 9,47 2,43 2,13',
  '11,48 17,43 39,43 45,48 39,53 17,53',
];

const ON_COLOR = '#101B35';
const OFF_COLOR = 'rgba(16, 27, 53, 0.08)';
const ON_ORANGE = '#FF8500';

/**
 * Tile 01 — Compact Seven-Segment Digital Readout (850ms hover segment shuffle).
 */
export const CompactSegmentReadout = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactSegmentReadout({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const finalStr = useMemo(() => String(Math.round(value)).padStart(3, '0'), [value]);
  const chars = useMemo(() => finalStr.split(''), [finalStr]);

  const applyDigits = (str: string) => {
    const root = rootRef.current;
    if (!root) return;
    const padded = str.padStart(chars.length, '0').slice(-chars.length);
    const groups = root.querySelectorAll<SVGGElement>('[data-seg-g]');
    groups.forEach((g, idx) => {
      const mask = SEGMENT_MAP[padded[idx] ?? '0'] ?? SEGMENT_MAP['0'];
      const polys = g.querySelectorAll<SVGPolygonElement>('polygon');
      polys.forEach((p, sIdx) => {
        p.setAttribute('fill', mask[sIdx] === 1 ? ON_COLOR : OFF_COLOR);
      });
    });
  };

  useImperativeHandle(ref, () => ({
    play() {
      if (reducedMotion) return;
      tlRef.current?.kill();
      const proxy = { step: 0 };
      const shuffleFrames = ['048', '888', '106', '279', '134', '142', finalStr];
      const tl = gsap.timeline();

      tl.to(
        proxy,
        {
          step: shuffleFrames.length - 1,
          duration: 0.72,
          ease: 'power2.out',
          onUpdate: () => {
            const idx = Math.min(shuffleFrames.length - 1, Math.round(proxy.step));
            applyDigits(shuffleFrames[idx]);
          },
          onComplete: () => applyDigits(finalStr),
        },
        0,
      );

      if (lineRef.current) {
        tl.fromTo(
          lineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.85, ease: 'power3.out' },
          0,
        );
      }
      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      applyDigits(finalStr);
      if (lineRef.current) {
        gsap.set(lineRef.current, { scaleX: 1 });
      }
    },
  }));

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-col items-start gap-2 select-none">
      <div className="inline-flex items-end gap-2">
        {chars.map((ch, idx) => {
          const mask = SEGMENT_MAP[ch] ?? SEGMENT_MAP['0'];
          return (
            <svg
              key={idx}
              viewBox="0 0 56 96"
              fill="none"
              className="h-[3.1rem] sm:h-[3.65rem] lg:h-[4.15rem] w-auto shrink-0"
            >
              <g data-seg-g>
                {SEGMENT_POLYGONS.map((pts, sIdx) => (
                  <polygon key={sIdx} points={pts} fill={mask[sIdx] === 1 ? ON_COLOR : OFF_COLOR} />
                ))}
              </g>
            </svg>
          );
        })}
      </div>
      <div className="flex flex-col gap-1 w-full max-w-[144px]">
        <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink">
          {microLabel}
        </span>
        <span
          ref={lineRef}
          className="block h-[2px] w-full bg-orange origin-left"
        />
      </div>
    </div>
  );
});

const REEL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Tile 02 — Staggered Mechanical Odometer Counter (900ms hover roll).
 */
export const CompactOdometer = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactOdometer({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const chars = useMemo(() => String(Math.round(value)).split(''), [value]);
  const wheel = useMemo(() => [...REEL_DIGITS, ...REEL_DIGITS], []);
