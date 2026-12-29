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
  readonly vehicle2X: number;
  readonly vehicle2Opacity: number;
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
  // Bridge stays 100% constructed after 5.1s and loops two passing cars continuously every 2.0s!
  const isLive = rawTimeSec >= 6.35;
  const loopU = isLive ? ((((rawTimeSec - 6.35) % 2.0) + 2.0) % 2.0) / 2.0 : 0;
  const t = Math.max(0, Math.min(CIVIL_DURATION_SEC, rawTimeSec));
  const ex = CIVIL_LAYOUT.exploded;

  const superstructureOpacity = 1;
  let pileOffsetY: number;
  let capOffsetY: number;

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

  const abutmentProgress = heavyEase01(seg01(t, 1.32, 1.75));
  const pylonLowerProgress = heavyEase01(seg01(t, 1.75, 2.2));
  const pylonUpperProgress = heavyEase01(seg01(t, 2.08, 2.58));
  const crossbeamProgress = heavyEase01(seg01(t, 2.38, 2.75));

  const deckStarterProg = heavyEase01(seg01(t, 2.75, 3.16));
  const deckApproachProg = heavyEase01(seg01(t, 2.95, 3.42));
  const deckCantileverProg = heavyEase01(seg01(t, 3.22, 3.7));
  const deckClosureProg = heavyEase01(seg01(t, 3.58, 4.0));

  const cableTierProg: [number, number, number, number] = [
    heavyEase01(seg01(t, 4.0, 4.44)),
    heavyEase01(seg01(t, 4.2, 4.66)),
    heavyEase01(seg01(t, 4.42, 4.88)),
    heavyEase01(seg01(t, 4.62, 5.1)),
  ];

  // --- Two Cars Crossing & Looping Continuously Every 2.0s ---
  let vehicleX: number;
  let vehicleOpacity: number;
  let vehicle2X: number;
  let vehicle2Opacity: number;

  if (isLive) {
    // Car 1 glides left -> right; Car 2 glides opposite lane right -> left staggered 0.5 cycle
    vehicleX = lerp(-2.05, 2.05, loopU);
    vehicleOpacity =
      Math.min(1, loopU / 0.08) * Math.min(1, (1 - loopU) / 0.08);
    const u2 = (loopU + 0.5) % 1;
    vehicle2X = lerp(2.05, -2.05, u2);
    vehicle2Opacity =
      Math.min(1, u2 / 0.08) * Math.min(1, (1 - u2) / 0.08);
  } else {
    const vehU = seg01(t, 5.12, 6.35);
    vehicleX = lerp(-1.92, 1.92, vehU);
    vehicleOpacity = t >= 5.1 ? easeOutCubic(seg01(t, 5.1, 5.28)) : 0;
    const veh2U = seg01(t, 5.7, 6.35);
    vehicle2X = lerp(1.92, 0.0, veh2U);
    vehicle2Opacity = t >= 5.65 ? easeOutCubic(seg01(t, 5.65, 5.85)) : 0;
  }

  // Subtle traveling load-path wave Deck -> Cables -> Pylon -> Foundation
  const loadDeck = isLive
    ? 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(loopU * Math.PI * 2)), 2)
    : easeOutCubic(seg01(t, 5.25, 5.55));
  const loadCable = isLive
    ? 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(loopU * Math.PI * 2 - 1.0)), 2)
    : easeOutCubic(seg01(t, 5.45, 5.75));
  const loadPylon = isLive
    ? 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(loopU * Math.PI * 2 - 2.0)), 2)
    : easeOutCubic(seg01(t, 5.62, 5.92));
  const loadFoundation = isLive
    ? 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(loopU * Math.PI * 2 - 3.0)), 2)
    : easeOutCubic(seg01(t, 5.8, 6.1));

  // --- Camera Choreography (steady hero view with slight breeze sway in live loop) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const foundBias = isLive ? 0 : easeInOutSine(seg01(t, 0.4, 1.5)) * (1 - easeInOutSine(seg01(t, 1.85, 2.75)));
  const pylonBias = isLive ? 0 : easeInOutSine(seg01(t, 1.75, 2.75)) * (1 - easeInOutSine(seg01(t, 3.6, 4.4)));
  const cableBias = isLive ? 0 : easeInOutSine(seg01(t, 3.9, 4.9)) * (1 - easeInOutSine(seg01(t, 5.4, 6.2)));
  const scale = isDesktopAspect ? 1 : 1.04;
  const liveSway = isLive ? Math.sin(loopU * Math.PI * 2) * 0.08 : 0;

  const posX = base.position[0] + (isLive ? liveSway : (foundBias * -0.45 + pylonBias * 0.28 + cableBias * 0.12) * scale);
  const posY = base.position[1] + (foundBias * -0.4 + pylonBias * 0.16 + cableBias * -0.1);
  const posZ = base.position[2] + (foundBias * -0.58 + pylonBias * -0.25 + cableBias * 0.18) * scale;

  const tgtX = base.target[0] + foundBias * -0.12;
  const tgtY = base.target[1] + (foundBias * -0.26 + pylonBias * 0.12);
  const tgtZ = base.target[2];
  const fov = base.fov + (foundBias * -1.4 + cableBias * 0.8);

  return {
    timeSec: isLive ? 6.35 + loopU * 2.0 : t,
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
    vehicle2X,
    vehicle2Opacity,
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
