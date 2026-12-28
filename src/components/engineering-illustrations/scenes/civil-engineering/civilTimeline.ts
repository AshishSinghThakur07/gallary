import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import { heavyEase01 } from '../../motion/motionProfiles';
import {
  CIVIL_CAMERA_RIG,
  CIVIL_DURATION_SEC,
  CIVIL_LAYOUT,
} from './civilConfig';

export interface CivilFrameState {
  readonly timeSec: number;
  // Foundation vertical assembly offsets (0 = seated)
  readonly pileOffsetY: number;
  readonly capOffsetY: number;
  readonly abutmentProgress: number;
  // Modular pylon assembly offsets + visibility
  readonly pylonLowerProgress: number;
  readonly pylonUpperProgress: number;
  readonly crossbeamProgress: number;
  // Modular deck segment construction progress (0..1)
  readonly deckStarterProg: number;
  readonly deckApproachProg: number;
  readonly deckCantileverProg: number;
  readonly deckClosureProg: number;
  // Cable-stayed installation progress per tier (0..3)
  readonly cableTierProg: readonly [number, number, number, number];
  // Completed superstructure fade opacity during clean cutaway loop reset
  readonly superstructureOpacity: number;
  // Vehicle & conceptual sequential load-path highlights
  readonly vehicleX: number;
  readonly vehicleOpacity: number;
  readonly loadDeck: number;
  readonly loadCable: number;
  readonly loadPylon: number;
  readonly loadFoundation: number;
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
 * Pure deterministic evaluator for the exact 7.000-second IA-05 timeline:
 *   0.00–0.80s  Scene 01 — Foundation Reveal
 *   0.80–1.75s  Scene 02 — Foundation Construction
 *   1.75–2.75s  Scene 03 — Structural Pylon Assembly
 *   2.75–4.00s  Scene 04 — Bridge Deck Construction
 *   4.00–5.10s  Scene 05 — Cable-Stayed Structural Connections
 *   5.10–6.35s  Scene 06 — Infrastructure Activation & Load Distribution
 *   6.35–7.00s  Scene 07 — Seamless Loop Restoration (clean cutaway reset, zero collapse)
 */
export function evaluateCivilTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = CIVIL_CAMERA_RIG,
): CivilFrameState {
  const t = Math.max(0, Math.min(CIVIL_DURATION_SEC, rawTimeSec));
  const ex = CIVIL_LAYOUT.exploded;

  // --- Non-destructive Cutaway Loop Reset Envelope ---
  // Superstructure gently fades down 6.35..6.62s, resets invisibly at 6.62s while
  // foundations re-open into their exact t=0.000 state, then foundations sit crisp by 6.92s
  let superstructureOpacity = 1;
  let pileOffsetY: number;
  let capOffsetY: number;
  let abutmentProgress: number;
  let pylonLowerProgress: number;
  let pylonUpperProgress: number;
  let crossbeamProgress: number;
  let deckStarterProg: number;
  let deckApproachProg: number;
  let deckCantileverProg: number;
  let deckClosureProg: number;
  let cableTierProg: [number, number, number, number];

  if (t < 6.62) {
    if (t < 0.8) {
      const breathe = Math.sin((t / 0.8) * Math.PI) * 0.012;
      pileOffsetY = ex.pileLiftY + breathe * 0.8;
      capOffsetY = ex.capLiftY + breathe;
    } else if (t < 1.75) {
      pileOffsetY = lerp(ex.pileLiftY, 0, easeInOutCubic(seg01(t, 0.8, 1.38)));
      capOffsetY = lerp(ex.capLiftY, 0, easeInOutCubic(seg01(t, 1.2, 1.72)));
    } else {
      pileOffsetY = 0;
      capOffsetY = 0;
    }

    abutmentProgress = heavyEase01(seg01(t, 1.32, 1.75));
    pylonLowerProgress = heavyEase01(seg01(t, 1.75, 2.2));
    pylonUpperProgress = heavyEase01(seg01(t, 2.08, 2.58));
    crossbeamProgress = heavyEase01(seg01(t, 2.38, 2.75));

    deckStarterProg = heavyEase01(seg01(t, 2.75, 3.16));
    deckApproachProg = heavyEase01(seg01(t, 2.95, 3.42));
    deckCantileverProg = heavyEase01(seg01(t, 3.22, 3.7));
    deckClosureProg = heavyEase01(seg01(t, 3.58, 4.0));

    cableTierProg = [
      heavyEase01(seg01(t, 4.0, 4.44)),
      heavyEase01(seg01(t, 4.2, 4.66)),
      heavyEase01(seg01(t, 4.42, 4.88)),
      heavyEase01(seg01(t, 4.62, 5.1)),
    ];

    if (t >= 6.35) {
      superstructureOpacity = 1 - easeInOutSine(seg01(t, 6.35, 6.62));
    }
  } else {
    // Cleanly reset behind zero opacity at t = 6.62s and rise foundation caps/piles smoothly to exact t=0.000
    superstructureOpacity = 0;
    const ret = easeInOutCubic(seg01(t, 6.62, 7.0));
    pileOffsetY = lerp(0, ex.pileLiftY, ret);
    capOffsetY = lerp(0, ex.capLiftY, ret);
    abutmentProgress = 0;
    pylonLowerProgress = 0;
    pylonUpperProgress = 0;
    crossbeamProgress = 0;
    deckStarterProg = 0;
    deckApproachProg = 0;
    deckCantileverProg = 0;
    deckClosureProg = 0;
    cableTierProg = [0, 0, 0, 0];
  }

  // --- Miniature Vehicle & Conceptual Load Path (Scene 06: 5.10–6.35s) ---
  const vehU = seg01(t, 5.12, 6.3);
  const vehicleX = lerp(-1.92, 1.92, easeInOutSine(vehU));
  const vehicleOpacity =
    t >= 5.1 && t < 6.55
      ? easeOutCubic(seg01(t, 5.1, 5.28)) *
        (1 - easeInOutSine(seg01(t, 6.18, 6.45)))
      : 0;

  const loadEnv = 1 - easeInOutSine(seg01(t, 6.22, 6.48));
  const loadDeck = easeOutCubic(seg01(t, 5.25, 5.55)) * loadEnv;
  const loadCable = easeOutCubic(seg01(t, 5.45, 5.75)) * loadEnv;
  const loadPylon = easeOutCubic(seg01(t, 5.62, 5.92)) * loadEnv;
  const loadFoundation = easeOutCubic(seg01(t, 5.8, 6.1)) * loadEnv;

  // --- Camera Choreography (strictly exact base pose at t=0.000 and t=7.000) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const invRestore = 1 - easeInOutSine(seg01(t, 6.35, 7.0));

  const foundBias =
    easeInOutSine(seg01(t, 0.4, 1.5)) * (1 - easeInOutSine(seg01(t, 1.85, 2.75)));
  const pylonBias =
    easeInOutSine(seg01(t, 1.75, 2.75)) * (1 - easeInOutSine(seg01(t, 3.6, 4.4)));
  const cableBias =
    easeInOutSine(seg01(t, 3.9, 4.9)) * (1 - easeInOutSine(seg01(t, 5.4, 6.2)));
  const scale = isDesktopAspect ? 1 : 1.04;

  const posX = base.position[0] + (foundBias * -0.45 + pylonBias * 0.28 + cableBias * 0.12) * invRestore * scale;
  const posY = base.position[1] + (foundBias * -0.4 + pylonBias * 0.16 + cableBias * -0.1) * invRestore;
  const posZ = base.position[2] + (foundBias * -0.58 + pylonBias * -0.25 + cableBias * 0.18) * invRestore * scale;

  const tgtX = base.target[0] + foundBias * -0.12 * invRestore;
  const tgtY = base.target[1] + (foundBias * -0.26 + pylonBias * 0.12) * invRestore;
  const tgtZ = base.target[2];
  const fov = base.fov + (foundBias * -1.4 + cableBias * 0.8) * invRestore;

  return {
    timeSec: t,
    pileOffsetY,
    capOffsetY,
    abutmentProgress,
    pylonLowerProgress,
    pylonUpperProgress,
    crossbeamProgress,
    deckStarterProg,
    deckApproachProg,
    deckCantileverProg,
    deckClosureProg,
    cableTierProg,
    superstructureOpacity,
    vehicleX,
    vehicleOpacity,
    loadDeck,
    loadCable,
    loadPylon,
    loadFoundation,
    camera: {
      position: [posX, posY, posZ],
      target: [tgtX, tgtY, tgtZ],
      fov,
    },
  };
}
