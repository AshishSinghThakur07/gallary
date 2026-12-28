import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ST01_TIMING, isReducedMotionActive, useCardTimeline, type StatVisualHandle } from './useStatisticsAnimation';

const NAVY = '#101B35';
const ORANGE = '#FF8500';
const RED = '#C93632';
const TRACK = 'rgba(16, 27, 53, 0.11)';
const FAINT = 'rgba(16, 27, 53, 0.16)';

const SCALE_MAX = 180; // Instrument display range (explicitly labeled as range, not a target)
const CX = 92;
const CY = 92;
const R_OUT = 74;
const SEMI_LEN = Math.PI * R_OUT;
const SEMI_PATH_D = `M ${CX - R_OUT} ${CY} A ${R_OUT} ${R_OUT} 0 0 1 ${CX + R_OUT} ${CY}`;

/**
 * ST-01 Card 01 — Precision Engineering Speedometer (148).
 * Large semicircular analog instrument with concentric measurement arcs,
 * major/minor tick divisions, scale numerals, segmented orange progress arc,
 * red precision needle, central metallic pivot, and synchronized hover rewind.
 */
export const PrecisionGauge = forwardRef<
  StatVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function PrecisionGauge({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const targetRatio = Math.max(0, Math.min(1, value / SCALE_MAX));

  const ticks = useMemo(
    () =>
      Array.from({ length: 37 }, (_, i) => {
        const val = i * 5;
        const deg = -180 + (val / SCALE_MAX) * 180;
        const rad = (deg * Math.PI) / 180;
        const isMajor = val % 30 === 0;
        const isMid = !isMajor && val % 15 === 0;
        const rIn = isMajor ? 55 : isMid ? 60 : 63.5;
        const rOut = 67;
        return {
          val,
          x1: CX + Math.cos(rad) * rIn,
          y1: CY + Math.sin(rad) * rIn,
          x2: CX + Math.cos(rad) * rOut,
          y2: CY + Math.sin(rad) * rOut,
          lx: CX + Math.cos(rad) * 44,
          ly: CY + Math.sin(rad) * 44,
          isMajor,
          isMid,
        };
      }),
    [],
  );

  const applyRatio = (r: number) => {
    const clamped = Math.max(0, Math.min(1, r));
    progressRef.current = clamped / Math.max(0.001, targetRatio);
    if (numRef.current) {
      numRef.current.textContent = String(Math.round(clamped * SCALE_MAX));
    }
    if (arcRef.current) {
      arcRef.current.setAttribute(
        'stroke-dashoffset',
        String(SEMI_LEN * (1 - clamped)),
      );
    }
    if (needleRef.current) {
      const deg = -90 + clamped * 180;
      needleRef.current.setAttribute('transform', `rotate(${deg.toFixed(2)} ${CX} ${CY})`);
    }
  };

  const applyExactFinal = () => {
    progressRef.current = 1;
    if (numRef.current) numRef.current.textContent = String(Math.round(value));
    if (arcRef.current) {
      arcRef.current.setAttribute('stroke-dashoffset', String(SEMI_LEN * (1 - targetRatio)));
    }
    if (needleRef.current) {
      needleRef.current.setAttribute(
        'transform',
        `rotate(${(-90 + targetRatio * 180).toFixed(2)} ${CX} ${CY})`,
      );
    }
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
        const proxy = { r: 0 };
        applyRatio(0);
        return gsap.timeline({ onComplete: done }).to(proxy, {
          r: targetRatio,
          duration: ST01_TIMING.gaugeForwardSec,
          ease: 'power3.out',
          onUpdate: () => applyRatio(proxy.r),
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
        const proxy = { r: startRatio * targetRatio };
        const tl = gsap.timeline({ onComplete: done });
        tl.to(proxy, {
          r: 0,
          duration: ST01_TIMING.rewindSec,
          ease: 'power2.in',
          onUpdate: () => applyRatio(proxy.r),
        })
          .to({}, { duration: ST01_TIMING.pauseSec })
          .call(() => setState('REPLAYING'))
          .to(proxy, {
            r: targetRatio,
            duration: ST01_TIMING.gaugeForwardSec,
            ease: 'power3.out',
            onUpdate: () => applyRatio(proxy.r),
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
      <div className="flex items-end justify-between gap-3">
        <svg viewBox="0 0 184 106" className="w-[172px] sm:w-[196px] h-auto shrink-0 overflow-visible">
          <defs>
            <linearGradient id="st01-gauge-pivot" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#263B66" />
              <stop offset="100%" stopColor="#0D1629" />
            </linearGradient>
          </defs>

          {/* Outer & inner concentric precision rings */}
          <path
            d={`M ${CX - 82} ${CY} A 82 82 0 0 1 ${CX + 82} ${CY}`}
            fill="none"
            stroke={FAINT}
            strokeWidth="0.9"
          />
          <path
            d={`M ${CX - 52} ${CY} A 52 52 0 0 1 ${CX + 52} ${CY}`}
            fill="none"
            stroke={FAINT}
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />

          {/* Neutral inactive track (exact semicircular path — never wraps below baseline) */}
          <path
            d={SEMI_PATH_D}
            fill="none"
            stroke={TRACK}
            strokeWidth="8.5"
            strokeLinecap="butt"
          />

          {/* Active orange progress arc (exact semicircular path — clipped to 0..180 sweep) */}
          <path
            ref={arcRef}
            d={SEMI_PATH_D}
            fill="none"
            stroke={ORANGE}
            strokeWidth="8.5"
            strokeLinecap="butt"
            strokeDasharray={SEMI_LEN}
            strokeDashoffset={SEMI_LEN * (1 - targetRatio)}
          />

          {/* Tick divisions */}
          {ticks.map((tk) => (
            <g key={tk.val}>
              <line
                x1={tk.x1}
                y1={tk.y1}
                x2={tk.x2}
                y2={tk.y2}
                stroke={tk.isMajor ? NAVY : tk.isMid ? 'rgba(16,27,53,0.52)' : 'rgba(16,27,53,0.28)'}
                strokeWidth={tk.isMajor ? 1.8 : tk.isMid ? 1.2 : 0.75}
              />
              {tk.isMajor && (
                <text
                  x={tk.lx}
                  y={tk.ly + 2.5}
                  fontSize="7.4"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill="#59626E"
                  textAnchor="middle"
                >
                  {tk.val}
                </text>
              )}
            </g>
          ))}

          {/* Target marker tick */}
          <line
            x1={CX + Math.cos((-180 + targetRatio * 180) * (Math.PI / 180)) * 68}
            y1={CY + Math.sin((-180 + targetRatio * 180) * (Math.PI / 180)) * 68}
            x2={CX + Math.cos((-180 + targetRatio * 180) * (Math.PI / 180)) * 82}
            y2={CY + Math.sin((-180 + targetRatio * 180) * (Math.PI / 180)) * 82}
            stroke={RED}
            strokeWidth="1.5"
          />

          {/* Precision tapered red indicator needle */}
          <g ref={needleRef} transform={`rotate(${(-90 + targetRatio * 180).toFixed(2)} ${CX} ${CY})`}>
            <polygon points={`${CX - 2.2},${CY + 8} ${CX + 2.2},${CY + 8} ${CX + 0.6},${CY - 64} ${CX - 0.6},${CY - 64}`} fill={RED} />
          </g>

          {/* Brushed metallic pivot cap */}
          <circle cx={CX} cy={CY} r="7.5" fill="url(#st01-gauge-pivot)" />
          <circle cx={CX} cy={CY} r="3.4" fill="#F7F4EC" stroke={ORANGE} strokeWidth="1.2" />

          {/* Explicit range legend (never claims 180 is an approved target) */}
          <text x={CX} y="105" fontSize="6.4" fontWeight="600" fontFamily="monospace" fill="#59626E" textAnchor="middle" letterSpacing="0.8">
            DISPLAY RANGE 0–{SCALE_MAX}
          </text>
        </svg>

        <div className="flex flex-col items-end gap-1 min-w-0 pb-1">
          <span
            ref={numRef}
            className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.35rem,2rem+1.2vw,3.25rem)]"
          >
            {Math.round(value)}
          </span>
          <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink text-right leading-tight">
            {microLabel}
          </span>
        </div>
      </div>
    </div>
  );
});
