import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import { smootherstep01 } from '../../motion/motionProfiles';
import {
  MECHANICAL_CAMERA_RIG,
  MECHANICAL_DURATION_SEC,
  MECHANICAL_LAYOUT,
} from './mechanicalConfig';

export interface CylinderKinematics {
  readonly theta: number;
  readonly pinY: number;
  readonly pinZ: number;
  readonly pistonPinY: number;
  readonly rodAngleX: number;
}

export interface MechanicalFrameState {
  readonly timeSec: number;
  readonly crankAngle: number;
  readonly camAngle: number; // exact 1:2 overhead camshaft speed
  readonly gearAAngle: number;
  readonly gearBAngle: number; // exact opposite -18/24 = -0.75 ratio + tooth valley phase
  readonly cylinders: readonly CylinderKinematics[];
  readonly crankOffsetY: number;
  readonly rodOffsetY: number;
  readonly pistonOffsetY: number;
  readonly headOffsetY: number;
  readonly gearOffsetX: number;
  readonly statusActive: number;
  readonly camera: IllustrationCameraPose;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function seg01(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function easeInOutCubic(x: number): number {
  return smootherstep01(x);
}

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Exact slider-crank kinematic solver for a single vertical cylinder around X axis.
 *   y_pin = crankY + r * cos(theta),  z_pin = r * sin(theta)
 *   y_piston = crankY + r * cos(theta) + sqrt(L^2 - r^2 * sin^2(theta))
 *   rodAngleX = atan2(-z_pin, y_piston - y_pin)
 */
export function solveSliderCrank(
  theta: number,
  crankCenterY = MECHANICAL_LAYOUT.crankCenterY,
  r = MECHANICAL_LAYOUT.crankRadius,
  L = MECHANICAL_LAYOUT.rodLength,
): CylinderKinematics {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const pinY = crankCenterY + r * cosT;
  const pinZ = r * sinT;
  const pistonPinY = crankCenterY + r * cosT + Math.sqrt(L * L - r * r * sinT * sinT);
  const rodAngleX = Math.atan2(-pinZ, pistonPinY - pinY);
  return { theta, pinY, pinZ, pistonPinY, rodAngleX };
}

/**
 * Smooth C1 monotonic crank profile running from 0.000 rad at t = 2.10s to
 * EXACTLY 8π radians (4 full crankshaft revolutions = 2 cam revs = 3 driven
 * gear B revs) at t = 6.35s so EVERY gear tooth, cam lobe, and crank throw
 * returns identically to 0.000 mod 2π before loop restoration begins.
 */
function evaluateCrankAngle(t: number): number {
  const tStart = 2.1;
  const tEnd = 6.35;
  if (t <= tStart) return 0;
  const totalAngle = Math.PI * 8; // 4 full revs — LCM periodicity for 18T:24T & 2:1 cam!
  if (t >= tEnd) return totalAngle;

  const u = (t - tStart) / (tEnd - tStart);
  // Smooth ease-in-out acceleration profile (exact 0..1 with zero velocity at both ends)
  const s = 0.5 - 0.5 * Math.cos(Math.PI * u);
  return totalAngle * s;
}

/**
 * Pure deterministic evaluator for the exact 7.000-second IA-03 timeline:
 *   0.00–0.85s  Scene 01 — Exploded Engine Reveal
 *   0.85–2.10s  Scene 02 — Precision Mechanical Assembly
 *   2.10–3.00s  Scene 03 — Mechanical System Activation
 *   3.00–4.50s  Scene 04 — Piston and Crankshaft Operation
 *   4.50–5.55s  Scene 05 — Gear Transmission
 *   5.55–6.35s  Scene 06 — Completed Mechanical System
 *   6.35–7.00s  Scene 07 — Seamless Loop Restoration
 */
export function evaluateMechanicalTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = MECHANICAL_CAMERA_RIG,
): MechanicalFrameState {
  const t = Math.max(0, Math.min(MECHANICAL_DURATION_SEC, rawTimeSec));
  const { exploded, phaseOffsets, gears } = MECHANICAL_LAYOUT;

  // --- Sequenced CAD Exploded <-> Assembled Translations ---
  let crankOffsetY: number;
  let rodOffsetY: number;
  let pistonOffsetY: number;
  let headOffsetY: number;
  let gearOffsetX: number;

  if (t < 0.85) {
    const breathe = Math.sin((t / 0.85) * Math.PI) * 0.012;
    crankOffsetY = exploded.crankY - breathe * 0.5;
    rodOffsetY = exploded.rodY + breathe * 0.6;
    pistonOffsetY = exploded.pistonY + breathe;
    headOffsetY = exploded.headY + breathe * 1.2;
    gearOffsetX = exploded.gearX + breathe * 0.8;
  } else if (t < 2.1) {
    // 1. Crankshaft aligns (0.85–1.30) -> 2. Rods drop (1.08–1.52) -> 3. Pistons enter (1.30–1.74)
    // -> 4. Head settles (1.56–1.96) -> 5. Gears engage snout (1.66–2.10)
    crankOffsetY = lerp(exploded.crankY, 0, easeInOutCubic(seg01(t, 0.85, 1.3)));
    rodOffsetY = lerp(exploded.rodY, 0, easeInOutCubic(seg01(t, 1.08, 1.52)));
    pistonOffsetY = lerp(exploded.pistonY, 0, easeInOutCubic(seg01(t, 1.3, 1.74)));
    headOffsetY = lerp(exploded.headY, 0, easeInOutCubic(seg01(t, 1.56, 1.96)));
    gearOffsetX = lerp(exploded.gearX, 0, easeInOutCubic(seg01(t, 1.66, 2.1)));
  } else if (t < 6.35) {
    crankOffsetY = 0;
    rodOffsetY = 0;
    pistonOffsetY = 0;
    headOffsetY = 0;
    gearOffsetX = 0;
  } else {
    // Scene 07 (6.35–7.00): smooth reverse separation back to exact t=0.000
    const u = easeInOutCubic(seg01(t, 6.35, 7.0));
    crankOffsetY = lerp(0, exploded.crankY, u);
    rodOffsetY = lerp(0, exploded.rodY, u);
    pistonOffsetY = lerp(0, exploded.pistonY, u);
    headOffsetY = lerp(0, exploded.headY, u);
    gearOffsetX = lerp(0, exploded.gearX, u);
  }

  // --- Kinematics (exact periodicity: 8π crank == 4π cam == -6π gear B!) ---
  const crankAngle = evaluateCrankAngle(t);
  const camAngle = crankAngle * 0.5;
  const gearAAngle = crankAngle;
  // Exact involute tooth-valley mesh offset between Gear A (18T) and Gear B (24T)
  // around +X axis along line angle `meshAngleRad` from +Y toward +Z.
  const ratio = gears.teethA / gears.teethB; // 0.75
  const gearBPhase =
    Math.PI / gears.teethB + gears.meshAngleRad * (1 + ratio);
  const gearBAngle = gearBPhase - crankAngle * ratio;

  const cylinders: CylinderKinematics[] = phaseOffsets.map((phi) =>
    solveSliderCrank(crankAngle + phi),
  );

  // Status indicator active during operation (0 at t=0.00 and t=7.00)
  const statusActive =
    easeOutCubic(seg01(t, 2.12, 2.45)) * (1 - easeInOutCubic(seg01(t, 6.35, 6.65)));

  // --- Camera Choreography (strictly exact base pose at t=0.000 and t=7.000) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const invRestore = 1 - easeInOutSine(seg01(t, 6.35, 7.0));

  const asmBias =
    easeInOutSine(seg01(t, 0.85, 2.0)) * (1 - easeInOutSine(seg01(t, 2.6, 3.3)));
  const opBias =
    easeInOutSine(seg01(t, 2.4, 3.4)) * (1 - easeInOutSine(seg01(t, 4.35, 5.1)));
  const gearBias =
    easeInOutSine(seg01(t, 4.45, 5.05)) * (1 - easeInOutSine(seg01(t, 5.5, 6.2)));
  const scale = isDesktopAspect ? 1 : 1.05;

  const posX =
    base.position[0] +
    (opBias * -0.55 + gearBias * 0.48 + asmBias * -0.18) * invRestore * scale;
  const posY =
    base.position[1] +
    (opBias * -0.26 + gearBias * -0.3 + asmBias * -0.14) * invRestore;
  const posZ =
    base.position[2] +
    (opBias * -0.45 + gearBias * -0.78 + asmBias * -0.3) * invRestore * scale;

  const tgtX = base.target[0] + (gearBias * 0.56 + opBias * -0.08) * invRestore;
  const tgtY = base.target[1] + (opBias * -0.06 + gearBias * -0.22) * invRestore;
  const tgtZ = base.target[2] + gearBias * 0.14 * invRestore;
  const fov = base.fov + (opBias * -1.2 + gearBias * -2.2) * invRestore;

  return {
    timeSec: t,
    crankAngle,
    camAngle,
    gearAAngle,
    gearBAngle,
    cylinders,
    crankOffsetY,
    rodOffsetY,
    pistonOffsetY,
    headOffsetY,
    gearOffsetX,
    statusActive,
    camera: {
      position: [posX, posY, posZ],
      target: [tgtX, tgtY, tgtZ],
      fov,
    },
  };
}
