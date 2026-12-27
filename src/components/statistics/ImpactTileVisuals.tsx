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

  const getPct = (digit: number, cycle = 0) => -(((cycle * 10 + digit) / wheel.length) * 100);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const cols = root.querySelectorAll<HTMLSpanElement>('[data-roll-col]');
    cols.forEach((col, i) => {
      const target = Number(chars[i] ?? '0');
      gsap.set(col, { yPercent: getPct(target, 0) });
    });
    return () => {
      tlRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chars, reducedMotion]);

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const cols = root.querySelectorAll<HTMLSpanElement>('[data-roll-col]');
      const tl = gsap.timeline();
      cols.forEach((col, i) => {
        const target = Number(chars[i] ?? '0');
        tl.fromTo(
          col,
          { yPercent: getPct(target, 0) },
          {
            yPercent: getPct(target, 1),
            duration: 0.72 + i * 0.08,
            ease: 'power3.out',
          },
          i * 0.055,
        );
      });
      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      const cols = root.querySelectorAll<HTMLSpanElement>('[data-roll-col]');
      cols.forEach((col, i) => {
        const target = Number(chars[i] ?? '0');
        gsap.set(col, { yPercent: getPct(target, 0) });
      });
    },
  }));

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-col items-start gap-2 select-none">
      <div className="inline-flex items-baseline font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.85rem,2.2rem+2.1vw,4.6rem)]">
        {chars.map((ch, idx) =>
          reducedMotion ? (
            <span key={idx} className="inline-block w-[0.64em] text-center">
              {ch}
            </span>
          ) : (
            <span
              key={idx}
              className="relative inline-block overflow-hidden h-[1.04em] w-[0.64em] align-bottom"
            >
              <span data-roll-col className="flex flex-col will-change-transform">
                {wheel.map((n, wi) => (
                  <span key={wi} className="flex items-center justify-center shrink-0 h-[1.04em]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          ),
        )}
      </div>
      <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink">
        {microLabel}
      </span>
    </div>
  );
});

/**
 * Tile 03 — Seven Sequential Discipline Segments (850ms hover initialization).
 */
export const CompactZoneSegments = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactZoneSegments({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const total = Math.max(1, value);

  const settleVisuals = () => {
    const root = rootRef.current;
    if (!root) return;
    if (numRef.current) numRef.current.textContent = String(total).padStart(2, '0');
    const blocks = root.querySelectorAll<HTMLSpanElement>('[data-zone-seg]');
    blocks.forEach((b, i) => {
      b.style.backgroundColor = i === total - 1 ? ON_ORANGE : ON_COLOR;
      b.style.transform = 'scaleY(1)';
    });
  };

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const blocks = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-zone-seg]'));
      blocks.forEach((b) => {
        b.style.backgroundColor = OFF_COLOR;
        b.style.transform = 'scaleY(0.55)';
      });

      const tl = gsap.timeline();
      blocks.forEach((b, idx) => {
        tl.to(
          b,
          {
            backgroundColor: idx === blocks.length - 1 ? ON_ORANGE : ON_COLOR,
            scaleY: 1,
            duration: 0.22,
            ease: 'power2.out',
            onStart: () => {
              if (numRef.current) {
                numRef.current.textContent = String(idx + 1).padStart(2, '0');
              }
            },
          },
          0.08 + idx * 0.085,
        );
      });
      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleVisuals();
    },
  }));

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-col items-start gap-2.5 select-none w-full">
      <span
        ref={numRef}
        className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.85rem,2.2rem+2.1vw,4.6rem)]"
      >
        {String(total).padStart(2, '0')}
      </span>

      <div className="flex items-center gap-1.5 w-full max-w-[230px]">
        {Array.from({ length: total }, (_, idx) => {
          const theme = EXHIBITION_THEMES[idx];
          return (
            <span
              key={idx}
              data-zone-seg
              title={theme ? `${theme.code} — ${theme.title}` : `Zone ${idx + 1}`}
              className={cn(
                'block flex-1 h-4 rounded-none origin-bottom transition-colors',
                idx === total - 1 ? 'bg-orange' : 'bg-navy',
              )}
            />
          );
        })}
      </div>

      <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink">
        {microLabel}
      </span>
    </div>
  );
});

/**
 * Tile 04 — Modular Mechanical Flip Counter (850ms staggered flip/shuffle).
 */
export const CompactFlipCounter = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactFlipCounter({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const digits = useMemo(() => String(Math.round(value)).padStart(2, '0').split(''), [value]);

  const settleDigits = () => {
    const root = rootRef.current;
    if (!root) return;
    const cells = root.querySelectorAll<HTMLSpanElement>('[data-flip-char]');
    cells.forEach((c, i) => {
      c.textContent = digits[i] ?? '0';
      gsap.set(c.parentElement, { rotationX: 0 });
    });
  };

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const cards = root.querySelectorAll<HTMLDivElement>('[data-flip-card]');
      const chars = root.querySelectorAll<HTMLSpanElement>('[data-flip-char]');
      const tl = gsap.timeline();

      cards.forEach((card, idx) => {
        const ch = chars[idx];
        const finalDigit = Number(digits[idx] ?? '0');
        const tempDigit = (finalDigit + 7) % 10;
        const delay = idx * 0.14;

        tl.to(
          card,
          {
            rotationX: -85,
            duration: 0.18,
            ease: 'power2.in',
            onComplete: () => {
              if (ch) ch.textContent = String(tempDigit);
            },
          },
          delay,
        )
          .to(card, {
            rotationX: 0,
            duration: 0.22,
            ease: 'power2.out',
          })
          .to(card, {
            rotationX: -85,
            duration: 0.16,
            ease: 'power2.in',
            onComplete: () => {
              if (ch) ch.textContent = String(finalDigit);
            },
          })
          .to(card, {
            rotationX: 0,
            duration: 0.26,
            ease: 'power3.out',
          });
      });

      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleDigits();
    },
  }));

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-col items-start gap-2.5 select-none">
      <div className="inline-flex items-center gap-2" style={{ perspective: '420px' }}>
        {digits.map((d, idx) => (
          <div
            key={idx}
            data-flip-card
            className="relative flex items-center justify-center w-[3.25rem] h-[4.1rem] sm:w-[3.75rem] sm:h-[4.6rem] bg-ivory border border-navy/25 rounded-[2px] will-change-transform"
          >
            <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-navy/12" />
            <span
              data-flip-char
              className="font-display font-bold type-tabular text-navy leading-none text-[clamp(2.25rem,1.9rem+1.2vw,3.35rem)]"
            >
              {d}
            </span>
          </div>
        ))}
      </div>
      <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink">
        {microLabel}
      </span>
    </div>
  );
});

/**
 * Tile 05 — Compact Segmented Linear Progress Scale (900ms left-to-right fill).
 */
export const CompactSegmentedBar = forwardRef<
  TileVisualHandle,
  { value: number; perSegment?: number; microLabel?: string; reducedMotion: boolean }
>(function CompactSegmentedBar({ value, perSegment = 3, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const totalSegs = Math.max(1, Math.ceil(value / perSegment));
  const fullRatio = value / (totalSegs * perSegment);

  const settleVisuals = () => {
    const root = rootRef.current;
    if (!root) return;
    if (numRef.current) numRef.current.textContent = String(Math.round(value));
    const cells = root.querySelectorAll<HTMLSpanElement>('[data-stall-seg]');
    cells.forEach((c) => {
      c.style.backgroundColor = ON_ORANGE;
      c.style.transform = 'scaleY(1)';
    });
  };

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const cells = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-stall-seg]'));
      cells.forEach((c) => {
        c.style.backgroundColor = OFF_COLOR;
        c.style.transform = 'scaleY(0.55)';
      });

      const tl = gsap.timeline();
      const proxy = { n: 0 };

      tl.to(
        proxy,
        {
          n: value,
          duration: 0.78,
          ease: 'power2.out',
          onUpdate: () => {
            if (numRef.current) {
              numRef.current.textContent = String(Math.round(proxy.n));
            }
          },
          onComplete: () => {
            if (numRef.current) numRef.current.textContent = String(Math.round(value));
          },
        },
        0.05,
      );

      cells.forEach((c, idx) => {
        tl.to(
          c,
          {
            backgroundColor: ON_ORANGE,
            scaleY: 1,
            duration: 0.16,
            ease: 'power2.out',
          },
          0.05 + idx * (0.64 / cells.length),
        );
      });

      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleVisuals();
    },
  }));

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-col items-start gap-2.5 select-none w-full">
      <div className="flex items-baseline justify-between gap-3 w-full">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.85rem,2.2rem+2.1vw,4.6rem)]"
        >
          {Math.round(value)}
        </span>
        <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink text-right">
          {microLabel}
        </span>
      </div>

      <div
        className="grid gap-1.5 w-full"
        style={{ gridTemplateColumns: `repeat(${totalSegs}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalSegs }, (_, i) => {
          const isLastPartial = i === totalSegs - 1 && fullRatio < 1;
          return (
            <span
              key={i}
              data-stall-seg
              className="block h-5 rounded-none bg-orange origin-bottom"
              style={isLastPartial ? { opacity: 0.72 } : undefined}
            />
          );
        })}
      </div>
    </div>
  );
});
