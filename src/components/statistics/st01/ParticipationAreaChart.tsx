import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ST01_TIMING, isReducedMotionActive, useCardTimeline, type StatVisualHandle } from './useStatisticsAnimation';

const NAVY = '#101B35';
const ORANGE = '#FF8500';
const GRID = 'rgba(16, 27, 53, 0.12)';

/**
 * ST-01 Card 02 — Detailed Engineering Area Chart (320).
 * No historical/registration series exists in config, so this explicitly labels
 * itself as an illustrative cumulative curve reaching the verified total of 320
 * (zero fabricated dates, percentages, or intermediate claims!).
 */
const CURVE_POINTS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 6, y: 66 },
  { x: 40, y: 58 },
  { x: 74, y: 49 },
  { x: 112, y: 38 },
  { x: 150, y: 26 },
  { x: 186, y: 15 },
  { x: 214, y: 9 },
];

const LINE_D =
  'M 6 66 C 24 64, 30 59, 40 58 C 56 56, 62 50, 74 49 C 92 47, 98 40, 112 38 C 130 35, 138 28, 150 26 C 166 23, 174 17, 186 15 C 198 13, 206 10, 214 9';
const AREA_D = `${LINE_D} L 214 70 L 6 70 Z`;

export const ParticipationAreaChart = forwardRef<
  StatVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function ParticipationAreaChart({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const clipRectRef = useRef<SVGRectElement>(null);
  const scanLineRef = useRef<SVGLineElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const badgeRef = useRef<SVGGElement>(null);
  const markerRefs = useRef<(SVGCircleElement | null)[]>([]);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const totalW = 224;
  const startX = 6;
  const endX = 214;

  const markerThresholds = useMemo(
    () => CURVE_POINTS.map((p) => (p.x - startX) / (endX - startX)),
    [],
  );

  const applyProgress = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    progressRef.current = c;
    const xPos = startX + c * (endX - startX);

    if (numRef.current) numRef.current.textContent = String(Math.round(c * value));
    if (clipRectRef.current) clipRectRef.current.setAttribute('width', String(xPos));
    if (scanLineRef.current) {
      scanLineRef.current.setAttribute('x1', String(xPos));
      scanLineRef.current.setAttribute('x2', String(xPos));
      scanLineRef.current.setAttribute('opacity', c > 0.02 && c < 0.995 ? '0.65' : '0');
    }

    markerRefs.current.forEach((m, i) => {
      if (!m) return;
      const active = c >= markerThresholds[i] - 0.01;
      m.setAttribute('opacity', active ? '1' : '0.15');
    });

    if (dotRef.current) {
      const idx = Math.min(CURVE_POINTS.length - 1, Math.floor(c * (CURVE_POINTS.length - 1)));
      const next = Math.min(CURVE_POINTS.length - 1, idx + 1);
      const localT = c * (CURVE_POINTS.length - 1) - idx;
      const px = CURVE_POINTS[idx].x + (CURVE_POINTS[next].x - CURVE_POINTS[idx].x) * localT;
      const py = CURVE_POINTS[idx].y + (CURVE_POINTS[next].y - CURVE_POINTS[idx].y) * localT;
      dotRef.current.setAttribute('cx', String(px));
      dotRef.current.setAttribute('cy', String(py));
      if (ringRef.current) {
        ringRef.current.setAttribute('cx', String(px));
        ringRef.current.setAttribute('cy', String(py));
      }
    }

    if (badgeRef.current) {
      badgeRef.current.setAttribute('opacity', c >= 0.92 ? String((c - 0.92) / 0.08) : '0');
    }
  };

  const applyExactFinal = () => {
    applyProgress(1);
    if (numRef.current) numRef.current.textContent = String(Math.round(value));
    if (clipRectRef.current) clipRectRef.current.setAttribute('width', String(totalW));
    if (badgeRef.current) badgeRef.current.setAttribute('opacity', '1');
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
          duration: ST01_TIMING.chartForwardSec,
          ease: 'power2.out',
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
        const tl = gsap.timeline({ onComplete: done });
        tl.to(proxy, {
          p: 0,
          duration: ST01_TIMING.rewindSec,
          ease: 'power2.in',
          onUpdate: () => applyProgress(proxy.p),
        })
          .to({}, { duration: ST01_TIMING.pauseSec })
          .call(() => setState('REPLAYING'))
          .to(proxy, {
            p: 1,
            duration: ST01_TIMING.chartForwardSec,
            ease: 'power2.out',
            onUpdate: () => applyProgress(proxy.p),
            onComplete: applyExactFinal,
          });
        return tl;
      }, 'rewind');
    },
    settle() {
      kill();
      applyExactFinal();
      setState('COMPLETE');
    },
  }));

  return (
    <div aria-hidden="true" className="flex flex-col gap-2 w-full select-none">
      <div className="flex items-baseline justify-between gap-2">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.35rem,2rem+1.2vw,3.25rem)]"
        >
          {Math.round(value)}
        </span>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink text-right">
          {microLabel}
        </span>
      </div>

      <svg viewBox="0 -14 228 98" className="w-full h-[84px]">
        <defs>
          <linearGradient id="st01-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ORANGE} stopOpacity="0.34" />
            <stop offset="100%" stopColor={ORANGE} stopOpacity="0.02" />
          </linearGradient>
          <clipPath id="st01-chart-clip">
            <rect ref={clipRectRef} x="0" y="-14" width={totalW} height="98" />
          </clipPath>
        </defs>

        {/* Horizontal & vertical technical grid */}
        {[14, 32, 50, 70].map((gy) => (
          <line
            key={gy}
            x1="4"
            y1={gy}
            x2="218"
            y2={gy}
            stroke={GRID}
            strokeWidth={gy === 70 ? 1 : 0.75}
            strokeDasharray={gy === 70 ? undefined : '2.5 3'}
          />
        ))}
        {[40, 74, 112, 150, 186, 214].map((gx) => (
          <line key={gx} x1={gx} y1="6" x2={gx} y2="70" stroke="rgba(16,27,53,0.06)" strokeWidth="0.7" />
        ))}

        {/* Clipped area + navy line */}
        <g clipPath="url(#st01-chart-clip)">
          <path d={AREA_D} fill="url(#st01-area-grad)" />
          <path d={LINE_D} fill="none" stroke={NAVY} strokeWidth="2.1" strokeLinecap="round" />
        </g>

        {/* Vertical scanning indicator */}
        <line
          ref={scanLineRef}
          x1={endX}
          y1="6"
          x2={endX}
          y2="70"
          stroke={ORANGE}
          strokeWidth="1"
          strokeDasharray="2 2"
          opacity="0"
        />

        {/* Circular progression nodes (illustrative positions only — no invented stats) */}
        {CURVE_POINTS.slice(0, -1).map((pt, i) => (
          <circle
            key={i}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
            cx={pt.x}
            cy={pt.y}
            r="2.2"
            fill="#FFFFFF"
            stroke={NAVY}
            strokeWidth="1.2"
          />
        ))}

        {/* Moving Signature Orange endpoint */}
        <circle ref={ringRef} cx={endX} cy="9" r="7" fill="rgba(255,133,0,0.22)" />
        <circle ref={dotRef} cx={endX} cy="9" r="4" fill={ORANGE} stroke="#F7F4EC" strokeWidth="1.5" />

        {/* Final verified total annotation */}
        <g ref={badgeRef} opacity="1">
          <rect x="190" y="-12" width="32" height="14" rx="1" fill={NAVY} />
          <text x="206" y="-2" fontSize="8" fontWeight="700" fontFamily="monospace" fill="#F7F4EC" textAnchor="middle">
            {Math.round(value)}
          </text>
        </g>

        {/* Honest axis disclaimer */}
        <text x="4" y="81" fontSize="6.1" fontWeight="600" fontFamily="monospace" fill="#59626E" letterSpacing="0.6">
          ILLUSTRATIVE PROGRESSION
        </text>
        <text x="218" y="81" fontSize="6.1" fontWeight="700" fontFamily="monospace" fill="#101B35" textAnchor="end">
          TOTAL: {Math.round(value)}
        </text>
      </svg>
    </div>
  );
});
