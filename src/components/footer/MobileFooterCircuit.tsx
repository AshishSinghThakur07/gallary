import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const CYCLE_SEC = 16.0;

/** Exact involute-style spur gear path so meshing teeth engage cleanly. */
function buildGearPath(teeth: number, modulePx: number, phaseRad = 0): string {
  const rp = (teeth * modulePx) / 2;
  const ra = rp + modulePx * 0.8;
  const rf = Math.max(2, rp - modulePx * 1.05);
  const step = (Math.PI * 2) / teeth;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a0 = phaseRad + i * step;
    const angles: Array<[number, number]> = [
      [a0 - step * 0.34, rf],
      [a0 - step * 0.2, rp],
      [a0 - step * 0.12, ra],
      [a0 + step * 0.12, ra],
      [a0 + step * 0.2, rp],
      [a0 + step * 0.34, rf],
    ];
    for (let j = 0; j < angles.length; j += 1) {
      const [ang, r] = angles[j];
      pts.push(
        `${i === 0 && j === 0 ? 'M' : 'L'}${(Math.cos(ang) * r).toFixed(2)},${(Math.sin(ang) * r).toFixed(2)}`,
      );
    }
  }
  pts.push('Z');
  return pts.join(' ');
}

// Single continuous 2-row circuit linking Row 01 (4 disciplines) -> Row 02 (3 disciplines)
// Crossover sits cleanly at y=104 between Row 01 (y<=78) and Row 02 (y>=120).
const CIRCUIT_PATH =
  'M 18 78 L 342 78 L 342 104 L 18 104 L 18 190 L 342 190';

const ROW1_NODES: ReadonlyArray<{ x: number; id: string }> = [
  { x: 48, id: 'energy' },
  { x: 136, id: 'mechanical' },
  { x: 224, id: 'civil' },
  { x: 312, id: 'computing' },
];

const ROW2_NODES: ReadonlyArray<{ x: number; id: string }> = [
  { x: 92, id: 'robotics' },
  { x: 180, id: 'biotech' },
  { x: 268, id: 'electronics' },
];

export interface MobileFooterCircuitProps {
  /** Whether the footer is currently inside/near the viewport. */
  inView: boolean;
}

/**
 * Dedicated compact two-row seven-discipline engineering circuit for mobile (<768px).
 * Fine warm-ivory linework, subtle navy fills, single orange energy pulse following
 * the exact connected path, and one shared rAF scheduler paused when offscreen.
 */
export function MobileFooterCircuit({ inView }: MobileFooterCircuitProps) {
  const reducedMotion = useReducedMotion();
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  );

  const busPathRef = useRef<SVGPathElement>(null);
  const pulseDotRef = useRef<SVGCircleElement>(null);
  const pulseTrailRef = useRef<SVGPathElement>(null);
  const turbineRef = useRef<SVGGElement>(null);
  const gearARef = useRef<SVGGElement>(null);
  const gearBRef = useRef<SVGGElement>(null);
  const carRef = useRef<SVGRectElement>(null);
  const cpuGlowRef = useRef<SVGRectElement>(null);
  const cpuTracesRef = useRef<SVGGElement>(null);
  const robotArmRef = useRef<SVGGElement>(null);
  const robotForeRef = useRef<SVGGElement>(null);
  const dnaRungsRef = useRef<(SVGLineElement | null)[]>([]);
  const dnaLeftDotsRef = useRef<(SVGCircleElement | null)[]>([]);
  const dnaRightDotsRef = useRef<(SVGCircleElement | null)[]>([]);
  const rfArcsRef = useRef<(SVGCircleElement | null)[]>([]);
  const nodePulseRef = useRef<(SVGCircleElement | null)[]>([]);

  const gears = useMemo(
    () => ({
      main: buildGearPath(12, 1.85, 0),
      pinion: buildGearPath(8, 1.85, Math.PI / 8),
    }),
    [],
  );

  useEffect(() => {
    const sync = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  useEffect(() => {
    const applyPose = (tSec: number) => {
      const cycle = ((tSec % CYCLE_SEC) + CYCLE_SEC) % CYCLE_SEC;
      const u = cycle / CYCLE_SEC;

      // 1. Energy — smooth turbine rotation
      if (turbineRef.current) {
        turbineRef.current.setAttribute(
          'transform',
          `rotate(${((tSec * 42) % 360).toFixed(2)})`,
        );
      }

      // 2. Mechanical — opposing gears at exact 12:8 (3:2) tooth ratio
      const mainDeg = (tSec * 36) % 360;
      const pinionDeg = -mainDeg * 1.5;
      if (gearARef.current) gearARef.current.setAttribute('transform', `rotate(${mainDeg.toFixed(2)})`);
      if (gearBRef.current) gearBRef.current.setAttribute('transform', `rotate(${pinionDeg.toFixed(2)})`);

      // 3. Civil — vehicle gliding smoothly across bridge deck
      if (carRef.current) {
        const carPhase = (tSec % 5.5) / 5.5;
        const cx = -30 + carPhase * 56;
        const arcY = 58 - 2.6 * (1 - Math.pow(cx / 28, 2));
        carRef.current.setAttribute('x', (cx - 4).toFixed(2));
        carRef.current.setAttribute('y', (arcY - 3).toFixed(2));
        carRef.current.setAttribute('opacity', carPhase < 0.08 || carPhase > 0.92 ? '0.2' : '1');
      }

      // 4. Computing & AI — sequential trace illumination & core pulse
      if (cpuGlowRef.current) {
        const core = 0.55 + 0.45 * Math.sin(tSec * 2.2);
        cpuGlowRef.current.setAttribute('opacity', core.toFixed(2));
      }
      if (cpuTracesRef.current) {
        const lines = cpuTracesRef.current.children;
        for (let i = 0; i < lines.length; i += 1) {
          const wave = Math.sin(tSec * 3.1 - i * 0.8);
          const lit = wave > 0.25 ? 0.95 : 0.3;
          lines[i].setAttribute('stroke', wave > 0.25 ? '#FF8500' : '#CBD5E1');
          lines[i].setAttribute('opacity', lit.toFixed(2));
        }
      }

      // 5. Robotics — restrained shoulder + forearm articulation
      if (robotArmRef.current) {
        const shoulder = -22 + Math.sin(tSec * 1.15) * 14;
        robotArmRef.current.setAttribute('transform', `translate(-6, 61) rotate(${shoulder.toFixed(2)})`);
      }
      if (robotForeRef.current) {
        const elbow = 52 + Math.cos(tSec * 1.15) * 18;
        robotForeRef.current.setAttribute('transform', `translate(0, -21) rotate(${elbow.toFixed(2)})`);
      }

      // 6. Biotechnology — rotating DNA double-helix base pairs
      const dnaSpin = tSec * 1.35;
      for (let i = 0; i < 6; i += 1) {
        const theta = dnaSpin + i * 0.85;
        const dx = Math.sin(theta) * 11;
        const y = 30 + i * 6.5;
        const rung = dnaRungsRef.current[i];
        const lDot = dnaLeftDotsRef.current[i];
        const rDot = dnaRightDotsRef.current[i];
        if (rung) {
          rung.setAttribute('x1', (-dx).toFixed(2));
          rung.setAttribute('x2', dx.toFixed(2));
          rung.setAttribute('y1', y.toFixed(2));
          rung.setAttribute('y2', y.toFixed(2));
          rung.setAttribute('opacity', (0.35 + 0.55 * Math.abs(Math.cos(theta))).toFixed(2));
        }
        if (lDot) {
          lDot.setAttribute('cx', (-dx).toFixed(2));
          lDot.setAttribute('cy', y.toFixed(2));
        }
        if (rDot) {
          rDot.setAttribute('cx', dx.toFixed(2));
          rDot.setAttribute('cy', y.toFixed(2));
        }
      }

      // 7. Electronics — restrained expanding signal arcs
      for (let i = 0; i < 3; i += 1) {
        const arc = rfArcsRef.current[i];
        if (!arc) continue;
        const p = (tSec * 0.45 + i / 3) % 1;
        const r = 4 + p * 16;
        arc.setAttribute('r', r.toFixed(2));
        arc.setAttribute('opacity', ((1 - p) * 0.72).toFixed(2));
      }

      // Connected orange energy pulse traveling along the real 2-row path
      const path = busPathRef.current;
      const dot = pulseDotRef.current;
      const trail = pulseTrailRef.current;
      if (path && dot && trail) {
        const total = path.getTotalLength();
        const dist = u * total;
        const pt = path.getPointAtLength(dist);
        dot.setAttribute('cx', pt.x.toFixed(2));
        dot.setAttribute('cy', pt.y.toFixed(2));
        trail.setAttribute('stroke-dasharray', `48 ${total}`);
        trail.setAttribute('stroke-dashoffset', (48 - dist).toFixed(2));

        // Subtle activation pulse when the signal crosses each station node
        const nodeNodes = [...ROW1_NODES.map((n) => ({ x: n.x, y: 78 })), ...ROW2_NODES.map((n) => ({ x: n.x, y: 190 }))];
        for (let i = 0; i < nodeNodes.length; i += 1) {
          const el = nodePulseRef.current[i];
          if (!el) continue;
          const near = Math.hypot(pt.x - nodeNodes[i].x, pt.y - nodeNodes[i].y) < 18;
          el.setAttribute('fill', near ? '#FF8500' : '#F7F4EC');
          el.setAttribute('opacity', near ? '1' : '0.45');
        }
      }
    };

    // Paint a balanced resting frame immediately (and stay static under reduced motion)
    applyPose(3.2);
    if (!inView || !tabVisible || reducedMotion) return;

    let rafId = 0;
    let last = performance.now();
    let elapsed = 3.2;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      elapsed += dt;
      applyPose(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, tabVisible, reducedMotion]);

  return (
    <div
      className="md:hidden w-full bg-[#0D1729] border-t border-white/10 px-[clamp(14px,4.5vw,20px)] py-3"
      aria-label="Seven engineering disciplines connected circuit"
      role="region"
    >
      <svg
        viewBox="0 0 360 206"
        className="w-full max-w-[420px] mx-auto h-auto block"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Continuous two-row engineering circuit trace */}
        <path
          ref={busPathRef}
          d={CIRCUIT_PATH}
          stroke="rgba(247, 244, 236, 0.22)"
          strokeWidth="1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          ref={pulseTrailRef}
          d={CIRCUIT_PATH}
          stroke="#FF8500"
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.88"
        />
        <circle ref={pulseDotRef} cx="18" cy="78" r="2.6" fill="#FF8500" />

        {/* Connection nodes */}
        {ROW1_NODES.map((n, i) => (
          <circle
            key={n.id}
            ref={(el) => {
              nodePulseRef.current[i] = el;
            }}
            cx={n.x}
            cy="78"
            r="2.4"
            fill="#F7F4EC"
            opacity="0.45"
          />
        ))}
        {ROW2_NODES.map((n, i) => (
          <circle
            key={n.id}
            ref={(el) => {
              nodePulseRef.current[ROW1_NODES.length + i] = el;
            }}
            cx={n.x}
            cy="190"
            r="2.4"
            fill="#F7F4EC"
            opacity="0.45"
          />
        ))}

        {/* ── ROW 01 ────────────────────────────────────────── */}
        {/* 01. Energy — Wind Turbine */}
        <g transform="translate(48, 0)" role="img" aria-label="Energy wind turbine">
          <title>Energy</title>
          <rect x="-10" y="70" width="20" height="4" fill="#1A2B48" stroke="#F7F4EC" strokeWidth="0.9" />
          <path d="M -3.5 70 L -1.5 34 L 1.5 34 L 3.5 70 Z" fill="#101B35" stroke="#F7F4EC" strokeWidth="1.1" />
          <g transform="translate(0, 34)">
            <g ref={turbineRef}>
              {[0, 120, 240].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M -1.4 0 L 0 -22 L 1.4 0 Z"
                  fill="#F7F4EC"
                />
              ))}
            </g>
            <circle cx="0" cy="0" r="2.8" fill="#FF8500" stroke="#101B35" strokeWidth="0.8" />
          </g>
        </g>

        {/* 02. Mechanical — Meshing 12T:8T Gears */}
        <g transform="translate(136, 0)" role="img" aria-label="Mechanical meshing gears">
          <title>Mechanical</title>
          <g transform="translate(-8, 50)">
            <g ref={gearARef}>
              <path d={gears.main} fill="#1A2B48" stroke="#F7F4EC" strokeWidth="1" />
              <circle cx="0" cy="0" r="4.2" fill="#101B35" stroke="#FF8500" strokeWidth="1.1" />
            </g>
          </g>
          <g transform="translate(10.5, 50)">
            <g ref={gearBRef}>
              <path d={gears.pinion} fill="#1A2B48" stroke="#F7F4EC" strokeWidth="1" />
              <circle cx="0" cy="0" r="2.8" fill="#101B35" stroke="#F7F4EC" strokeWidth="0.9" />
            </g>
          </g>
        </g>

        {/* 03. Civil — Cable-Stayed Bridge & Vehicle */}
        <g transform="translate(224, 0)" role="img" aria-label="Civil cable-stayed bridge">
          <title>Civil</title>
          <g stroke="rgba(247,244,236,0.55)" strokeWidth="0.7">
            <line x1="-14" y1="30" x2="-28" y2="57" />
            <line x1="-14" y1="36" x2="-22" y2="57" />
            <line x1="-14" y1="30" x2="-2" y2="56" />
            <line x1="14" y1="30" x2="2" y2="56" />
            <line x1="14" y1="36" x2="22" y2="57" />
            <line x1="14" y1="30" x2="28" y2="57" />
          </g>
          <rect x="-15.5" y="28" width="3" height="44" fill="#F7F4EC" />
          <rect x="12.5" y="28" width="3" height="44" fill="#F7F4EC" />
          <rect x="-16.5" y="28" width="5" height="2.6" fill="#FF8500" />
          <rect x="11.5" y="28" width="5" height="2.6" fill="#FF8500" />
          <path d="M -30 58 Q 0 53 30 58" stroke="#F7F4EC" strokeWidth="2.2" fill="none" />
          <rect ref={carRef} x="-4" y="54" width="7.5" height="3.2" rx="1" fill="#FF8500" />
        </g>

        {/* 04. Computing & AI — Processor Socket & Pathways */}
        <g transform="translate(312, 0)" role="img" aria-label="Computing and AI processor">
          <title>Computing &amp; AI</title>
          <rect x="-20" y="34" width="40" height="34" rx="2" fill="#1A2B48" stroke="#F7F4EC" strokeWidth="1" />
          <g ref={cpuTracesRef} strokeWidth="1" strokeLinecap="round">
            <line x1="-26" y1="44" x2="-13" y2="44" stroke="#CBD5E1" />
            <line x1="-26" y1="58" x2="-13" y2="58" stroke="#CBD5E1" />
            <line x1="13" y1="44" x2="26" y2="44" stroke="#CBD5E1" />
            <line x1="13" y1="58" x2="26" y2="58" stroke="#CBD5E1" />
          </g>
          <rect x="-11" y="40" width="22" height="22" rx="1.5" fill="#101B35" stroke="#F7F4EC" strokeWidth="1.2" />
          <rect ref={cpuGlowRef} x="-5" y="46" width="10" height="10" fill="#FF8500" />
        </g>

        {/* ── ROW 02 (optically centered) ───────────────────── */}
        {/* 05. Robotics — Articulated Arm */}
        <g transform="translate(92, 112)" role="img" aria-label="Robotics articulated arm">
          <title>Robotics</title>
          <rect x="-18" y="68" width="36" height="4" fill="#1A2B48" stroke="#F7F4EC" strokeWidth="0.9" />
          <rect x="-12" y="60" width="12" height="8" fill="#F7F4EC" />
          <rect x="11" y="63" width="6" height="5" fill="#FF8500" />
          <g ref={robotArmRef} transform="translate(-6, 61) rotate(-22)">
            <line x1="0" y1="0" x2="0" y2="-21" stroke="#FF8500" strokeWidth="3.6" strokeLinecap="round" />
            <g ref={robotForeRef} transform="translate(0, -21) rotate(52)">
              <line x1="0" y1="0" x2="0" y2="-18" stroke="#F7F4EC" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="0" cy="-18" r="2.2" fill="#101B35" stroke="#F7F4EC" strokeWidth="1" />
              <line x1="-2.5" y1="-20" x2="-2.5" y2="-24" stroke="#F7F4EC" strokeWidth="1" />
              <line x1="2.5" y1="-20" x2="2.5" y2="-24" stroke="#F7F4EC" strokeWidth="1" />
            </g>
            <circle cx="0" cy="-21" r="2.6" fill="#101B35" stroke="#F7F4EC" strokeWidth="1.1" />
          </g>
          <circle cx="-6" cy="61" r="3" fill="#101B35" stroke="#F7F4EC" strokeWidth="1.1" />
        </g>

        {/* 06. Biotechnology — Rotating DNA Double Helix */}
        <g transform="translate(180, 112)" role="img" aria-label="Biotechnology DNA double helix">
          <title>Biotechnology</title>
          <rect x="-12" y="68" width="24" height="4" fill="#1A2B48" stroke="#F7F4EC" strokeWidth="0.9" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <line
                ref={(el) => {
                  dnaRungsRef.current[i] = el;
                }}
                x1="-9"
                x2="9"
                y1={30 + i * 6.5}
                y2={30 + i * 6.5}
                stroke={i % 2 === 0 ? '#FF8500' : '#CBD5E1'}
                strokeWidth="1.1"
              />
              <circle
                ref={(el) => {
                  dnaLeftDotsRef.current[i] = el;
                }}
                cx="-9"
                cy={30 + i * 6.5}
                r="2.2"
                fill="#F7F4EC"
              />
              <circle
                ref={(el) => {
                  dnaRightDotsRef.current[i] = el;
                }}
                cx="9"
                cy={30 + i * 6.5}
                r="2.2"
                fill={i % 2 === 0 ? '#FF8500' : '#F7F4EC'}
              />
            </g>
          ))}
        </g>

        {/* 07. Electronics — Communication Tower & Signals */}
        <g transform="translate(268, 112)" role="img" aria-label="Electronics communication tower">
          <title>Electronics</title>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              ref={(el) => {
                rfArcsRef.current[i] = el;
              }}
              cx="0"
              cy="28"
              r={6 + i * 5}
              stroke="#FF8500"
              strokeWidth="1"
              opacity="0.4"
            />
          ))}
          <rect x="-14" y="68" width="28" height="4" fill="#1A2B48" stroke="#F7F4EC" strokeWidth="0.9" />
          <g stroke="#F7F4EC" strokeWidth="1.1" strokeLinejoin="round">
            <line x1="-11" y1="68" x2="-2" y2="32" />
            <line x1="11" y1="68" x2="2" y2="32" />
            <line x1="-8" y1="56" x2="8" y2="56" strokeWidth="0.8" />
            <line x1="-5.5" y1="45" x2="5.5" y2="45" strokeWidth="0.8" />
            <line x1="-11" y1="68" x2="8" y2="56" strokeWidth="0.7" />
            <line x1="11" y1="68" x2="-8" y2="56" strokeWidth="0.7" />
            <line x1="-8" y1="56" x2="5.5" y2="45" strokeWidth="0.7" />
            <line x1="8" y1="56" x2="-5.5" y2="45" strokeWidth="0.7" />
          </g>
          <line x1="0" y1="32" x2="0" y2="27" stroke="#F7F4EC" strokeWidth="1.2" />
          <circle cx="0" cy="28" r="2.6" fill="#FF8500" />
        </g>
      </svg>
    </div>
  );
}
