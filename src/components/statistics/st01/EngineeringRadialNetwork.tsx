import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';
import { ST01_TIMING, isReducedMotionActive, useCardTimeline, type StatVisualHandle } from './useStatisticsAnimation';

const NAVY = '#101B35';
const ORANGE = '#FF8500';
const RED = '#C93632';

const CX = 58;
const CY = 56;
const MAX_R = 40;

/**
 * ST-01 Card 03 — Radial Engineering Network (07 Engineering Disciplines).
 * Seven strictly equal-length axes (zero implied performance ranking!),
 * concentric rings, perimeter mesh, central hub, real discipline names from
 * `EXHIBITION_THEMES`, keyboard-focusable node tooltip, and hover rewind.
 */
export const EngineeringRadialNetwork = forwardRef<
  StatVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function EngineeringRadialNetwork({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const polyRef = useRef<SVGPolygonElement>(null);
  const axisRefs = useRef<(SVGLineElement | null)[]>([]);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const { progressRef, setState, kill, runCycle } = useCardTimeline();

  const total = EXHIBITION_THEMES.length; // canonical 7 disciplines

  const nodes = useMemo(
    () =>
      EXHIBITION_THEMES.map((theme, i) => {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / total;
        const vr = MAX_R * 0.88;
        return {
          idx: i,
          code: theme.code,
          shortTitle: theme.shortTitle,
          title: theme.title,
          ang,
          ax: CX + Math.cos(ang) * MAX_R,
          ay: CY + Math.sin(ang) * MAX_R,
          vx: CX + Math.cos(ang) * vr,
          vy: CY + Math.sin(ang) * vr,
          lx: CX + Math.cos(ang) * (MAX_R + 10.5),
          ly: CY + Math.sin(ang) * (MAX_R + 10.5),
        };
      }),
    [total],
  );

  const applyProgress = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    progressRef.current = c;

    const axisScale = Math.min(1, c * 1.4);
    axisRefs.current.forEach((line, i) => {
      if (!line) return;
      const n = nodes[i];
      line.setAttribute('x2', String(CX + (n.ax - CX) * axisScale));
      line.setAttribute('y2', String(CY + (n.ay - CY) * axisScale));
    });

    const nodeRatio = Math.max(0, Math.min(1, (c - 0.14) / 0.86));
    const litCount = Math.round(nodeRatio * total);
    if (numRef.current) {
      numRef.current.textContent = String(litCount).padStart(2, '0');
    }

    const pts: string[] = [];
    nodeRefs.current.forEach((circle, i) => {
      const n = nodes[i];
      const u = Math.max(0, Math.min(1, (c - 0.12 - i * 0.08) / 0.25));
      const px = CX + (n.vx - CX) * u;
      const py = CY + (n.vy - CY) * u;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      if (circle) {
        circle.setAttribute('cx', String(px));
        circle.setAttribute('cy', String(py));
        circle.setAttribute('opacity', u > 0.05 ? '1' : '0.15');
      }
    });

    if (polyRef.current) {
      polyRef.current.setAttribute('points', pts.join(' '));
      polyRef.current.setAttribute('opacity', String(Math.min(1, c * 1.3)));
    }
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
          duration: ST01_TIMING.radarForwardSec,
          ease: 'power3.out',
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
            duration: ST01_TIMING.radarForwardSec,
            ease: 'power3.out',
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

  const focusedNode = selectedIdx !== null ? nodes[selectedIdx] : null;

  return (
    <div className="flex flex-col gap-1.5 w-full select-none">
      <div className="flex items-center justify-between gap-2">
        <svg viewBox="0 0 116 112" className="w-[106px] sm:w-[116px] h-[102px] sm:h-[112px] shrink-0 overflow-visible" aria-hidden="true">
          {/* Concentric rings */}
          {[14, 27, 40].map((r) => (
            <circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="rgba(16,27,53,0.13)" strokeWidth="0.75" />
          ))}

          {/* 7 equal-length radial axes */}
          {nodes.map((n, i) => (
            <line
              key={n.code}
              ref={(el) => {
                axisRefs.current[i] = el;
              }}
              x1={CX}
              y1={CY}
              x2={n.ax}
              y2={n.ay}
              stroke="rgba(16,27,53,0.18)"
              strokeWidth="0.9"
            />
          ))}

          {/* Perimeter network web */}
          <polygon
            ref={polyRef}
            points={nodes.map((n) => `${n.vx.toFixed(1)},${n.vy.toFixed(1)}`).join(' ')}
            fill="rgba(255,133,0,0.15)"
            stroke={NAVY}
            strokeWidth="1.45"
          />

          {/* Interactive nodes */}
          {nodes.map((n, i) => {
            const isSel = selectedIdx === i;
            return (
              <g key={n.code}>
                <circle
                  ref={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  cx={n.vx}
                  cy={n.vy}
                  r={isSel ? 5 : 3.2}
                  fill={isSel ? ORANGE : NAVY}
                  stroke="#F7F4EC"
                  strokeWidth="1.1"
                  onMouseEnter={() => setSelectedIdx(i)}
                  onMouseLeave={() => setSelectedIdx(null)}
                  className="pointer-events-auto cursor-pointer"
                />
                <text
                  x={n.lx}
                  y={n.ly + 2.5}
                  fontSize="6.5"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill={isSel ? RED : '#59626E'}
                  textAnchor="middle"
                >
                  {n.code}
                </text>
              </g>
            );
          })}

          {/* Central hub */}
          <circle cx={CX} cy={CY} r="3.6" fill={NAVY} />
          <circle cx={CX} cy={CY} r="1.5" fill={RED} />
        </svg>

        <div className="flex flex-col items-end gap-1 min-w-0">
          <span
            ref={numRef}
            className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.35rem,2rem+1.2vw,3.25rem)]"
          >
            {String(value).padStart(2, '0')}
          </span>
          <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink text-right leading-tight">
            {microLabel}
          </span>
          {/* Live hovered/focused real discipline name */}
          <span className="font-mono text-[0.5625rem] font-semibold uppercase tracking-[0.06em] text-red text-right truncate max-w-[130px] h-[14px]">
            {focusedNode ? `${focusedNode.code} · ${focusedNode.shortTitle}` : 'ALL 7 LINKED'}
          </span>
        </div>
      </div>

      {/* Compact accessible discipline indicator pills (zero invented labels) */}
      <div className="flex flex-wrap gap-1 pt-0.5" role="group" aria-label="Engineering disciplines">
        {nodes.map((n, i) => (
          <button
            key={n.code}
            type="button"
            onMouseEnter={() => setSelectedIdx(i)}
            onMouseLeave={() => setSelectedIdx(null)}
            onFocus={() => setSelectedIdx(i)}
            onBlur={() => setSelectedIdx(null)}
            title={n.title}
            className={`px-1 py-0.5 font-mono text-[9px] font-semibold border rounded-none cursor-pointer focus-visible:outline-2 focus-visible:outline-orange ${
              selectedIdx === i
                ? 'bg-orange border-orange text-navy'
                : 'bg-transparent border-navy/15 text-slate-ink hover:border-navy/40'
            }`}
          >
            {n.code}
          </button>
        ))}
      </div>
    </div>
  );
});
