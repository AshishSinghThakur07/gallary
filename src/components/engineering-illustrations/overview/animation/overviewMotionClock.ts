import {
  cruiseVelocityCurve01,
  smootherstep01,
} from '../../motion/motionProfiles';
import {
  MINI_ENGINE_LAYOUT,
  MINI_ROBOT_LAYOUT,
  OVERVIEW_CYCLE_SEC,
} from '../config/overviewLayout';

/**
 * Deterministic single-clock evaluator for the 24.0s continuous IA-14 ecosystem.
 * Every subsystem period divides 24.0 cleanly for exact C1 loop continuity:
 *  - Turbine: 4.0s (6 revs)      - Crankshaft: 2.0s (12 revs) / Gear B: 3.0s (8 revs)
 *  - Robot:   8.0s (3 cycles)    - DNA:       12.0s (2 revs) / scan: 4.0s (6 waves)
 *  - Vehicle: 6.0s (4 crossings) - Comms RF:   3.0s (8 waves)
 *  - CPU:     3.0s (8 pulses)    - Solar:      6.0s (4 sweeps)
 *  - Network: 4.0s (6 pulses)
 */

const TWO_PI = Math.PI * 2;

export function wrapOverviewTime(t: number): number {
  const m = t % OVERVIEW_CYCLE_SEC;
  return m < 0 ? m + OVERVIEW_CYCLE_SEC : m;
}

export function smoothstep01(x: number): number {
  // Routed to C2-continuous quintic smootherstep for servo-grade acceleration/braking
  return smootherstep01(x);
}

export function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

function lerpVec3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  u: number,
): [number, number, number] {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

/** Exact planar 2-link analytical IK in the robot base yaw frame. */
export interface MiniRobotState {
  readonly baseYaw: number;
  readonly shoulderPitch: number;
  readonly elbowPitch: number;
  readonly wristPitch: number;
  readonly jawSpread: number;
  readonly tipLocal: readonly [number, number, number];
  readonly partState: 'at-pickup' | 'attached' | 'at-fixture';
}

function solveMiniRobotIK(tipLocal: readonly [number, number, number]): {
  baseYaw: number;
  shoulderPitch: number;
  elbowPitch: number;
  wristPitch: number;
} {
  const [bx, , bz] = MINI_ROBOT_LAYOUT.baseLocalPos;
  const dx = tipLocal[0] - bx;
  const dz = tipLocal[2] - bz;
  const horiz = Math.max(0.08, Math.hypot(dx, dz));
  // Three.js +Y rotation: local +X points to (cos yaw, 0, -sin yaw)
  const baseYaw = Math.atan2(-dz, dx);

  // Wrist pitch pivot sits directly above TCP by gripperDrop
  const wy = tipLocal[1] + MINI_ROBOT_LAYOUT.gripperDrop;
  const dy = wy - MINI_ROBOT_LAYOUT.shoulderPivotY;

  const L1 = MINI_ROBOT_LAYOUT.upperLen;
  const L2 = MINI_ROBOT_LAYOUT.foreLen;
  const maxReach = (L1 + L2) * 0.992;
  const minReach = Math.abs(L1 - L2) + 0.04;
  const dist = Math.max(minReach, Math.min(maxReach, Math.hypot(horiz, dy)));

  const cosElbow = Math.max(-1, Math.min(1, (dist * dist - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const elbowBend = Math.acos(cosElbow); // >0 elbow-up bend toward +X

  const beta = Math.atan2(dy, horiz);
  const cosAlpha = Math.max(-1, Math.min(1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)));
  const alpha = Math.acos(cosAlpha);

  // Local +Y arm segment tilted forward (+X) uses negative Z rotation (-theta)
  const theta1 = beta + alpha; // elevation angle from +X
  const shoulderPitch = theta1 - Math.PI / 2; // rotateZ: +Y -> (cos t1, sin t1)
  const elbowPitch = -elbowBend; // bends forearm downward-forward
  // Keep wrist pointing strictly downward (-Y): total angle from +Y = -PI
  const wristPitch = -Math.PI - (shoulderPitch + elbowPitch);

  return { baseYaw, shoulderPitch, elbowPitch, wristPitch };
}

export function evaluateMiniRobot(timeSec: number): MiniRobotState {
  const lt = wrapOverviewTime(timeSec) % 8.0;
  const rest = MINI_ROBOT_LAYOUT.restLocalTip;
  const pPart = MINI_ROBOT_LAYOUT.pickupPartCenter;
  const fPart = MINI_ROBOT_LAYOUT.fixturePartCenter;
  const pHover: readonly [number, number, number] = [pPart[0], pPart[1] + 0.22, pPart[2]];
  const fHover: readonly [number, number, number] = [fPart[0], fPart[1] + 0.22, fPart[2]];
  const midHigh: readonly [number, number, number] = [0.22, 0.48, 0.02];

  const open = MINI_ROBOT_LAYOUT.gripperOpenSpread;
  const closed = MINI_ROBOT_LAYOUT.gripperClosedSpread;

  let tip: [number, number, number];
  let jawSpread: number;
  let partState: MiniRobotState['partState'];

  if (lt < 1.2) {
    // 0.00–1.20: Approach pickup hover -> descend to part
    if (lt < 0.72) {
      tip = lerpVec3(rest, pHover, smoothstep01(lt / 0.72));
    } else {
      tip = lerpVec3(pHover, pPart, smoothstep01((lt - 0.72) / 0.48));
    }
    partState = 'at-pickup';
    jawSpread = open;
  } else if (lt < 2.0) {
    // 1.20–2.00: Gripper closes firmly around workpiece
    tip = [pPart[0], pPart[1], pPart[2]];
    jawSpread = lerp(open, closed, smoothstep01((lt - 1.2) / 0.55));
    partState = lt >= 1.75 ? 'attached' : 'at-pickup';
  } else if (lt < 3.2) {
    // 2.00–3.20: Lift & transfer smoothly to fixture hover
    const u = (lt - 2.0) / 1.2;
    if (u < 0.35) {
      tip = lerpVec3(pPart, pHover, smoothstep01(u / 0.35));
    } else if (u < 0.65) {
      tip = lerpVec3(pHover, midHigh, smoothstep01((u - 0.35) / 0.3));
    } else {
      tip = lerpVec3(midHigh, fHover, smoothstep01((u - 0.65) / 0.35));
    }
    jawSpread = closed;
    partState = 'attached';
  } else if (lt < 4.0) {
    // 3.20–4.00: Lower & place flush into fixture
    if (lt < 3.65) {
      tip = lerpVec3(fHover, fPart, smoothstep01((lt - 3.2) / 0.45));
      jawSpread = closed;
      partState = 'attached';
    } else {
      tip = [fPart[0], fPart[1], fPart[2]];
      jawSpread = lerp(closed, open, smoothstep01((lt - 3.65) / 0.35));
      partState = 'at-fixture';
    }
  } else if (lt < 5.2) {
    // 4.00–5.20: Brief retract above fixture then re-approach to pick again
    if (lt < 4.58) {
      tip = lerpVec3(fPart, fHover, smoothstep01((lt - 4.0) / 0.58));
    } else {
      tip = lerpVec3(fHover, fPart, smoothstep01((lt - 4.58) / 0.62));
    }
    jawSpread = open;
    partState = 'at-fixture';
  } else if (lt < 6.0) {
    // 5.20–6.00: Re-grip workpiece at fixture
    tip = [fPart[0], fPart[1], fPart[2]];
    jawSpread = lerp(open, closed, smoothstep01((lt - 5.2) / 0.55));
    partState = lt >= 5.75 ? 'attached' : 'at-fixture';
  } else if (lt < 7.2) {
    // 6.00–7.20: Lift & return smoothly to pickup pad
    const u = (lt - 6.0) / 1.2;
    if (u < 0.35) {
      tip = lerpVec3(fPart, fHover, smoothstep01(u / 0.35));
    } else if (u < 0.65) {
      tip = lerpVec3(fHover, midHigh, smoothstep01((u - 0.35) / 0.3));
    } else {
      tip = lerpVec3(midHigh, pHover, smoothstep01((u - 0.65) / 0.35));
    }
    jawSpread = closed;
    partState = 'attached';
  } else {
    // 7.20–8.00: Settle onto pickup pad, release, return smoothly to rest pose
    if (lt < 7.52) {
      tip = lerpVec3(pHover, pPart, smoothstep01((lt - 7.2) / 0.32));
      jawSpread = closed;
      partState = 'attached';
    } else if (lt < 7.72) {
      tip = [pPart[0], pPart[1], pPart[2]];
      jawSpread = lerp(closed, open, smoothstep01((lt - 7.52) / 0.2));
      partState = 'at-pickup';
    } else {
      tip = lerpVec3(pPart, rest, smoothstep01((lt - 7.72) / 0.28));
      jawSpread = open;
      partState = 'at-pickup';
    }
  }

  const ik = solveMiniRobotIK(tip);
  return {
    ...ik,
    jawSpread,
    tipLocal: tip,
    partState,
  };
}

export interface MiniCylinderState {
  readonly pinY: number;
  readonly pinZ: number;
  readonly pistonPinY: number;
  readonly rodAngleX: number;
}

export interface MiniEngineState {
  readonly crankAngle: number;
  readonly gearBAngle: number;
  readonly cylinders: readonly [MiniCylinderState, MiniCylinderState];
}

/** Exact slider-crank + meshing 16T:24T spur gear angle from one shared clock. */
export function evaluateMiniEngine(timeSec: number): MiniEngineState {
  const crankAngle = ((wrapOverviewTime(timeSec) % 2.0) / 2.0) * TWO_PI;
  const r = MINI_ENGINE_LAYOUT.crankRadius;
  const L = MINI_ENGINE_LAYOUT.rodLength;
  const cy = MINI_ENGINE_LAYOUT.crankCenterY;

  const evalCyl = (phase: number): MiniCylinderState => {
    const a = crankAngle + phase;
    const pinY = cy + r * Math.cos(a);
    const pinZ = r * Math.sin(a);
    const pistonPinY = pinY + Math.sqrt(Math.max(0.0001, L * L - pinZ * pinZ));
    // Angle rotating local +Y rod axis toward (0, pistonPinY - pinY, -pinZ)
    const rodAngleX = Math.atan2(-pinZ, pistonPinY - pinY);
    return { pinY, pinZ, pistonPinY, rodAngleX };
  };

  // Exact gear mesh angle (opposite rotation direction, teethA / teethB = 16 / 24 = 2 / 3)
  const gearRatio = MINI_ENGINE_LAYOUT.teethA / MINI_ENGINE_LAYOUT.teethB;
  // Unwrap total crank angle mod 6s (= 3 crank revs = exact 2 gear B revs) so zero jump!
  const crank3 = ((wrapOverviewTime(timeSec) % 6.0) / 2.0) * TWO_PI;
  const gearBAngle = -crank3 * gearRatio + Math.PI / MINI_ENGINE_LAYOUT.teethB;

  return {
    crankAngle,
    gearBAngle,
    cylinders: [
      evalCyl(MINI_ENGINE_LAYOUT.phaseOffsets[0]),
      evalCyl(MINI_ENGINE_LAYOUT.phaseOffsets[1]),
    ],
  };
}

export function evaluateTurbineAngle(timeSec: number): number {
  return ((wrapOverviewTime(timeSec) % 4.0) / 4.0) * TWO_PI;
}

export function evaluateDnaAngle(timeSec: number): number {
  return ((wrapOverviewTime(timeSec) % 12.0) / 12.0) * TWO_PI;
}

export function evaluateDnaScanProgress(timeSec: number): number {
  return (wrapOverviewTime(timeSec) % 4.0) / 4.0;
}

/** 6s concealed-portal crossing: car drives smoothly X: -1.16 -> +1.16. */
export function evaluateBridgeVehicle(timeSec: number): {
  x: number;
  visible: boolean;
} {
  const u = (wrapOverviewTime(timeSec) % 6.0) / 6.0;
  // Keep 0.14s concealed inside side tunnels on each end for zero visible pop
  const active = u >= 0.04 && u <= 0.96;
  const norm = Math.max(0, Math.min(1, (u - 0.04) / 0.92));
  const eased = cruiseVelocityCurve01(norm, 0.15);
  return {
    x: -1.14 + eased * 2.28,
    visible: active,
  };
}

/** 3s restrained expanding RF signal arc wave. */
export function evaluateSignalArc(timeSec: number, waveIdx: number): {
  scale: number;
  opacity: number;
} {
  const raw = ((wrapOverviewTime(timeSec) + waveIdx * 1.0) % 3.0) / 3.0;
  return {
    scale: 0.35 + raw * 1.25,
    opacity: raw < 0.08 ? raw / 0.08 : (1 - raw) * 0.75,
  };
}

/** 6s restrained solar sunlight sheen sweep. */
export function evaluateSolarSweep(timeSec: number): {
  progress: number;
  opacity: number;
} {
  const u = (wrapOverviewTime(timeSec) % 6.0) / 6.0;
  const active = u < 0.42;
  const p = active ? u / 0.42 : 0;
  const opacity = active ? Math.sin(p * Math.PI) * 0.34 : 0;
  return { progress: p, opacity };
}

/** Smooth 0..1 periodic pulse phase for CPU traces and copper pathways. */
export function evaluatePulsePhase(timeSec: number, cycleSec: number, offset = 0): number {
  const p = (wrapOverviewTime(timeSec) / cycleSec + offset) % 1.0;
  return p < 0 ? p + 1.0 : p;
}
