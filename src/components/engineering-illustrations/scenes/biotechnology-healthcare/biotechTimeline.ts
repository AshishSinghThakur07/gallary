import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import {
  BIOTECH_CAMERA_RIG,
  BIOTECH_DURATION_SEC,
  BIOTECH_LAYOUT,
} from './biotechConfig';

export interface BiotechFrameState {
  readonly timeSec: number;
  // Laboratory microscope states
  readonly labOpacity: number;
  readonly slideZ: number;
  readonly stageLiftY: number;
  readonly turretYaw: number;
  readonly condenserGlow: number;
  // Cellular scale states
  readonly cellOpacity: number;
  readonly cellRotY: number;
  readonly cellBreath: number;
  // Molecular DNA scale states
  readonly dnaOpacity: number;
  readonly dnaRotY: number;
  readonly scanRingY: number;
  readonly scanRingOpacity: number;
  // Subtle optical iris transition ring (zero black cuts!)
  readonly irisOpacity: number;
  readonly irisScale: number;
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
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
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
 * Pure deterministic evaluator for the exact 7.000-second IA-06 timeline:
 *   0.00–0.80s  Scene 01 — Laboratory Instrument Reveal
 *   0.80–1.70s  Scene 02 — Sample Positioning and Focus
 *   1.70–2.70s  Scene 03 — Microscopic World Transition
 *   2.70–3.75s  Scene 04 — Cellular Structure Exploration
 *   3.75–5.05s  Scene 05 — Chromosome to DNA Visualization
 *   5.05–6.35s  Scene 06 — Molecular Analysis & Healthcare Research
 *   6.35–7.00s  Scene 07 — Seamless Loop Restoration
 */
export function evaluateBiotechTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = BIOTECH_CAMERA_RIG,
): BiotechFrameState {
  const t = Math.max(0, Math.min(BIOTECH_DURATION_SEC, rawTimeSec));
  const { microscope, dna } = BIOTECH_LAYOUT;

  // --- Scale Opacities (3 coordinated observational scales, zero black frame) ---
  const labOpacity =
    t < 1.9
      ? 1
      : t < 2.45
        ? 1 - easeInOutSine(seg01(t, 1.9, 2.45))
        : t < 6.56
          ? 0
          : easeInOutSine(seg01(t, 6.56, 6.92));

  const cellOpacity =
    t < 2.1
      ? 0
      : t < 2.68
        ? easeInOutSine(seg01(t, 2.1, 2.68))
        : t < 3.92
          ? 1
          : t < 4.46
            ? 1 - easeInOutSine(seg01(t, 3.92, 4.46))
            : 0;

  const dnaOpacity =
    t < 4.12
      ? 0
      : t < 4.78
        ? easeInOutSine(seg01(t, 4.12, 4.78))
        : t < 6.35
          ? 1
          : t < 6.66
            ? 1 - easeInOutSine(seg01(t, 6.35, 6.66))
            : 0;

  // --- Optical Instrument Mechanical Action (exact t=0.00 === t=7.00) ---
  const slideZ =
    t < 0.8
      ? microscope.slideRestZ
      : t < 1.48
        ? lerp(microscope.slideRestZ, microscope.slideExamZ, easeInOutCubic(seg01(t, 0.8, 1.48)))
        : t < 6.48
          ? microscope.slideExamZ
          : microscope.slideRestZ;

  const stageLiftY =
    t < 1.0
      ? 0
      : t < 1.65
        ? lerp(0, 0.036, easeInOutCubic(seg01(t, 1.0, 1.65)))
        : t < 6.48
          ? 0.036
          : 0;

  const turretYaw =
    t < 0.9
      ? 0
      : t < 1.62
        ? easeInOutCubic(seg01(t, 0.9, 1.62)) * ((Math.PI * 2) / 3)
        : t < 6.48
          ? (Math.PI * 2) / 3
          : 0;

  const condenserGlow =
    t < 2.5
      ? lerp(0.32, 1.25, easeOutCubic(seg01(t, 0.65, 1.6)))
      : t >= 6.56
        ? 0.32
        : 0.32;

  // --- Cellular Gentle Motion ---
  const cellRotY = easeInOutSine(seg01(t, 2.1, 4.46)) * 0.52;
  const cellBreath = 1 + Math.sin(seg01(t, 2.1, 4.46) * Math.PI * 2) * 0.015;

  // --- Molecular DNA Rotation & Analysis Scan Band ---
  const dnaRotY = easeInOutSine(seg01(t, 4.12, 6.66)) * Math.PI * 1.45;
  const scanU = seg01(t, 5.05, 6.28);
  const scanRingY =
    BIOTECH_LAYOUT.focalCenterY +
    lerp(-dna.height * 0.38, dna.height * 0.38, easeInOutSine(scanU));
  const scanRingOpacity =
    t >= 5.0 && t < 6.38
      ? Math.sin(seg01(t, 5.0, 6.38) * Math.PI) * 0.85
      : 0;

  // --- Subtle Circular Optical Iris Ring during Scale Transitions ---
  const irisIn = Math.sin(seg01(t, 1.85, 2.65) * Math.PI);
  const irisBack = Math.sin(seg01(t, 6.32, 6.9) * Math.PI);
  const irisOpacity = Math.max(irisIn, irisBack) * 0.45;
  const irisScale = irisIn > irisBack ? 0.4 + seg01(t, 1.85, 2.65) * 1.1 : 1.1 - seg01(t, 6.32, 6.9) * 0.7;

  // --- Camera Choreography (strictly exact base pose at t=0.000 and t=7.000) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const invRestore = 1 - easeInOutSine(seg01(t, 6.35, 7.0));

  const focusBias =
    easeInOutSine(seg01(t, 0.8, 1.75)) * (1 - easeInOutSine(seg01(t, 2.15, 2.85)));
  const cellBias =
    easeInOutSine(seg01(t, 2.2, 3.35)) * (1 - easeInOutSine(seg01(t, 3.95, 4.6)));
  const dnaBias =
    easeInOutSine(seg01(t, 4.2, 5.25)) * (1 - easeInOutSine(seg01(t, 6.0, 6.35)));
  const scale = isDesktopAspect ? 1 : 1.05;

  const posX =
    base.position[0] +
    (focusBias * -0.5 + cellBias * -0.45 + dnaBias * -0.25) * invRestore * scale;
  const posY =
    base.position[1] +
    (focusBias * -0.48 + cellBias * -0.6 + dnaBias * -0.52) * invRestore;
  const posZ =
    base.position[2] +
    (focusBias * -0.95 + cellBias * 0.14 + dnaBias * 0.25) * invRestore * scale;

  const tgtX = base.target[0];
  const tgtY =
    base.target[1] +
    (focusBias * -0.28 + cellBias * 0.0 + dnaBias * 0.02) * invRestore;
  const tgtZ = base.target[2];
  const fov = base.fov + (focusBias * -1.4 + dnaBias * 1.2) * invRestore;

  return {
    timeSec: t,
    labOpacity,
    slideZ,
    stageLiftY,
    turretYaw,
    condenserGlow,
    cellOpacity,
    cellRotY,
    cellBreath,
    dnaOpacity,
    dnaRotY,
    scanRingY,
    scanRingOpacity,
    irisOpacity,
    irisScale,
    camera: {
      position: [posX, posY, posZ],
      target: [tgtX, tgtY, tgtZ],
      fov,
    },
  };
}
