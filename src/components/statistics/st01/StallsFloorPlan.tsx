import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  ST01_TIMING,
  isReducedMotionActive,
  useCardTimeline,
  type StatVisualHandle,
} from './useStatisticsAnimation';

const NAVY = '#101B35';
const ORANGE = '#FF8500';
const RED = '#C93632';

const COLS = 7; // 7 columns along isometric X
const ROWS = 6; // 3 rows left wing + promenade aisle + 3 rows right wing = 42 booths

// 2:1 isometric projection helper centered neatly inside viewBox 0 0 236 128
const ORIGIN_X = 114;
const ORIGIN_Y = 18;
const STEP_U = 13.5; // col step
const STEP_V = 14.5; // row step

function iso(u: number, v: number, z = 0): [number, number] {
  const x = ORIGIN_X + (u - v) * STEP_U;
  const y = ORIGIN_Y + (u + v) * (STEP_V * 0.5) - z;
  return [x, y];
}

function pts(list: [number, number][]): string {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

interface StallSpec {
  idx: number;
  col: number;
  row: number;
  order: number;
  wing: 'left' | 'right';
  u0: number;
  v0: number;
  fascia: string;
}

/**
 * ST-01 Card 05 — Interactive Stalls (42).
 * True 2:1 isometric exhibition floor plan (`7 × 6 = 42` miniature stalls)
 * split cleanly by a central promenade aisle. Sequential diagonal assembly
 * synchronized with the numeric counter and smooth hover rewind & replay.
 */
export const StallsFloorPlan = forwardRef<
  StatVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function StallsFloorPlan({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const boothRefs = useRef<(SVGGElement | null)[]>([]);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const stalls = useMemo<StallSpec[]>(() => {
    const items: StallSpec[] = [];
    let i = 0;
    for (let r = 0; r < ROWS; r++) {
      // Leave clean architectural promenade aisle between rows 2 and 3
      const vOffset = r >= 3 ? r + 0.95 : r;
      for (let c = 0; c < COLS; c++) {
        const wing = r < 3 ? 'left' : 'right';
        const fascia = wing === 'left' ? ORANGE : RED;
        items.push({
          idx: i,
          col: c,
          row: r,
          order: c + r, // diagonal wave assembly
          wing,
          u0: c,
          v0: vOffset,
          fascia,
        });
        i++;
      }
    }
    return items.slice(0, value);
  }, [value]);

  const maxOrder = useMemo(() => Math.max(1, ...stalls.map((s) => s.order)), [stalls]);

  const applyProgress = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    progressRef.current = c;

    if (numRef.current) {
      numRef.current.textContent = String(Math.round(c * value));
    }

    stalls.forEach((s, i) => {
      const g = boothRefs.current[i];
      if (!g) return;
      const start = (s.order / (maxOrder + 2)) * 0.72 + ((s.idx % 3) * 0.02);
      const local = Math.max(0, Math.min(1, (c - start) / 0.24));
      const eased = 1 - Math.pow(1 - local, 3);
      g.style.opacity = String(eased);
      g.style.transform = `translateY(${((1 - eased) * -9).toFixed(2)}px)`;
    });
  };

  const applyExactFinal = () => {
    progressRef.current = 1;
    if (numRef.current) numRef.current.textContent = String(value);
    stalls.forEach((_, i) => {
      const g = boothRefs.current[i];
      if (!g) return;
      g.style.opacity = '1';
      g.style.transform = 'translateY(0px)';
    });
  };

  useEffect(() => {
    applyExactFinal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useImperativeHandle(ref, () => ({
    reveal() {
      if (isReducedMotionActive(reducedMotion)) {
        kill();
        applyExactFinal();
        setState('COMPLETE');
        return;
      }
      runCycle((_, __, done) => {
        const proxy = { p: 0 };
        applyProgress(0);
        return gsap.timeline({ onComplete: done }).to(proxy, {
          p: 1,
          duration: ST01_TIMING.stallsForwardSec,
          ease: 'none',
          onUpdate: () => applyProgress(proxy.p),
          onComplete: applyExactFinal,
        });
      }, 'reveal');
    },
    rewindAndReplay() {
      if (isReducedMotionActive(reducedMotion)) {
        kill();
        applyExactFinal();
        setState('COMPLETE');
        return;
      }
      runCycle((startRatio, _, done) => {
        const proxy = { p: startRatio };
        return gsap
          .timeline({ onComplete: done })
          .to(proxy, {
            p: 0,
            duration: ST01_TIMING.stallsRewindSec,
            ease: 'power2.in',
            onUpdate: () => applyProgress(proxy.p),
          })
          .to({}, { duration: ST01_TIMING.pauseSec })
          .call(() => setState('REPLAYING'))
          .to(proxy, {
            p: 1,
            duration: ST01_TIMING.stallsForwardSec,
            ease: 'none',
            onUpdate: () => applyProgress(proxy.p),
            onComplete: applyExactFinal,
          });
      }, 'rewind');
    },
    settle() {
      kill();
      applyExactFinal();
      setState('COMPLETE');
    },
  }));

  // Isometric floor slab corners wrapping all 7 cols x (6 rows + aisle)
  const pad = 0.45;
  const maxU = COLS + pad;
  const maxV = ROWS + 0.95 + pad;
  const slabTop = pts([iso(-pad, -pad), iso(maxU, -pad), iso(maxU, maxV), iso(-pad, maxV)]);
  const slabLeft = pts([iso(-pad, maxV, 0), iso(maxU, maxV, 0), iso(maxU, maxV, -6.5), iso(-pad, maxV, -6.5)]);
  const slabRight = pts([iso(maxU, -pad, 0), iso(maxU, maxV, 0), iso(maxU, maxV, -6.5), iso(maxU, -pad, -6.5)]);
  // Central promenade aisle dashed center guide
  const aisleStart = iso(-0.2, 3.48);
  const aisleEnd = iso(COLS + 0.1, 3.48);
  const aisleBand = pts([iso(-pad, 3.05), iso(maxU, 3.05), iso(maxU, 3.92), iso(-pad, 3.92)]);

  return (
    <div
      aria-hidden="true"
      className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 select-none py-1"
    >
      {/* Left: Editorial Display Numeral matching Cards 01–03 */}
      <div className="flex flex-col items-center sm:items-start gap-1.5 shrink-0">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.8rem,2.3rem+1.6vw,3.9rem)]"
        >
          {value}
        </span>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink leading-tight">
          {microLabel ?? 'INTERACTIVE STALLS'}
        </span>
        <span className="mt-1 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.09em] text-slate-ink/85">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-1 bg-orange" />
            <span className="w-2 h-1 bg-red" />
          </span>
          <span>7×6 Floor Plan</span>
        </span>
      </div>

      {/* Right: True 2:1 Isometric Exhibition Hall Floor Plan (42 Booths) */}
      <div className="flex-1 w-full max-w-[272px]">
        <svg viewBox="0 0 236 128" className="w-full h-auto block overflow-visible">
          {/* Warm neutral contact shadow beneath slab */}
          <polygon
            points={pts([
              iso(-pad, -pad, -9),
              iso(maxU, -pad, -9),
              iso(maxU, maxV, -9),
              iso(-pad, maxV, -9),
            ])}
            fill="rgba(16,27,53,0.1)"
          />

          {/* Hall slab */}
          <polygon points={slabLeft} fill="#CFC8BA" />
          <polygon points={slabRight} fill="#DDD7CA" />
          <polygon points={slabTop} fill="#F2EDE2" stroke="rgba(16,27,53,0.22)" strokeWidth="0.9" />

          {/* Central promenade aisle */}
          <polygon points={aisleBand} fill="rgba(255,255,255,0.62)" />
          <line
            x1={aisleStart[0]}
            y1={aisleStart[1]}
            x2={aisleEnd[0]}
            y2={aisleEnd[1]}
            stroke={ORANGE}
            strokeWidth="0.9"
            strokeDasharray="2.5 2.5"
            opacity="0.7"
          />

          {/* 42 miniature isometric exhibition booths (painter-sorted back -> front) */}
          {stalls.map((s, i) => {
            const w = 0.72;
            const d = 0.68;
            const h = 4.6;
            const u1 = s.u0 + w;
            const v1 = s.v0 + d;
            const base = pts([iso(s.u0, s.v0), iso(u1, s.v0), iso(u1, v1), iso(s.u0, v1)]);
            const roof = pts([iso(s.u0, s.v0, h), iso(u1, s.v0, h), iso(u1, v1, h), iso(s.u0, v1, h)]);
            const frontL = pts([iso(s.u0, v1, 0), iso(u1, v1, 0), iso(u1, v1, h), iso(s.u0, v1, h)]);
            const frontR = pts([iso(u1, s.v0, 0), iso(u1, v1, 0), iso(u1, v1, h), iso(u1, s.v0, h)]);
            const trimA = iso(s.u0, v1, h);
            const trimB = iso(u1, v1, h);

            return (
              <g
                key={s.idx}
                ref={(el) => {
                  boothRefs.current[i] = el;
                }}
                style={{ willChange: 'transform, opacity' }}
              >
                <polygon points={base} fill="rgba(16,27,53,0.14)" />
                <polygon points={frontL} fill={s.wing === 'left' ? NAVY : '#8F2623'} />
                <polygon points={frontR} fill={s.wing === 'left' ? '#24365C' : RED} />
                <polygon points={roof} fill="#FFFFFF" stroke="rgba(16,27,53,0.28)" strokeWidth="0.45" />
                <line
                  x1={trimA[0]}
                  y1={trimA[1]}
                  x2={trimB[0]}
                  y2={trimB[1]}
                  stroke={s.fascia}
                  strokeWidth="1.25"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
});
