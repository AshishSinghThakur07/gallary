import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type StationId =
  | 'energy'
  | 'mechanical'
  | 'civil'
  | 'computing'
  | 'robotics'
  | 'biotech'
  | 'electronics';

const MASTER_CYCLE_SEC = 18.0;

/**
 * Generates an exact involute-style spur gear SVG path for real tooth-ratio meshing.
 */
function buildGearPath(
  teeth: number,
  modulePx: number,
  phaseOffsetRad = 0,
): string {
  const rp = (teeth * modulePx) / 2;
  const ra = rp + modulePx * 0.86;
  const rf = Math.max(2, rp - modulePx * 1.12);
  const step = (Math.PI * 2) / teeth;
  const pts: string[] = [];

  for (let i = 0; i < teeth; i += 1) {
    const a0 = phaseOffsetRad + i * step;
    const angles: Array<[number, number]> = [
      [a0 - step * 0.34, rf],
      [a0 - step * 0.21, rp],
      [a0 - step * 0.13, ra],
      [a0 + step * 0.13, ra],
      [a0 + step * 0.21, rp],
      [a0 + step * 0.34, rf],
    ];
    for (let j = 0; j < angles.length; j += 1) {
      const [ang, r] = angles[j];
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      pts.push(`${i === 0 && j === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
    }
  }
  pts.push('Z');
  return pts.join(' ');
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smooth01(t: number): number {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
}

/**
 * Analytical 2-link elbow-up inverse kinematics keeping rigid segment lengths.
 */
function solve2LinkIK(
  targetX: number,
  targetY: number,
  shoulderX: number,
  shoulderY: number,
  l1: number,
  l2: number,
): { elbowX: number; elbowY: number; wristX: number; wristY: number } {
  const dx = targetX - shoulderX;
  const dy = targetY - shoulderY;
  const distRaw = Math.hypot(dx, dy);
  const maxReach = l1 + l2 - 0.6;
  const minReach = Math.abs(l1 - l2) + 2;
  const dist = clamp(distRaw, minReach, maxReach);
  const scale = distRaw > 0.001 ? dist / distRaw : 1;
  const wx = shoulderX + dx * scale;
  const wy = shoulderY + dy * scale;

  const baseAngle = Math.atan2(wy - shoulderY, wx - shoulderX);
  const cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
  const elbowBend = Math.acos(cosA);
  // Choose upper-arch elbow pose for realistic overhead clearance
  const shoulderAngle = baseAngle - elbowBend;
  const elbowX = shoulderX + Math.cos(shoulderAngle) * l1;
  const elbowY = shoulderY + Math.sin(shoulderAngle) * l1;

  return { elbowX, elbowY, wristX: wx, wristY: wy };
}

function bridgeDeckY(x: number): number {
  const u = clamp(x / 94, -1, 1);
  return 76 - 4.4 * (1 - u * u);
}

const DNA_RUNGS = 11;
const DNA_BASE_Y = 21;
const DNA_STEP_Y = 6.2;

export interface FooterEngineeringIllustrationProps {
  /** Whether the footer is currently inside/near the viewport. */
  inView: boolean;
}

/**
 * The Innovation Circuit — Living 7-discipline miniature engineering ecosystem.
 * - Single shared requestAnimationFrame loop driving all 7 stations directly via SVG refs
 *   (zero React state updates per frame, paused offscreen / tab-hidden / reduced-motion).
 * - Desktop (>=768px): all 7 stations across full width.
 * - Mobile (<768px): native horizontal swipeable strip (`~2–3` stations crisp & readable)
 *   with continuous circuit connectivity and zero page-level overflow.
 */
export function FooterEngineeringIllustration({
  inView,
}: FooterEngineeringIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const [userPaused, setUserPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  );
  const [hasScrolledStrip, setHasScrolledStrip] = useState(false);

  const hoverRef = useRef<StationId | null>(null);
  const pointerWorldRef = useRef<{ x: number; y: number } | null>(null);
  const paused = userPaused || prefersReducedMotion;
  const activeRun = inView && tabVisible && !paused;

  // Refs for direct zero-rerender imperative SVG animation
  const energyBusPulseRef = useRef<SVGGElement>(null);
  const returnBusPulseRef = useRef<SVGGElement>(null);
  const stationRefs = useRef<Partial<Record<StationId, SVGGElement | null>>>({});
  const nodeRefs = useRef<Partial<Record<StationId, SVGCircleElement | null>>>({});

  // Turbine
  const rotorRef = useRef<SVGGElement>(null);
  const hubGlowRef = useRef<SVGCircleElement>(null);
  const windTrailRef = useRef<SVGGElement>(null);
  const turbinePulseRef = useRef<SVGLineElement>(null);

  // Gears
  const mainGearRef = useRef<SVGGElement>(null);
  const pinionGearRef = useRef<SVGGElement>(null);
  const gearArcRef = useRef<SVGCircleElement>(null);
  const gearBearingRef = useRef<SVGCircleElement>(null);

  // Bridge
  const car1Ref = useRef<SVGGElement>(null);
  const car2Ref = useRef<SVGGElement>(null);
  const car3Ref = useRef<SVGGElement>(null);
  const bridgeStressRef = useRef<SVGGElement>(null);
  const bridgeDeckPulseRef = useRef<SVGPathElement>(null);

  // Computing & AI
  const cpuLidRef = useRef<SVGGElement>(null);
  const cpuDieRef = useRef<SVGGElement>(null);
  const cpuCoreRef = useRef<SVGRectElement>(null);
  const cpuTracesRef = useRef<SVGGElement>(null);

  // Robotics (2-link IK)
  const robotUpperRef = useRef<SVGLineElement>(null);
  const robotUpperCoreRef = useRef<SVGLineElement>(null);
  const robotForeRef = useRef<SVGLineElement>(null);
  const robotForeCoreRef = useRef<SVGLineElement>(null);
  const robotElbowRef = useRef<SVGGElement>(null);
  const robotWristRef = useRef<SVGGElement>(null);
  const robotJawLRef = useRef<SVGPathElement>(null);
  const robotJawRRef = useRef<SVGPathElement>(null);
  const robotCubeRef = useRef<SVGRectElement>(null);
  const robotBaseLightRef = useRef<SVGCircleElement>(null);

  // Biotech DNA
  const dnaBackLinesRef = useRef<Array<SVGLineElement | null>>([]);
  const dnaFrontDotsRef = useRef<Array<SVGCircleElement | null>>([]);
  const dnaBackDotsRef = useRef<Array<SVGCircleElement | null>>([]);
  const dnaLeftStrandRef = useRef<SVGPathElement>(null);
  const dnaRightStrandRef = useRef<SVGPathElement>(null);

  // Electronics Tower
  const waveRefs = useRef<Array<SVGCircleElement | null>>([]);
  const towerBeaconRef = useRef<SVGCircleElement>(null);
  const towerPulseRef = useRef<SVGLineElement>(null);
  const dishRef = useRef<SVGGElement>(null);

  // Procedural exact meshing gears: Z1=24, Z2=12, module=2.15 -> d = 25.8 + 12.9 = 38.7
  const gearGeo = useMemo(() => {
    const m = 2.15;
    const z1 = 24;
    const z2 = 12;
    const r1 = (z1 * m) / 2; // 25.8
    const r2 = (z2 * m) / 2; // 12.9
    const centerDist = r1 + r2; // 38.7
    const meshAngle = 0.49; // rad (~28 deg below horizontal)
    return {
      pathMain: buildGearPath(z1, m, 0),
      pathPinion: buildGearPath(z2, m, Math.PI / z2),
      pinionX: Math.cos(meshAngle) * centerDist,
      pinionY: Math.sin(meshAngle) * centerDist,
      ratio: z1 / z2,
      meshDeg: (meshAngle * 180) / Math.PI,
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = 0;

    // Persistent continuous phase accumulators (zero jump on hover/unhover!)
    let masterT = 0.5;
    let turbineAngleDeg = 18;
    let turbineSpeed = 64; // deg/s (~5.6s/rev)
    let gearAngleDeg = 0;
    let gearSpeed = 24; // deg/s
    let dnaPhase = 0.6;
    let dnaSep = 0;
    let cpuExplode = 0;
    let stressAlpha = 0;
    let dishAngle = 0;
    let carPhase = 0;
    let robotClock = 1.4; // start mid-action so idle frame looks alive immediately
    let waveClock = 0;
    let pointerBiasX = 0;
    let pointerBiasY = 0;

    const STATION_ORDER: Array<{ id: StationId; start: number; end: number; x: number }> = [
      { id: 'energy', start: 0.0, end: 2.0, x: 118 },
      { id: 'mechanical', start: 2.0, end: 4.0, x: 318 },
      { id: 'civil', start: 4.0, end: 6.5, x: 540 },
      { id: 'computing', start: 6.5, end: 9.0, x: 722 },
      { id: 'robotics', start: 9.0, end: 12.0, x: 906 },
      { id: 'biotech', start: 12.0, end: 14.5, x: 1092 },
      { id: 'electronics', start: 14.5, end: 17.0, x: 1312 },
    ];

    const renderFrame = (dt: number) => {
      const h = hoverRef.current;

      if (!paused) {
        masterT = (masterT + dt) % MASTER_CYCLE_SEC;
        carPhase = (carPhase + dt) % 1000;
        waveClock = (waveClock + dt) % 1000;
        robotClock = (robotClock + dt) % 11.2;
      }

      // Compute activation intensity (0..1) for each station along 18s bus
      const act: Record<StationId, number> = {
        energy: 0,
        mechanical: 0,
        civil: 0,
        computing: 0,
        robotics: 0,
        biotech: 0,
        electronics: 0,
      };
      for (const s of STATION_ORDER) {
        const local = masterT >= s.start && masterT < s.end ? (masterT - s.start) / (s.end - s.start) : -1;
        const pulse = local >= 0 ? Math.sin(local * Math.PI) : 0;
        act[s.id] = paused ? 0 : pulse;
        const g = stationRefs.current[s.id];
        if (g) g.setAttribute('data-active', pulse > 0.25 || h === s.id ? 'true' : 'false');
        const nd = nodeRefs.current[s.id];
        if (nd) {
          nd.setAttribute('opacity', (0.38 + Math.max(pulse, h === s.id ? 0.9 : 0) * 0.62).toFixed(2));
          nd.setAttribute('r', (2.6 + pulse * 1.4).toFixed(2));
        }
      }

      // Energy bus travelling pulse (left -> right 0..17s, subtle return 17..18s)
      if (energyBusPulseRef.current && returnBusPulseRef.current) {
        if (paused) {
          energyBusPulseRef.current.setAttribute('opacity', '0');
          returnBusPulseRef.current.setAttribute('opacity', '0');
        } else if (masterT < 17.0) {
          const u = masterT / 17.0;
          const x = 118 + u * (1312 - 118);
          energyBusPulseRef.current.setAttribute('transform', `translate(${x.toFixed(1)}, 104)`);
          energyBusPulseRef.current.setAttribute('opacity', '0.92');
          returnBusPulseRef.current.setAttribute('opacity', '0');
        } else {
          const u = (masterT - 17.0) / 1.0;
          const x = 1312 - u * (1312 - 118);
          returnBusPulseRef.current.setAttribute('transform', `translate(${x.toFixed(1)}, 108)`);
          returnBusPulseRef.current.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.72).toFixed(2));
          energyBusPulseRef.current.setAttribute('opacity', '0');
        }
      }

      // 1. ENERGY — Wind Turbine (exact pivot 0,33)
      const targetTurbSpeed = (h === 'energy' ? 88 : 64 + Math.sin(masterT * 0.7) * 5) + act.energy * 18;
      turbineSpeed += (targetTurbSpeed - turbineSpeed) * Math.min(1, dt * 4);
      if (!paused) turbineAngleDeg = (turbineAngleDeg + turbineSpeed * dt) % 360;
      rotorRef.current?.setAttribute('transform', `rotate(${turbineAngleDeg.toFixed(2)})`);
      hubGlowRef.current?.setAttribute('opacity', (0.14 + Math.max(act.energy, h === 'energy' ? 0.65 : 0) * 0.42).toFixed(2));
      windTrailRef.current?.setAttribute('opacity', (Math.max(act.energy * 0.55, h === 'energy' ? 0.68 : 0)).toFixed(2));
      turbinePulseRef.current?.setAttribute('opacity', (act.energy * 0.9).toFixed(2));

      // 2. MECHANICAL — Exact Tooth-Ratio Meshing Gears (Z1=24, Z2=12, ratio=-2)
      const targetGearSpeed = (h === 'mechanical' ? 38 : 22) + act.mechanical * 16;
      gearSpeed += (targetGearSpeed - gearSpeed) * Math.min(1, dt * 4);
      if (!paused) gearAngleDeg = (gearAngleDeg + gearSpeed * dt) % 360;
      const pinionDeg = -gearAngleDeg * gearGeo.ratio;
      mainGearRef.current?.setAttribute('transform', `rotate(${gearAngleDeg.toFixed(2)})`);
      pinionGearRef.current?.setAttribute(
        'transform',
        `translate(${gearGeo.pinionX.toFixed(2)},${gearGeo.pinionY.toFixed(2)}) rotate(${pinionDeg.toFixed(2)})`,
      );
      gearBearingRef.current?.setAttribute('opacity', (0.35 + Math.max(act.mechanical, h === 'mechanical' ? 0.95 : 0) * 0.65).toFixed(2));
      gearArcRef.current?.setAttribute('opacity', (Math.max(act.mechanical * 0.85, h === 'mechanical' ? 0.9 : 0)).toFixed(2));

      // 3. CIVIL — Bridge masked vehicles & cable structural load path
      const placeCar = (
        el: SVGGElement | null,
        speed: number,
        offset: number,
        dir: 1 | -1,
        laneOffset: number,
      ) => {
        if (!el) return;
        const travel = ((carPhase * speed + offset) % 214) - 107;
        const x = dir === 1 ? travel : -travel;
        const y = bridgeDeckY(x) + laneOffset;
        const slope = (-2 * 4.4 * x) / (94 * 94);
        const angleDeg = (Math.atan(slope) * 180) / Math.PI;
        el.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`);
      };
      placeCar(car1Ref.current, 18, 22, 1, -2.5);
      placeCar(car2Ref.current, 15, 130, 1, -2.5);
      placeCar(car3Ref.current, 21, 75, -1, -1.2);
      const targetStress = Math.max(act.civil * 0.72, h === 'civil' ? 0.96 : 0);
      stressAlpha += (targetStress - stressAlpha) * Math.min(1, dt * 6);
      bridgeStressRef.current?.setAttribute('opacity', stressAlpha.toFixed(2));
      bridgeDeckPulseRef.current?.setAttribute('opacity', (act.civil * 0.95).toFixed(2));

      // 4. COMPUTING & AI — Exploded depth hover + active traces
      const targetCpuExp = h === 'computing' ? 1 : 0;
      cpuExplode += (targetCpuExp - cpuExplode) * Math.min(1, dt * 6);
      cpuLidRef.current?.setAttribute('transform', `translate(0, ${(-cpuExplode * 4.8).toFixed(2)})`);
      cpuDieRef.current?.setAttribute('transform', `translate(0, ${(-cpuExplode * 9.2).toFixed(2)})`);
      cpuCoreRef.current?.setAttribute(
        'opacity',
        (0.45 + Math.max(act.computing, h === 'computing' ? 0.9 : 0) * 0.55).toFixed(2),
      );
      if (cpuTracesRef.current && !paused) {
        cpuTracesRef.current.setAttribute('stroke-dashoffset', (-masterT * 24).toFixed(1));
        cpuTracesRef.current.setAttribute('opacity', (0.38 + Math.max(act.computing, h === 'computing' ? 0.75 : 0) * 0.62).toFixed(2));
      }

      // 5. ROBOTICS — Analytical 2-Link IK Pick-and-Place (rigid lengths L1=39, L2=36)
      // Full seamless 11.2s cycle: left->right transfer, then right->left return (zero teleport!)
      const sx = -2;
      const sy = 73;
      const L1 = 39;
      const L2 = 36;
      const padLX = -34;
      const padRX = 34;
      const padY = 85;
      const liftY = 50;
      const restX = 12;
      const restY = 38;

      const phase = robotClock % 11.2;
      const evalPickPlace = (t: number, fromX: number, toX: number) => {
        if (t < 0.55) return { x: restX, y: restY, jaw: 5.5, holding: false };
        if (t < 1.35) {
          const u = smooth01((t - 0.55) / 0.8);
          return { x: restX + (fromX - restX) * u, y: restY + (liftY - restY) * u, jaw: 5.5, holding: false };
        }
        if (t < 1.85) {
          const u = smooth01((t - 1.35) / 0.5);
          return { x: fromX, y: liftY + (padY - liftY) * u, jaw: 6.2, holding: false };
        }
        if (t < 2.2) return { x: fromX, y: padY, jaw: 6.2 - 3.0 * smooth01((t - 1.85) / 0.35), holding: true };
        if (t < 3.0) {
          const u = smooth01((t - 2.2) / 0.8);
          return { x: fromX, y: padY + (liftY - padY) * u, jaw: 3.2, holding: true };
        }
        if (t < 4.0) {
          const u = smooth01((t - 3.0) / 1.0);
          return { x: fromX + (toX - fromX) * u, y: liftY - Math.sin(u * Math.PI) * 8, jaw: 3.2, holding: true };
        }
        if (t < 4.5) {
          const u = smooth01((t - 4.0) / 0.5);
          return { x: toX, y: liftY + (padY - liftY) * u, jaw: 3.2, holding: true };
        }
        if (t < 4.85) return { x: toX, y: padY, jaw: 3.2 + 3.0 * smooth01((t - 4.5) / 0.35), holding: false };
        const u = smooth01((t - 4.85) / 0.75);
        return { x: toX + (restX - toX) * u, y: padY + (restY - padY) * u, jaw: 5.5, holding: false };
      };

      const isForward = phase < 5.6;
      const rState = isForward
        ? evalPickPlace(phase, padLX, padRX)
        : evalPickPlace(phase - 5.6, padRX, padLX);

      // Gentle pointer bias only when not actively gripping/placing
      const canBias = h === 'robotics' && !rState.holding && pointerWorldRef.current;
      const bxTarget = canBias ? clamp((pointerWorldRef.current!.x - 906) * 0.22, -10, 10) : 0;
      const byTarget = canBias ? clamp((pointerWorldRef.current!.y - 48) * 0.2, -7, 7) : 0;
      pointerBiasX += (bxTarget - pointerBiasX) * Math.min(1, dt * 6);
      pointerBiasY += (byTarget - pointerBiasY) * Math.min(1, dt * 6);

      const ik = solve2LinkIK(rState.x + pointerBiasX, rState.y - 10 + pointerBiasY, sx, sy, L1, L2);
      robotUpperRef.current?.setAttribute('x1', sx.toString());
      robotUpperRef.current?.setAttribute('y1', sy.toString());
      robotUpperRef.current?.setAttribute('x2', ik.elbowX.toFixed(2));
      robotUpperRef.current?.setAttribute('y2', ik.elbowY.toFixed(2));
      robotUpperCoreRef.current?.setAttribute('x1', sx.toString());
      robotUpperCoreRef.current?.setAttribute('y1', sy.toString());
      robotUpperCoreRef.current?.setAttribute('x2', ik.elbowX.toFixed(2));
      robotUpperCoreRef.current?.setAttribute('y2', ik.elbowY.toFixed(2));
      robotForeRef.current?.setAttribute('x1', ik.elbowX.toFixed(2));
      robotForeRef.current?.setAttribute('y1', ik.elbowY.toFixed(2));
      robotForeRef.current?.setAttribute('x2', ik.wristX.toFixed(2));
      robotForeRef.current?.setAttribute('y2', ik.wristY.toFixed(2));
      robotForeCoreRef.current?.setAttribute('x1', ik.elbowX.toFixed(2));
      robotForeCoreRef.current?.setAttribute('y1', ik.elbowY.toFixed(2));
      robotForeCoreRef.current?.setAttribute('x2', ik.wristX.toFixed(2));
      robotForeCoreRef.current?.setAttribute('y2', ik.wristY.toFixed(2));
      robotElbowRef.current?.setAttribute('transform', `translate(${ik.elbowX.toFixed(2)},${ik.elbowY.toFixed(2)})`);
      robotWristRef.current?.setAttribute('transform', `translate(${ik.wristX.toFixed(2)},${ik.wristY.toFixed(2)})`);
      robotJawLRef.current?.setAttribute('d', `M${(-rState.jaw).toFixed(1)},5 L${(-rState.jaw).toFixed(1)},13`);
      robotJawRRef.current?.setAttribute('d', `M${rState.jaw.toFixed(1)},5 L${rState.jaw.toFixed(1)},13`);
      robotBaseLightRef.current?.setAttribute('opacity', (0.35 + Math.max(act.robotics, h === 'robotics' ? 0.9 : 0) * 0.65).toFixed(2));

      const cubeX = rState.holding ? ik.wristX : isForward ? (phase < 2.2 ? padLX : padRX) : phase - 5.6 < 2.2 ? padRX : padLX;
      const cubeY = rState.holding ? ik.wristY + 9 : padY + 4;
      robotCubeRef.current?.setAttribute('x', (cubeX - 3.6).toFixed(2));
      robotCubeRef.current?.setAttribute('y', (cubeY - 3.6).toFixed(2));

      // 6. BIOTECH — Mathematically projected 3D rotating double helix
      if (!paused) dnaPhase = (dnaPhase + dt * 0.78) % (Math.PI * 2);
      const targetSep = h === 'biotech' ? 4.8 : 0;
      dnaSep += (targetSep - dnaSep) * Math.min(1, dt * 5);
      const scanPos = act.biotech > 0 ? smooth01((masterT - 12.0) / 2.5) * (DNA_RUNGS - 1) : -99;

      const leftPts: string[] = [];
      const rightPts: string[] = [];
      for (let i = 0; i < DNA_RUNGS; i += 1) {
        const y = DNA_BASE_Y + i * DNA_STEP_Y;
        const theta = dnaPhase + i * 0.56;
        const sx1 = Math.sin(theta) * 12.5;
        const depth = Math.cos(theta); // -1 rear .. +1 front
        const x1 = sx1 - (sx1 >= 0 ? -dnaSep : dnaSep) * 0.5;
        const x2 = -sx1 + (sx1 >= 0 ? -dnaSep : dnaSep) * 0.5;

        leftPts.push(`${i === 0 ? 'M' : 'L'}${x1.toFixed(1)},${y.toFixed(1)}`);
        rightPts.push(`${i === 0 ? 'M' : 'L'}${x2.toFixed(1)},${y.toFixed(1)}`);

        const scanBoost = Math.max(0, 1 - Math.abs(i - scanPos) * 0.65);
        const line = dnaBackLinesRef.current[i];
        if (line) {
          line.setAttribute('x1', x1.toFixed(1));
          line.setAttribute('x2', x2.toFixed(1));
          line.setAttribute('y1', y.toFixed(1));
          line.setAttribute('y2', y.toFixed(1));
          line.setAttribute('opacity', (0.35 + (1 - Math.abs(depth) * 0.35) * 0.5 + scanBoost * 0.3).toFixed(2));
          line.setAttribute('stroke', scanBoost > 0.35 ? '#FFAD42' : i % 2 === 0 ? '#72C4BC' : '#E0925D');
        }
        const fDot = dnaFrontDotsRef.current[i];
        const bDot = dnaBackDotsRef.current[i];
        if (fDot && bDot) {
          const frontIs1 = depth >= 0;
          fDot.setAttribute('cx', (frontIs1 ? x1 : x2).toFixed(1));
          fDot.setAttribute('cy', y.toFixed(1));
          fDot.setAttribute('r', (1.9 + Math.abs(depth) * 0.9 + scanBoost * 0.8).toFixed(2));
          fDot.setAttribute('opacity', (0.72 + Math.abs(depth) * 0.28).toFixed(2));
          bDot.setAttribute('cx', (frontIs1 ? x2 : x1).toFixed(1));
          bDot.setAttribute('cy', y.toFixed(1));
          bDot.setAttribute('r', (1.2 + (1 - Math.abs(depth)) * 0.5).toFixed(2));
          bDot.setAttribute('opacity', (0.34 + (1 - Math.abs(depth)) * 0.24).toFixed(2));
        }
      }
      dnaLeftStrandRef.current?.setAttribute('d', leftPts.join(' '));
      dnaRightStrandRef.current?.setAttribute('d', rightPts.join(' '));

      // 7. ELECTRONICS — Expanding RF waves + dish adjustment + beacon
      const waveRange = h === 'electronics' ? 38 : 29;
      for (let i = 0; i < 3; i += 1) {
        const w = waveRefs.current[i];
        if (!w) continue;
        if (paused) {
          w.setAttribute('r', (14 + i * 7).toString());
          w.setAttribute('opacity', (0.28 - i * 0.08).toFixed(2));
        } else {
          const u = ((waveClock * 0.34 + i / 3) % 1);
          w.setAttribute('r', (6 + u * waveRange).toFixed(1));
          w.setAttribute('opacity', (Math.sin(u * Math.PI) * (0.42 + act.electronics * 0.28)).toFixed(2));
        }
      }
      towerBeaconRef.current?.setAttribute('opacity', (0.22 + Math.max(act.electronics, h === 'electronics' ? 0.6 : 0) * 0.32).toFixed(2));
      towerPulseRef.current?.setAttribute('opacity', (act.electronics * 0.88).toFixed(2));
      const targetDish = h === 'electronics' ? -14 : Math.sin(masterT * 0.45) * 4;
      dishAngle += (targetDish - dishAngle) * Math.min(1, dt * 5);
      dishRef.current?.setAttribute('transform', `translate(9,58) rotate(${dishAngle.toFixed(2)})`);
    };

    // Paint initial static pose immediately (great for reduced-motion & instant zero-flicker frame 0)
    renderFrame(0);
    if (!activeRun) return undefined;

    const loop = (ts: number) => {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      renderFrame(dt);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeRun, paused, gearGeo]);

  return (
    <div
      data-circuit-paused={paused ? 'true' : 'false'}
      className="relative w-full bg-[#0A1220]/70 select-none"
    >
      {/* Subtle mobile swipe affordance + discreet pause/resume toggle */}
      <div className="flex items-center justify-between gap-2 px-4 md:px-6 pt-2.5 pb-1">
        <span className="md:hidden inline-flex items-center gap-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#8D9BB2]">
          <span>{hasScrolledStrip ? 'Innovation circuit' : 'Swipe circuit'}</span>
          {!hasScrolledStrip && <ChevronRight size={12} aria-hidden="true" className="text-[#FF8500]" />}
        </span>
        <span className="hidden md:inline font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#8D9BB2]/80">
          Innovation Circuit · 7 Disciplines
        </span>

        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={paused ? 'Resume engineering circuit animation' : 'Pause engineering circuit animation'}
            aria-pressed={paused}
            className="inline-flex items-center gap-1.5 min-h-[36px] md:min-h-[28px] px-2.5 rounded-[2px] border border-white/14 bg-[#0D1729]/85 text-[#A9B4C5] hover:border-[#FF8500]/70 hover:text-[#F7F4EC] font-mono text-[9.5px] uppercase tracking-[0.12em] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2"
          >
            {paused ? <Play size={10} aria-hidden="true" /> : <Pause size={10} aria-hidden="true" />}
            <span>{paused ? 'Play' : 'Pause'}</span>
          </button>
        )}
      </div>

      {/* Native horizontal swipe on mobile (shows ~2–3 large readable stations); full panorama on >=768px */}
      <div
        onScroll={(e) => {
          if (e.currentTarget.scrollLeft > 12 && !hasScrolledStrip) setHasScrolledStrip(true);
        }}
        className="ftr-circuit-scroll relative w-full overflow-x-auto md:overflow-hidden touch-pan-x"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <svg
          viewBox="0 0 1440 132"
          className="w-[1160px] md:w-full max-w-none mx-auto h-auto block"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Interactive miniature engineering circuit linking Energy, Mechanical, Civil, Computing & AI, Robotics, Biotech, and Electronics."
          onPointerMove={(e) => {
            const svg = e.currentTarget;
            const rect = svg.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            pointerWorldRef.current = {
              x: ((e.clientX - rect.left) / rect.width) * 1440,
              y: ((e.clientY - rect.top) / rect.height) * 132,
            };
          }}
          onPointerLeave={() => {
            hoverRef.current = null;
            pointerWorldRef.current = null;
          }}
        >
          <defs>
            <pattern id="ftr-c-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" stroke="rgba(224,229,238,0.024)" strokeWidth="0.7" />
            </pattern>
            <linearGradient id="ftr-c-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#697990" />
              <stop offset="40%" stopColor="#DCE4EE" />
              <stop offset="72%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#4F5E74" />
            </linearGradient>
            <linearGradient id="ftr-c-metal-v" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E4EAF2" />
              <stop offset="50%" stopColor="#9AA9BE" />
              <stop offset="100%" stopColor="#58677D" />
            </linearGradient>
            <linearGradient id="ftr-c-concrete" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D7D3C9" />
              <stop offset="55%" stopColor="#9B9E9C" />
              <stop offset="100%" stopColor="#5C6268" />
            </linearGradient>
            <linearGradient id="ftr-c-orange" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFAD42" />
              <stop offset="52%" stopColor="#FF8800" />
              <stop offset="100%" stopColor="#C46100" />
            </linearGradient>
            <linearGradient id="ftr-c-pcb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4052" />
              <stop offset="100%" stopColor="#0E2231" />
            </linearGradient>
            <linearGradient id="ftr-c-gold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B88332" />
              <stop offset="45%" stopColor="#F2CE7E" />
              <stop offset="100%" stopColor="#9C6A22" />
            </linearGradient>
            <linearGradient id="ftr-c-pulse" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF8800" stopOpacity="0" />
              <stop offset="50%" stopColor="#FFAD42" stopOpacity="1" />
              <stop offset="100%" stopColor="#FF8800" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="ftr-c-beacon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFAD42" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FF8800" stopOpacity="0" />
            </radialGradient>
            <clipPath id="ftr-bridge-mask">
              <rect x="-88" y="45" width="176" height="45" />
            </clipPath>
          </defs>

          {/* Subtle blueprint drafting grid */}
          <rect width="1440" height="132" fill="url(#ftr-c-grid)" />

          {/* Living horizontal circuit platform */}
          <rect x="0" y="100" width="1440" height="32" fill="rgba(16,27,53,0.7)" />
          <line x1="0" y1="100" x2="1440" y2="100" stroke="rgba(220,228,239,0.28)" strokeWidth="1" />
          <line x1="0" y1="104" x2="1440" y2="104" stroke="#32445F" strokeWidth="1.6" />
          <line x1="0" y1="108" x2="1440" y2="108" stroke="rgba(50,68,95,0.6)" strokeWidth="0.9" strokeDasharray="16 20" />

          {/* Precision measurement ticks */}
          {Array.from({ length: 73 }, (_, i) => {
            const x = i * 20;
            const major = i % 5 === 0;
            return (
              <line
                key={i}
                x1={x}
                y1="100"
                x2={x}
                y2={major ? '109' : '104.5'}
                stroke={major ? 'rgba(255,136,0,0.46)' : 'rgba(220,228,239,0.18)'}
                strokeWidth={major ? '1' : '0.6'}
              />
            );
          })}

          {/* Primary copper energy bus & restrained travelling signal segments */}
          <line x1="118" y1="104" x2="1312" y2="104" stroke="rgba(255,136,0,0.22)" strokeWidth="1.2" />
          <g ref={energyBusPulseRef} opacity="0">
            <rect x="-24" y="-1" width="48" height="2" rx="1" fill="url(#ftr-c-pulse)" />
            <circle cx="0" cy="0" r="1.8" fill="#FFE0B0" />
          </g>
          <g ref={returnBusPulseRef} opacity="0">
            <rect x="-20" y="-0.75" width="40" height="1.5" rx="0.75" fill="url(#ftr-c-pulse)" />
          </g>

          {/* Circuit platform nodes directly under each station */}
          {[
            ['energy', 118],
            ['mechanical', 318],
            ['civil', 540],
            ['computing', 722],
            ['robotics', 906],
            ['biotech', 1092],
            ['electronics', 1312],
          ].map(([id, x]) => (
            <circle
              key={id as string}
              ref={(el) => {
                nodeRefs.current[id as StationId] = el;
              }}
              cx={x as number}
              cy="104"
              r="2.8"
              fill="#FF8800"
              opacity="0.4"
            />
          ))}

          {/* ── 1. ENERGY — Realistic Wind Turbine ─────────────────────────── */}
          <g
            ref={(el) => { stationRefs.current.energy = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(118, 0)"
            onPointerEnter={() => { hoverRef.current = 'energy'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-48" y="4" width="96" height="122" fill="transparent" />
            <ellipse cx="0" cy="100.5" rx="22" ry="2.6" fill="rgba(0,0,0,0.45)" />
            {/* Airflow trails (hidden at rest, visible subtly on activation/hover) */}
            <g ref={windTrailRef} stroke="#909FB4" strokeWidth="0.9" strokeLinecap="round" opacity="0">
              <path d="M-38,24 Q-18,18 -4,22" />
              <path d="M-42,35 Q-22,30 -6,34" />
              <path d="M-34,47 Q-16,42 2,44" />
            </g>
            <rect x="-14" y="95" width="28" height="5" rx="1" fill="url(#ftr-c-concrete)" />
            <rect x="-8" y="91" width="16" height="4" fill="#64748B" />
            <polygon points="-5.2,91 5.2,91 2.6,34 -2.6,34" fill="url(#ftr-c-metal)" />
            <line ref={turbinePulseRef} x1="0" y1="36" x2="0" y2="99" stroke="#FFAD42" strokeWidth="1.6" opacity="0" />
            <rect x="-9" y="29" width="19" height="8" rx="3" fill="url(#ftr-c-metal-v)" stroke="#475569" strokeWidth="0.6" />
            <rect x="4" y="31" width="4" height="3" fill="#FF8800" />
            {/* Rotor rigidly centered at (0,33) */}
            <g transform="translate(0,33)">
              <g ref={rotorRef}>
                <path d="M0,0 C-2,-10 -2.6,-21 -0.6,-30 C0.8,-21 2,-10 0,0 Z" fill="url(#ftr-c-metal-v)" stroke="#64748B" strokeWidth="0.45" />
                <path d="M0,0 C9.5,3.5 18.5,10 26,16 C17,11.8 8.2,7.4 0,0 Z" fill="url(#ftr-c-metal-v)" stroke="#64748B" strokeWidth="0.45" />
                <path d="M0,0 C-9.5,3.5 -18.5,10 -26,16 C-17,11.8 -8.2,7.4 0,0 Z" fill="url(#ftr-c-metal-v)" stroke="#64748B" strokeWidth="0.45" />
              </g>
              <circle cx="0" cy="0" r="3.8" fill="url(#ftr-c-orange)" stroke="#7C3B00" strokeWidth="0.5" />
              <circle ref={hubGlowRef} cx="0" cy="0" r="4.8" fill="url(#ftr-c-beacon)" opacity="0.14" />
            </g>
            <text x="0" y="121" textAnchor="middle" className="ftr-station-label">ENERGY</text>
            <line x1="-22" y1="125" x2="22" y2="125" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>

          {/* ── 2. MECHANICAL — Exact Tooth-Ratio Precision Gears ──────────── */}
          <g
            ref={(el) => { stationRefs.current.mechanical = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(318, 61)"
            onPointerEnter={() => { hoverRef.current = 'mechanical'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-46" y="-42" width="102" height="108" fill="transparent" />
            <ellipse cx="4" cy="39.5" rx="38" ry="2.8" fill="rgba(0,0,0,0.45)" />
            {/* Measurement hover arc */}
            <circle ref={gearArcRef} cx="0" cy="0" r="32" stroke="#FFAD42" strokeWidth="0.9" strokeDasharray="6 6" opacity="0" />
            {/* Main 24T involute gear */}
            <g ref={mainGearRef}>
              <path d={gearGeo.pathMain} fill="url(#ftr-c-metal-v)" stroke="#475569" strokeWidth="0.6" />
              <circle cx="0" cy="0" r="19" fill="#132036" stroke="#909FB4" strokeWidth="0.9" />
              {[0, 72, 144, 216, 288].map((deg) => (
                <rect key={deg} x="-2.4" y="-19" width="4.8" height="11" fill="url(#ftr-c-metal)" transform={`rotate(${deg})`} />
              ))}
              <circle cx="0" cy="0" r="8.8" fill="url(#ftr-c-metal-v)" stroke="#475569" strokeWidth="0.7" />
              <circle cx="0" cy="0" r="4.2" fill="#0B1424" stroke="#FF8800" strokeWidth="1.2" />
            </g>
            {/* Central bearing activation glow */}
            <circle ref={gearBearingRef} cx="0" cy="0" r="3.4" fill="#FFAD42" opacity="0.35" />
            {/* Meshing 12T involute pinion (exact centerDist = r1+r2 = 38.7, 2× opposite speed) */}
            <g ref={pinionGearRef}>
              <path d={gearGeo.pathPinion} fill="url(#ftr-c-metal)" stroke="#334155" strokeWidth="0.55" />
              <circle cx="0" cy="0" r="5.2" fill="#132036" stroke="#FF8800" strokeWidth="1" />
              <circle cx="0" cy="0" r="2.2" fill="#DCE4EF" />
            </g>
            <text x="6" y="60" textAnchor="middle" className="ftr-station-label">MECHANICAL</text>
            <line x1="-26" y1="64" x2="38" y2="64" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>

          {/* ── 3. CIVIL — Living Cable-Stayed Bridge ──────────────────────── */}
          <g
            ref={(el) => { stationRefs.current.civil = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(540, 0)"
            onPointerEnter={() => { hoverRef.current = 'civil'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-100" y="10" width="200" height="118" fill="transparent" />
            <ellipse cx="0" cy="100.5" rx="92" ry="2.8" fill="rgba(0,0,0,0.45)" />
            <rect x="-78" y="92" width="156" height="8" fill="rgba(54,104,148,0.22)" />
            <rect x="-54" y="76" width="12" height="24" fill="url(#ftr-c-concrete)" />
            <rect x="42" y="76" width="12" height="24" fill="url(#ftr-c-concrete)" />
            <rect x="-86" y="78" width="10" height="22" fill="url(#ftr-c-concrete)" />
            <rect x="76" y="78" width="10" height="22" fill="url(#ftr-c-concrete)" />
            {/* Base cables */}
            <g stroke="#CBD5E1" strokeWidth="0.75" opacity="0.78">
              {[-18, -32, -46, -60, 16, 30, 44].map((dx, i) => (
                <line key={`l${i}`} x1="-48" y1={30 + (i % 4) * 3} x2={-48 + dx} y2="75" />
              ))}
              {[-16, -30, -44, 18, 32, 46, 60].map((dx, i) => (
                <line key={`r${i}`} x1="48" y1={30 + (i % 4) * 3} x2={48 + dx} y2="75" />
              ))}
            </g>
            {/* Structural stress/activation load path overlay */}
            <g ref={bridgeStressRef} stroke="#FF8800" strokeWidth="1.25" opacity="0">
              {[-18, -32, -46, 16, 30, 44].map((dx, i) => (
                <line key={`sl${i}`} x1="-48" y1={30 + (i % 4) * 3} x2={-48 + dx} y2="75" />
              ))}
              {[-16, -30, -44, 18, 32, 46].map((dx, i) => (
                <line key={`sr${i}`} x1="48" y1={30 + (i % 4) * 3} x2={48 + dx} y2="75" />
              ))}
              <line x1="-48" y1="24" x2="-48" y2="100" strokeWidth="1.6" />
              <line x1="48" y1="24" x2="48" y2="100" strokeWidth="1.6" />
            </g>
            {/* Tapered pylons */}
            <polygon points="-51.5,76 -44.5,76 -46,24 -50,24" fill="url(#ftr-c-concrete)" stroke="#475569" strokeWidth="0.45" />
            <polygon points="44.5,76 51.5,76 50,24 46,24" fill="url(#ftr-c-concrete)" stroke="#475569" strokeWidth="0.45" />
            <rect x="-51" y="32" width="6" height="3" fill="#FF8800" />
            <rect x="45" y="32" width="6" height="3" fill="#FF8800" />
            {/* Cambered deck */}
            <path d="M-94,76 Q0,67.2 94,76 L94,81 Q0,72.2 -94,81 Z" fill="url(#ftr-c-metal-v)" stroke="#475569" strokeWidth="0.5" />
            <path d="M-92,77.6 Q0,68.8 92,77.6" stroke="#FF8800" strokeWidth="0.9" opacity="0.6" />
            <path ref={bridgeDeckPulseRef} d="M-92,77.6 Q0,68.8 92,77.6" stroke="#FFAD42" strokeWidth="2.1" opacity="0" />
            {/* Masked moving vehicles (headlights + red taillights) */}
            <g clipPath="url(#ftr-bridge-mask)">
              <g ref={car1Ref}>
                <rect x="-5" y="-3" width="10" height="3.4" rx="1" fill="#DCE4EF" />
                <circle cx="5.2" cy="-1.2" r="1" fill="#FFE7AE" />
                <circle cx="-5" cy="-1.2" r="0.8" fill="#E0433E" />
              </g>
              <g ref={car2Ref}>
                <rect x="-4.5" y="-3" width="9" height="3.4" rx="1" fill="#FFAD42" />
                <circle cx="4.8" cy="-1.2" r="0.95" fill="#FFE7AE" />
                <circle cx="-4.5" cy="-1.2" r="0.8" fill="#E0433E" />
              </g>
              <g ref={car3Ref}>
                <rect x="-5" y="-3" width="10" height="3.4" rx="1" fill="#909FB4" />
                <circle cx="-5.2" cy="-1.2" r="1" fill="#FFE7AE" />
                <circle cx="5" cy="-1.2" r="0.8" fill="#E0433E" />
              </g>
            </g>
            <text x="0" y="121" textAnchor="middle" className="ftr-station-label">CIVIL</text>
            <line x1="-18" y1="125" x2="18" y2="125" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>

          {/* ── 4. COMPUTING & AI — Active Multi-Layer Processor ───────────── */}
          <g
            ref={(el) => { stationRefs.current.computing = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(722, 61)"
            onPointerEnter={() => { hoverRef.current = 'computing'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-50" y="-42" width="100" height="108" fill="transparent" />
            <ellipse cx="0" cy="39.5" rx="44" ry="2.8" fill="rgba(0,0,0,0.45)" />
            {/* Gold pins */}
            <g stroke="url(#ftr-c-gold)" strokeWidth="2.1" strokeLinecap="round">
              {[-20, -12, -4, 4, 12, 20].map((p) => (
                <g key={p}>
                  <line x1={p} y1="-34" x2={p} y2="-26" />
                  <line x1={p} y1="26" x2={p} y2="34" />
                  <line x1="-36" y1={p * 0.9} x2="-28" y2={p * 0.9} />
                  <line x1="28" y1={p * 0.9} x2="36" y2={p * 0.9} />
                </g>
              ))}
            </g>
            {/* Base PCB substrate */}
            <rect x="-29" y="-27" width="58" height="54" rx="3.5" fill="url(#ftr-c-pcb)" stroke="#64748B" strokeWidth="1" />
            {/* Animated circuit traces */}
            <g ref={cpuTracesRef} stroke="#FFAD42" strokeWidth="1" strokeDasharray="6 8" opacity="0.45">
              <path d="M-24,-12 H-10 M24,-12 H10 M-24,12 H-10 M24,12 H10 M0,-24 V-12 M0,24 V12" />
            </g>
            {/* Middle IHS heatspreader (lifts slightly on hover) */}
            <g ref={cpuLidRef}>
              <rect x="-18" y="-17" width="36" height="34" rx="2" fill="url(#ftr-c-metal-v)" stroke="#334155" strokeWidth="0.7" />
            </g>
            {/* Top silicon AI core (lifts further on hover revealing depth) */}
            <g ref={cpuDieRef}>
              <rect x="-10" y="-9.5" width="20" height="19" rx="1" fill="#0F172A" stroke="#FF8800" strokeWidth="1.3" />
              <rect ref={cpuCoreRef} x="-5.5" y="-5" width="11" height="10" rx="0.6" fill="#FF8800" opacity="0.48" />
              <circle cx="0" cy="0" r="1.6" fill="#FFE7BA" />
            </g>
            <text x="0" y="60" textAnchor="middle" className="ftr-station-label">COMPUTING &amp; AI</text>
            <line x1="-38" y1="64" x2="38" y2="64" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>

          {/* ── 5. ROBOTICS — Analytical 2-Link IK Pick-and-Place Arm ──────── */}
          <g
            ref={(el) => { stationRefs.current.robotics = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(906, 0)"
            onPointerEnter={() => { hoverRef.current = 'robotics'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-56" y="4" width="112" height="124" fill="transparent" />
            <ellipse cx="0" cy="100.5" rx="44" ry="2.8" fill="rgba(0,0,0,0.45)" />
            {/* Pickup & Drop pads */}
            <rect x="-41" y="92" width="14" height="4" rx="1" fill="#32445F" stroke="#909FB4" strokeWidth="0.6" />
            <rect x="27" y="92" width="14" height="4" rx="1" fill="#32445F" stroke="#909FB4" strokeWidth="0.6" />
            {/* Industrial bolted rail base */}
            <rect x="-46" y="95" width="92" height="5" rx="1" fill="url(#ftr-c-metal)" />
            <rect x="-14" y="83" width="24" height="12" rx="1.5" fill="#1E293B" stroke="#64748B" strokeWidth="0.7" />
            <rect x="-10" y="73" width="16" height="10" rx="2" fill="url(#ftr-c-orange)" />
            {/* Rigid IK arm links */}
            <line ref={robotUpperRef} x1="-2" y1="73" x2="-14" y2="38" stroke="url(#ftr-c-orange)" strokeWidth="8.5" strokeLinecap="round" />
            <line ref={robotUpperCoreRef} x1="-2" y1="73" x2="-14" y2="38" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            <line ref={robotForeRef} x1="-14" y1="38" x2="22" y2="32" stroke="url(#ftr-c-orange)" strokeWidth="6.8" strokeLinecap="round" />
            <line ref={robotForeCoreRef} x1="-14" y1="38" x2="22" y2="32" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" />
            {/* Shoulder joint */}
            <circle cx="-2" cy="73" r="5.6" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1" />
            <circle ref={robotBaseLightRef} cx="-2" cy="73" r="2.2" fill="#FF8800" opacity="0.4" />
            {/* Elbow joint */}
            <g ref={robotElbowRef}>
              <circle cx="0" cy="0" r="5" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1" />
              <circle cx="0" cy="0" r="1.9" fill="#FF8800" />
            </g>
            {/* Wrist + vertical parallel gripper jaws */}
            <g ref={robotWristRef}>
              <circle cx="0" cy="0" r="3.8" fill="url(#ftr-c-metal-v)" stroke="#334155" strokeWidth="0.6" />
              <line x1="-5" y1="4.5" x2="5" y2="4.5" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
              <path ref={robotJawLRef} d="M-5.5,5 L-5.5,13" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <path ref={robotJawRRef} d="M5.5,5 L5.5,13" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Carried gold module */}
            <rect ref={robotCubeRef} x="-37.6" y="85.4" width="7.2" height="7.2" rx="0.8" fill="url(#ftr-c-gold)" stroke="#5A3C0C" strokeWidth="0.5" />
            <text x="0" y="121" textAnchor="middle" className="ftr-station-label">ROBOTICS</text>
            <line x1="-26" y1="125" x2="26" y2="125" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>

          {/* ── 6. BIOTECH — 3D Projected Rotating DNA Double Helix ────────── */}
          <g
            ref={(el) => { stationRefs.current.biotech = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(1092, 0)"
            onPointerEnter={() => { hoverRef.current = 'biotech'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-42" y="10" width="84" height="118" fill="transparent" />
            <ellipse cx="0" cy="100.5" rx="22" ry="2.6" fill="rgba(0,0,0,0.45)" />
            <rect x="-15" y="95" width="30" height="5" rx="2" fill="url(#ftr-c-metal-v)" />
            <rect x="-10" y="92" width="20" height="3" fill="#2A6E6B" />
            {/* Dynamic base-pair rungs */}
            {Array.from({ length: DNA_RUNGS }, (_, i) => (
              <line
                key={`dr-${i}`}
                ref={(el) => { dnaBackLinesRef.current[i] = el; }}
                stroke="#72C4BC"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ))}
            {/* Back molecular nodes */}
            {Array.from({ length: DNA_RUNGS }, (_, i) => (
              <circle
                key={`db-${i}`}
                ref={(el) => { dnaBackDotsRef.current[i] = el; }}
                fill="#A9B4C5"
                r="1.4"
              />
            ))}
            {/* Helical backbone ribbons */}
            <path ref={dnaLeftStrandRef} stroke="#72C4BC" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path ref={dnaRightStrandRef} stroke="#DCE4EF" strokeWidth="2.3" strokeLinecap="round" fill="none" opacity="0.9" />
            {/* Front molecular nodes */}
            {Array.from({ length: DNA_RUNGS }, (_, i) => (
              <circle
                key={`df-${i}`}
                ref={(el) => { dnaFrontDotsRef.current[i] = el; }}
                fill={i % 2 === 0 ? '#FFE2B8' : '#7FE0D6'}
                r="2.2"
              />
            ))}
            <text x="0" y="121" textAnchor="middle" className="ftr-station-label">BIOTECH</text>
            <line x1="-22" y1="125" x2="22" y2="125" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>

          {/* ── 7. ELECTRONICS — Communication Tower & RF Waves ────────────── */}
          <g
            ref={(el) => { stationRefs.current.electronics = el; }}
            className="ftr-station cursor-pointer"
            transform="translate(1312, 0)"
            onPointerEnter={() => { hoverRef.current = 'electronics'; }}
            onPointerLeave={() => { hoverRef.current = null; }}
          >
            <rect x="-50" y="0" width="100" height="128" fill="transparent" />
            <ellipse cx="0" cy="100.5" rx="28" ry="2.8" fill="rgba(0,0,0,0.45)" />
            {/* Expanding concentric RF waves */}
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                ref={(el) => { waveRefs.current[i] = el; }}
                cx="0"
                cy="18"
                r={12 + i * 8}
                stroke="#FF8800"
                strokeWidth="1"
                opacity="0.25"
              />
            ))}
            <circle ref={towerBeaconRef} cx="0" cy="18" r="5.5" fill="url(#ftr-c-beacon)" opacity="0.22" />
            <rect x="-22" y="95" width="44" height="5" rx="1" fill="url(#ftr-c-concrete)" />
            <line ref={towerPulseRef} x1="0" y1="24" x2="0" y2="99" stroke="#FFAD42" strokeWidth="1.6" opacity="0" />
            <g stroke="url(#ftr-c-metal-v)" strokeWidth="1.8" strokeLinejoin="round">
              <line x1="-18" y1="95" x2="-3" y2="24" />
              <line x1="18" y1="95" x2="3" y2="24" />
            </g>
            <g stroke="#94A3B8" strokeWidth="0.95">
              <line x1="-15" y1="82" x2="15" y2="82" />
              <line x1="-11.5" y1="67" x2="11.5" y2="67" />
              <line x1="-8" y1="52" x2="8" y2="52" />
              <line x1="-5.2" y1="38" x2="5.2" y2="38" />
              <line x1="-18" y1="95" x2="15" y2="82" />
              <line x1="18" y1="95" x2="-15" y2="82" />
              <line x1="-15" y1="82" x2="11.5" y2="67" />
              <line x1="15" y1="82" x2="-11.5" y2="67" />
              <line x1="-11.5" y1="67" x2="8" y2="52" />
              <line x1="11.5" y1="67" x2="-8" y2="52" />
              <line x1="-8" y1="52" x2="5.2" y2="38" />
              <line x1="8" y1="52" x2="-5.2" y2="38" />
            </g>
            {/* Articulating parabolic microwave dish */}
            <g ref={dishRef} transform="translate(9,58)">
              <path d="M0,0 Q11,-2 10,11 Q0,11 0,0 Z" fill="url(#ftr-c-metal-v)" stroke="#475569" strokeWidth="0.6" />
              <line x1="5" y1="5" x2="12" y2="2" stroke="#FF8800" strokeWidth="0.9" />
            </g>
            <rect x="-8" y="25" width="3" height="10" rx="0.5" fill="#DCE4EE" />
            <rect x="5" y="25" width="3" height="10" rx="0.5" fill="#DCE4EE" />
            <line x1="0" y1="24" x2="0" y2="17" stroke="#CBD5E1" strokeWidth="1.6" />
            <circle cx="0" cy="17" r="3" fill="url(#ftr-c-orange)" />
            <circle cx="-0.8" cy="16.2" r="0.9" fill="#FFF2DE" />
            <text x="0" y="121" textAnchor="middle" className="ftr-station-label">ELECTRONICS</text>
            <line x1="-30" y1="125" x2="30" y2="125" stroke="#FF8800" strokeWidth="1.2" className="ftr-station-underline" />
          </g>
        </svg>
      </div>
    </div>
  );
}
