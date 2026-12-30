import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { PROGRAMME_PHASES } from '@/config/programme';
import {
  ST01_TIMING,
  isReducedMotionActive,
  useCardTimeline,
  type StatVisualHandle,
} from './useStatisticsAnimation';

const NAVY = '#101B35';
const BLUE = '#2563EB';
const ORANGE = '#FF8500';
const RED = '#C93632';

const CX = 66;
const CY = 52;
const R_OUTER = 40;
const R_INNER = 30;
const HALF_CIRC = Math.PI * R_OUTER;

/**
 * ST-01 Card 06 — Orbital Twin-Day Chronometer (02 Exhibition Days).
 * Unique dual-hemisphere dial: Day 1 (Online, Royal Blue, 5 stage pips) and
 * Day 2 (Campus, Signature Orange, 6 stage pips) around a 24-tick Swiss bezel
 * with a sweeping precision hand derived live from `PROGRAMME_PHASES`.
 */
export const ExhibitionDaysChrono = forwardRef<
  StatVisualHandle,
  { value: number; reducedMotion: boolean }
>(function ExhibitionDaysChrono({ value, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const arcD1Ref = useRef<SVGPathElement>(null);
  const arcD2Ref = useRef<SVGPathElement>(null);
  const handRef = useRef<SVGGElement>(null);
  const pipRefs = useRef<(SVGCircleElement | null)[]>([]);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const day1Count = PROGRAMME_PHASES[0]?.stages.length ?? 5;
  const day2Count = PROGRAMME_PHASES[1]?.stages.length ?? 6;
  const totalStages = day1Count + day2Count;

  const pips = useMemo(() => {
    const items: { cx: number; cy: number; day: 1 | 2; threshold: number }[] = [];
    for (let i = 0; i < day1Count; i += 1) {
      const t = (i + 0.5) / day1Count;
      const ang = -Math.PI / 2 + t * Math.PI;
      items.push({
        cx: CX + Math.cos(ang) * R_OUTER,
        cy: CY + Math.sin(ang) * R_OUTER,
        day: 1,
        threshold: t * 0.5,
      });
    }
    for (let i = 0; i < day2Count; i += 1) {
      const t = (i + 0.5) / day2Count;
      const ang = Math.PI / 2 + t * Math.PI;
      items.push({
        cx: CX + Math.cos(ang) * R_OUTER,
        cy: CY + Math.sin(ang) * R_OUTER,
        day: 2,
        threshold: 0.5 + t * 0.5,
      });
    }
    return items;
  }, [day1Count, day2Count]);

  const ticks = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 24;
        const major = i % 6 === 0;
        const r1 = major ? R_INNER - 5 : R_INNER - 2.8;
        return {
          x1: CX + Math.cos(ang) * r1,
          y1: CY + Math.sin(ang) * r1,
          x2: CX + Math.cos(ang) * R_INNER,
          y2: CY + Math.sin(ang) * R_INNER,
          major,
        };
      }),
    [],
  );

  const applyProgress = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    progressRef.current = c;

    const p1 = Math.max(0, Math.min(1, c * 2));
    const p2 = Math.max(0, Math.min(1, (c - 0.5) * 2));

    if (arcD1Ref.current) {
      arcD1Ref.current.style.strokeDashoffset = String(HALF_CIRC * (1 - p1));
    }
    if (arcD2Ref.current) {
      arcD2Ref.current.style.strokeDashoffset = String(HALF_CIRC * (1 - p2));
    }
    if (handRef.current) {
      handRef.current.setAttribute('transform', `rotate(${(c * 360).toFixed(1)} ${CX} ${CY})`);
    }
    if (numRef.current) {
      const shown = c <= 0.04 ? 0 : c < 0.52 ? 1 : value;
      numRef.current.textContent = String(shown).padStart(2, '0');
    }
    pipRefs.current.forEach((el, i) => {
      if (!el) return;
      const lit = c >= pips[i].threshold;
      el.setAttribute('opacity', lit ? '1' : '0.25');
      el.setAttribute('r', lit ? '3.1' : '2.2');
    });
  };

  const applyExactFinal = () => {
    applyProgress(1);
    if (numRef.current) numRef.current.textContent = String(value).padStart(2, '0');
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
          duration: ST01_TIMING.radarForwardSec + 0.14,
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
            duration: ST01_TIMING.radarForwardSec + 0.14,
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
    <div className="flex flex-col gap-1 w-full select-none">
      <div className="flex items-center justify-between gap-2">
        <svg
          viewBox="0 0 132 114"
          className="w-[112px] sm:w-[124px] h-[98px] sm:h-[108px] shrink-0 overflow-visible"
          aria-hidden="true"
        >
          {/* Base architectural tracks */}
          <circle
            cx={CX}
            cy={CY}
            r={R_OUTER}
            fill="none"
            stroke="rgba(16,27,53,0.12)"
            strokeWidth="4.5"
          />
          <circle
            cx={CX}
            cy={CY}
            r={R_INNER}
            fill="rgba(247,244,236,0.65)"
            stroke="rgba(16,27,53,0.14)"
            strokeWidth="0.9"
          />

          {/* 24-hour bezel graduations */}
          {ticks.map((tk, i) => (
            <line
              key={i}
              x1={tk.x1}
              y1={tk.y1}
              x2={tk.x2}
              y2={tk.y2}
              stroke={tk.major ? NAVY : 'rgba(16,27,53,0.32)'}
              strokeWidth={tk.major ? 1.3 : 0.7}
            />
          ))}

          {/* Day 1 right hemisphere arc (12 o'clock -> 6 o'clock, Royal Blue) */}
          <path
            ref={arcD1Ref}
            d={`M ${CX} ${CY - R_OUTER} A ${R_OUTER} ${R_OUTER} 0 0 1 ${CX} ${CY + R_OUTER}`}
            fill="none"
            stroke={BLUE}
            strokeWidth="4.5"
            strokeLinecap="butt"
            strokeDasharray={HALF_CIRC}
            strokeDashoffset={0}
          />

          {/* Day 2 left hemisphere arc (6 o'clock -> 12 o'clock, Signature Orange) */}
          <path
            ref={arcD2Ref}
            d={`M ${CX} ${CY + R_OUTER} A ${R_OUTER} ${R_OUTER} 0 0 1 ${CX} ${CY - R_OUTER}`}
            fill="none"
            stroke={ORANGE}
            strokeWidth="4.5"
            strokeLinecap="butt"
            strokeDasharray={HALF_CIRC}
            strokeDashoffset={0}
          />

          {/* Phase separator hairline at 12 & 6 o'clock */}
          <line x1={CX} y1={CY - R_OUTER - 4} x2={CX} y2={CY - R_OUTER + 4} stroke="#FDFBF7" strokeWidth="1.8" />
          <line x1={CX} y1={CY + R_OUTER - 4} x2={CX} y2={CY + R_OUTER + 4} stroke="#FDFBF7" strokeWidth="1.8" />

          {/* Stage milestone pips (5 for Day 1, 6 for Day 2) */}
          {pips.map((pip, i) => (
            <circle
              key={i}
              ref={(el) => {
                pipRefs.current[i] = el;
              }}
              cx={pip.cx}
              cy={pip.cy}
              r="3.1"
              fill={pip.day === 1 ? '#FFFFFF' : NAVY}
              stroke={pip.day === 1 ? BLUE : ORANGE}
              strokeWidth="1.2"
            />
          ))}

          {/* Sweeping Swiss chronometer hand */}
          <g ref={handRef} transform={`rotate(360 ${CX} ${CY})`}>
            <line
              x1={CX}
              y1={CY + 7}
              x2={CX}
              y2={CY - R_INNER + 4}
              stroke={NAVY}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx={CX} cy={CY + 7} r="1.5" fill={RED} />
          </g>
          <circle cx={CX} cy={CY} r="3.4" fill={NAVY} />
          <circle cx={CX} cy={CY} r="1.3" fill={ORANGE} />

          {/* Compact integrated legend */}
          <text
            x={CX}
            y="108"
            textAnchor="middle"
            fontSize="6.6"
            fontWeight="700"
            fontFamily="monospace"
            letterSpacing="0.5"
          >
            <tspan fill={BLUE}>D1 · {day1Count}</tspan>
            <tspan fill="#59626E"> / </tspan>
            <tspan fill="#C2410C">D2 · {day2Count}</tspan>
          </text>
        </svg>

        <div className="flex flex-col items-end gap-1 min-w-0">
          <span
            ref={numRef}
            className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.35rem,2rem+1.2vw,3.25rem)]"
          >
            {String(value).padStart(2, '0')}
          </span>
          <span className="font-mono text-[0.5625rem] font-semibold uppercase tracking-[0.06em] text-slate-ink text-right whitespace-nowrap">
            {totalStages} STAGES TOTAL
          </span>
        </div>
      </div>
    </div>
  );
});
