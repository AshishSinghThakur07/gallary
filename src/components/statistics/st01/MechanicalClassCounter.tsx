import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ST01_TIMING, isReducedMotionActive, useCardTimeline, type StatVisualHandle } from './useStatisticsAnimation';

const COLS = 6;
const ROWS = 4; // 6 x 4 = EXACTLY 24 participating classroom modules

/** Helper projecting grid cell (c, r) to crisp isometric screen coords. */
function isoProject(col: number, row: number, originX = 112, originY = 20, tileW = 24, tileH = 12) {
  return {
    x: originX + (col - row) * (tileW * 0.5),
    y: originY + (col + row) * (tileH * 0.5),
  };
}

/**
 * ST-01 Card 04 — Redesigned Mechanical Split-Flap Counter + Isometric Academic Miniature (24).
 * Left: Two true CSS-3D split-flap digits (`2 | 4`) with top/bottom mechanical panels & hinge.
 * Right: Exactly 24 isometric classroom modules assembling sequentially onto an ivory plinth.
 * Abstract representation — never claims to be the literal campus floor plan.
 */
export const MechanicalClassCounter = forwardRef<
  StatVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function MechanicalClassCounter({ value, microLabel, reducedMotion }, ref) {
  const digitTopRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const digitBotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const moduleRefs = useRef<(SVGGElement | null)[]>([]);
  const ledRefs = useRef<(SVGRectElement | null)[]>([]);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const total = Math.max(1, Math.round(value)); // 24 from config
  const finalStr = String(total).padStart(2, '0');

  const modules = useMemo(() => {
    const list: Array<{ idx: number; c: number; r: number; x: number; y: number }> = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        if (idx >= total) break;
        const p = isoProject(c, r, 90, 16, 26, 13.5);
        list.push({ idx, c, r, x: p.x, y: p.y });
      }
    }
    return list;
  }, [total]);

  const setCounterDisplay = (n: number) => {
    const str = String(Math.max(0, Math.min(total, Math.round(n)))).padStart(2, '0');
    for (let i = 0; i < 2; i++) {
      const ch = str[i] ?? '0';
      if (digitTopRefs.current[i]) digitTopRefs.current[i]!.textContent = ch;
      if (digitBotRefs.current[i]) digitBotRefs.current[i]!.textContent = ch;
    }
  };

  const applyProgress = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    progressRef.current = c;
    const shownCount = Math.round(c * total);
    setCounterDisplay(shownCount);

    // Subtle mechanical flap tilt strictly during transitions
    flapRefs.current.forEach((flap, i) => {
      if (!flap) return;
      if (c > 0.02 && c < 0.98) {
        const wave = Math.sin(c * (i === 0 ? 18 : 34));
        flap.style.transform = `rotateX(${(wave * -32).toFixed(1)}deg)`;
      } else {
        flap.style.transform = 'rotateX(0deg)';
      }
    });

    modules.forEach((m, i) => {
      const g = moduleRefs.current[i];
      const led = ledRefs.current[i];
      const u = Math.max(0, Math.min(1, (c * (total + 3) - i) / 3));
      if (g) {
        const dropY = (1 - u) * -10;
        g.setAttribute('transform', `translate(${m.x.toFixed(1)}, ${(m.y + dropY).toFixed(1)})`);
        g.setAttribute('opacity', String(0.18 + u * 0.82));
      }
      if (led) {
        const peak = u > 0.25 && u < 0.98;
        led.setAttribute('fill', peak || i >= total - 3 ? '#FF8500' : 'rgba(16,27,53,0.45)');
      }
    });
  };

  const applyExactFinal = () => {
    applyProgress(1);
    setCounterDisplay(total);
    flapRefs.current.forEach((flap) => {
      if (flap) flap.style.transform = 'rotateX(0deg)';
    });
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
          duration: ST01_TIMING.classesForwardSec,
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
          duration: ST01_TIMING.classesRewindSec,
          ease: 'power2.in',
          onUpdate: () => applyProgress(proxy.p),
        })
          .to({}, { duration: 0.08 })
          .call(() => setState('REPLAYING'))
          .to(proxy, {
            p: 1,
            duration: ST01_TIMING.classesForwardSec,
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
    <div aria-hidden="true" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5 w-full select-none">
      {/* LEFT: Two realistic CSS-3D split-flap digits */}
      <div className="flex flex-col items-start gap-2 shrink-0">
        <div className="inline-flex items-center gap-1.5" style={{ perspective: '460px' }}>
          {[0, 1].map((idx) => (
            <div
              key={idx}
              ref={(el) => {
                flapRefs.current[idx] = el;
              }}
              className="relative w-[3.05rem] h-[4.15rem] sm:w-[3.45rem] sm:h-[4.55rem] bg-[#F7F4EC] border border-navy/30 rounded-[3px] shadow-[0_3px_0_rgba(16,27,53,0.16),inset_0_1px_0_#FFFFFF] overflow-hidden will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Top half plate */}
              <div className="relative h-1/2 overflow-hidden bg-gradient-to-b from-white to-[#EFEBE0]">
                <span
                  ref={(el) => {
                    digitTopRefs.current[idx] = el;
                  }}
                  className="absolute inset-x-0 top-0 h-[200%] flex items-center justify-center font-display font-bold type-tabular text-navy leading-none text-[clamp(2.3rem,1.9rem+1.1vw,2.95rem)]"
                >
                  {finalStr[idx]}
                </span>
              </div>
              {/* Bottom half plate */}
              <div className="relative h-1/2 overflow-hidden bg-gradient-to-b from-[#E9E4D7] to-[#F7F4EC] border-t border-navy/25">
                <span
                  ref={(el) => {
                    digitBotRefs.current[idx] = el;
                  }}
                  className="absolute inset-x-0 -top-full h-[200%] flex items-center justify-center font-display font-bold type-tabular text-navy leading-none text-[clamp(2.3rem,1.9rem+1.1vw,2.95rem)]"
                >
                  {finalStr[idx]}
                </span>
              </div>
              {/* Mechanical hinge rivets */}
              <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-2 bg-navy/45" />
              <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[3px] h-2 bg-navy/45" />
            </div>
          ))}
        </div>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink">
          {microLabel}
        </span>
        <span className="font-mono text-[0.5625rem] font-medium uppercase tracking-[0.06em] text-slate-ink">
          {total} classroom modules (abstract)
        </span>
      </div>

      {/* RIGHT: Isometric academic miniature with EXACTLY 24 classroom modules */}
      <div className="flex items-center justify-center sm:justify-end flex-1 min-w-0 max-w-[292px] self-center sm:self-auto">
        <svg viewBox="0 0 206 102" className="w-full h-auto block">
          {/* Ivory architectural base plinth (mathematically seated beneath 6x4 module grid) */}
          <polygon points="90,12.9 174.5,56.8 116,87.1 31.5,43.3" fill="#EAE4D6" stroke="rgba(16,27,53,0.18)" strokeWidth="0.9" />
          <polygon points="31.5,43.3 116,87.1 116,94.1 31.5,50.3" fill="#C9C2B3" />
          <polygon points="174.5,56.8 116,87.1 116,94.1 174.5,63.8" fill="#B2AA9A" />

          {/* Exactly 24 isometric classroom modules */}
          {modules.map((m) => (
            <g
              key={m.idx}
              ref={(el) => {
                moduleRefs.current[m.idx] = el;
              }}
              transform={`translate(${m.x.toFixed(1)}, ${m.y.toFixed(1)})`}
            >
              {/* Soft contact shadow */}
              <polygon points="-9,5 0,9.5 9,5 0,0.5" fill="rgba(16,27,53,0.16)" transform="translate(0, 7)" />
              {/* Left navy structural face */}
              <polygon points="-8,0 0,4 0,11 -8,7" fill="#182848" />
              {/* Right deep navy structural face */}
              <polygon points="8,0 0,4 0,11 8,7" fill="#0F1B33" />
              {/* Top warm ivory roof */}
              <polygon points="-8,0 0,-4.2 8,0 0,4" fill="#FAF7F0" stroke="rgba(16,27,53,0.2)" strokeWidth="0.55" />
              {/* Small orange/navy skylight indicator */}
              <rect
                ref={(el) => {
                  ledRefs.current[m.idx] = el;
                }}
                x="-2.4"
                y="-1.3"
                width="4.8"
                height="2.2"
                fill={m.idx >= total - 3 ? '#FF8500' : 'rgba(16,27,53,0.45)'}
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
});
