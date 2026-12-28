import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ST01_TIMING, isReducedMotionActive, useCardTimeline, type StatVisualHandle } from './useStatisticsAnimation';

const COLS = 7;
const ROWS = 6; // 7 x 6 = EXACTLY 42 interactive stall units (abstract layout)

function isoAt(c: number, r: number, ox = 132, oy = 18, tw = 24, th = 12) {
  return {
    x: ox + (c - r) * (tw * 0.5),
    y: oy + (c + r) * (th * 0.5),
  };
}

/**
 * ST-01 Card 05 — Redesigned Isometric Exhibition Floor Plan (42 Interactive Stalls).
 * Renders exactly 42 individually distinguishable beveled stall units across an
 * abstract architectural hall layout (does NOT claim unverified per-zone counts).
 */
export const IsometricStallMap = forwardRef<
  StatVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function IsometricStallMap({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const stallRefs = useRef<(SVGGElement | null)[]>([]);
  const beaconRefs = useRef<(SVGCircleElement | null)[]>([]);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const total = Math.max(1, Math.round(value)); // 42 from config

  const stalls = useMemo(() => {
    const out: Array<{ idx: number; c: number; r: number; x: number; y: number }> = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        if (idx >= total) break;
        const p = isoAt(c, r, 122, 18, 26, 13.5);
        out.push({ idx, c, r, x: p.x, y: p.y });
      }
    }
    return out;
  }, [total]);

  const applyProgress = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    progressRef.current = c;

    if (numRef.current) {
      numRef.current.textContent = String(Math.round(c * total));
    }

    if (pathRef.current) {
      const len = 340;
      const draw = Math.min(1, c * 3.2);
      pathRef.current.setAttribute('stroke-dashoffset', String(len * (1 - draw)));
    }

    stalls.forEach((s, i) => {
      const g = stallRefs.current[i];
      const dot = beaconRefs.current[i];
      const u = Math.max(0, Math.min(1, (c * (total + 5) - i * 0.92) / 5));
      if (g) {
        const liftY = (1 - u) * 7;
        g.setAttribute('transform', `translate(${s.x.toFixed(1)}, ${(s.y + liftY).toFixed(1)})`);
        g.setAttribute('opacity', String(0.14 + u * 0.86));
      }
      if (dot) {
        dot.setAttribute('opacity', u > 0.72 ? '1' : '0.15');
      }
    });
  };

  const applyExactFinal = () => {
    applyProgress(1);
    if (numRef.current) numRef.current.textContent = String(total);
    if (pathRef.current) pathRef.current.setAttribute('stroke-dashoffset', '0');
  };

  useEffect(() => {
    applyExactFinal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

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
          duration: ST01_TIMING.stallsRewindSec,
          ease: 'power2.in',
          onUpdate: () => applyProgress(proxy.p),
        })
          .to({}, { duration: 0.08 })
          .call(() => setState('REPLAYING'))
          .to(proxy, {
            p: 1,
            duration: ST01_TIMING.stallsForwardSec,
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
    <div aria-hidden="true" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 w-full select-none">
      {/* Left primary statistic */}
      <div className="flex flex-col items-start gap-1 shrink-0">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.35rem,2rem+1.2vw,3.25rem)]"
        >
          {total}
        </span>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink leading-tight">
          {microLabel}
        </span>
        <span className="font-mono text-[0.5625rem] font-medium uppercase tracking-[0.06em] text-slate-ink pt-1">
          {total} stall units (abstract layout)
        </span>
      </div>

      {/* Right isometric exhibition floor plan (EXACTLY 42 stall units) */}
      <svg viewBox="0 0 256 122" className="w-full max-w-[292px] h-auto block self-center sm:self-auto">
        {/* Outer isometric concrete/ivory exhibition deck (mathematically seated beneath 7x6 grid) */}
        <polygon points="122,12.4 220.8,63.7 135,108.3 36.2,57.0" fill="#ECE7DC" stroke="rgba(16,27,53,0.2)" strokeWidth="0.9" />
        <polygon points="36.2,57.0 135,108.3 135,114.3 36.2,63.0" fill="#C9C3B5" />
        <polygon points="220.8,63.7 135,108.3 135,114.3 220.8,69.7" fill="#B2AB9B" />

        {/* Illuminated orange circulation pathway */}
        <path
          ref={pathRef}
          d="M 45.3 57.6 L 135 104.2 L 211.7 64.4"
          fill="none"
          stroke="#FF8500"
          strokeWidth="1.6"
          strokeDasharray="340"
          strokeDashoffset="0"
          opacity="0.82"
        />

        {/* Exactly 42 individually beveled miniature stall units */}
        {stalls.map((s) => (
          <g
            key={s.idx}
            ref={(el) => {
              stallRefs.current[s.idx] = el;
            }}
            transform={`translate(${s.x.toFixed(1)}, ${s.y.toFixed(1)})`}
          >
            {/* Contact shadow */}
            <polygon points="-7.5,3.5 0,7.5 7.5,3.5 0,0" fill="rgba(16,27,53,0.14)" transform="translate(0, 6)" />
            {/* Left wall */}
            <polygon points="-7,0 0,3.6 0,8.8 -7,5.2" fill="#182848" />
            {/* Right wall */}
            <polygon points="7,0 0,3.6 0,8.8 7,5.2" fill="#223760" />
            {/* Ivory display canopy */}
            <polygon points="-7,0 0,-3.6 7,0 0,3.6" fill="#FAF7F0" stroke="rgba(16,27,53,0.24)" strokeWidth="0.5" />
            {/* Signature orange stall beacon */}
            <circle
              ref={(el) => {
                beaconRefs.current[s.idx] = el;
              }}
              cx="0"
              cy="-0.2"
              r="1.35"
              fill="#FF8500"
            />
          </g>
        ))}
      </svg>
    </div>
  );
});
