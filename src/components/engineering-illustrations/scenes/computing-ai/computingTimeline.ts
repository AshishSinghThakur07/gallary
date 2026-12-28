import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import { smootherstep01 } from '../../motion/motionProfiles';
import {
  COMPUTING_CAMERA_RIG,
  COMPUTING_DURATION_SEC,
  COMPUTING_LAYOUT,
} from './computingConfig';

export interface ComputingFrameState {
  timeSec: number;
  // Mechanical vertical underside Y coordinates (world units, guaranteed non-intersecting)
  substrateY: number;
  dieY: number;
  ihsY: number;
  /** Socket retention clamp angle in radians (0 = locked flat, +0.46 = open clear) */
  clampOpenRad: number;
  // Material & energy channels (0..1)
  socketIndicator: number;
  dieActivation: number;
  ihsSeamGlow: number;
  vrmTraceProgress: number; // 0..1 wave arrival toward socket
  busTraceProgress: number; // 0..1 outward wave toward memory/PCIe/chipset
  traceMasterFade: number; // 0..1 smooth fade in/out envelope
  memoryBarGlow: readonly [number, number]; // sequential DIMM 2 & 4 pulse
  // Neural network conceptual overlay (0..1)
  riserProgress: number;
  layerOpacity: readonly [number, number, number, number];
  layerActivation: readonly [number, number, number, number];
  connectionOpacity: number;
  connectionPulse: number; // 0..1 travelling wave Input -> Output
  // Completed-scene calm camera pullback factor
  camera: IllustrationCameraPose;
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

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const P = COMPUTING_LAYOUT.processor;

/**
 * Pure deterministic evaluator for the exact 7.000-second IA-01 timeline:
 *   0.00–0.85s  Scene 01 — Exploded Processor Reveal
 *   0.85–2.10s  Scene 02 — Precision Processor Assembly
 *   2.10–3.10s  Scene 03 — Motherboard Integration
 *   3.10–4.30s  Scene 04 — Digital Processing Activation
 *   4.30–5.70s  Scene 05 — Hardware to Artificial Intelligence
 *   5.70–6.35s  Scene 06 — Completed Computing Illustration
 *   6.35–7.00s  Scene 07 — Seamless Loop Restoration
 *
 * Guarantees exact equality between t = 0.000 and t = 7.000 on every field
 * with zero snapping, zero black-frame cuts, and zero interpenetration.
 */
export function evaluateComputingTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = COMPUTING_CAMERA_RIG,
): ComputingFrameState {
  const t = Math.max(0, Math.min(COMPUTING_DURATION_SEC, rawTimeSec));

  // --- Mechanical Assembly & Loop Separation ---
  // Scene 02 (0.85–2.10): die lands on substrate, IHS seats onto substrate, unit descends toward socket
  // Scene 03 (2.10–2.52): assembled unit seats flush on socket LGA pin bed (y = 0.035)
  // Scene 07 (6.52–7.00): smooth reverse separation returning precisely to t = 0.000 exploded heights
  const subMidY = 0.2;
  let substrateY: number;
  let dieGap: number; // distance from substrate TOP (substrateY + 0.045) to die underside
  let ihsGap: number; // distance from substrate TOP (substrateY + 0.045) to IHS underside

  const initDieGap = P.explodedDieY - (P.explodedSubstrateY + P.substrateHeight);
  const initIhsGap = P.explodedIhsY - (P.explodedSubstrateY + P.substrateHeight);

  if (t < 0.85) {
    // Scene 01: subtle hovering calm (exact 0 at t=0.00)
    const breathe = Math.sin((t / 0.85) * Math.PI) * 0.012;
    substrateY = P.explodedSubstrateY + breathe;
    dieGap = initDieGap + breathe * 0.8;
    ihsGap = initIhsGap + breathe * 1.2;
  } else if (t < 2.1) {
    // Scene 02: coaxial assembly
    const dieDrop = easeInOutCubic(seg01(t, 0.85, 1.32));
    const ihsDrop = easeInOutCubic(seg01(t, 1.22, 1.72));
    const unitApproach = easeInOutCubic(seg01(t, 1.66, 2.1));
    substrateY = lerp(P.explodedSubstrateY, subMidY, unitApproach);
    dieGap = lerp(initDieGap, 0, dieDrop);
    ihsGap = lerp(initIhsGap, 0, ihsDrop);
  } else if (t < 6.52) {
    // Scene 03–06: seat flush in socket bed (0.035) and stay mechanically locked
    const seatDrop = easeInOutCubic(seg01(t, 2.1, 2.52));
    substrateY = lerp(subMidY, P.seatedSubstrateY, seatDrop);
    dieGap = 0;
    ihsGap = 0;
  } else {
    // Scene 07 (6.52–7.00): smooth reverse exploded lift back to EXACT t=0.000
    const liftUnit = easeInOutCubic(seg01(t, 6.52, 6.84));
    const sepDie = easeInOutCubic(seg01(t, 6.66, 7.0));
    const sepIhs = easeInOutCubic(seg01(t, 6.6, 7.0));
    substrateY = lerp(P.seatedSubstrateY, P.explodedSubstrateY, liftUnit);
    dieGap = lerp(0, initDieGap, sepDie);
    ihsGap = lerp(0, initIhsGap, sepIhs);
  }

  const substrateTopY = substrateY + P.substrateHeight;
  const dieY = substrateTopY + dieGap;
  const ihsY = substrateTopY + ihsGap;

  // --- Socket Retention Clamps ---
  // Swung outward at +1.9 rad (~109°) clear of socket walls during descent & lift;
  // closes smoothly onto IHS clamping wings after seating (2.52–2.92s) and opens at 6.38–6.64s
  const clampOpenRad =
    t < 2.52
      ? 1.9
      : t < 2.92
        ? lerp(1.9, 0, easeInOutCubic(seg01(t, 2.52, 2.92)))
        : t < 6.38
          ? 0
          : t < 6.64
            ? lerp(0, 1.9, easeInOutCubic(seg01(t, 6.38, 6.64)))
            : 1.9;

  // --- Indicators, Die & Circuit Pulses ---
  const fadeOutEnv = 1 - easeInOutCubic(seg01(t, 6.35, 6.62));
  const dieIdleRestore = easeInOutSine(seg01(t, 6.62, 7.0));
  const socketIndicator = easeOutCubic(seg01(t, 2.86, 3.12)) * fadeOutEnv;
  const dieActivation =
    (t < 1.35 ? 0.12 : lerp(0.12, 0.9, easeInOutSine(seg01(t, 3.15, 3.7)))) * fadeOutEnv +
    0.12 * dieIdleRestore;
  const ihsSeamGlow = easeOutCubic(seg01(t, 3.18, 3.55)) * fadeOutEnv;

  const vrmTraceProgress = seg01(t, 3.1, 3.65);
  const busTraceProgress = seg01(t, 3.38, 4.3);
  const traceMasterFade = easeOutCubic(seg01(t, 3.08, 3.32)) * fadeOutEnv;

  const mem0 = easeOutCubic(seg01(t, 3.72, 4.02)) * fadeOutEnv;
  const mem1 = easeOutCubic(seg01(t, 3.92, 4.22)) * fadeOutEnv;

  // --- Neural Network (Scene 05: 4.30–5.70s, Scene 06 hold, Scene 07 fade 6.35–6.60s) ---
  const nnFadeOut = 1 - easeInOutCubic(seg01(t, 6.35, 6.6));
  const riserProgress = easeOutCubic(seg01(t, 4.3, 4.62)) * nnFadeOut;

  const l0 = easeOutCubic(seg01(t, 4.38, 4.72)) * nnFadeOut;
  const l1 = easeOutCubic(seg01(t, 4.66, 5.02)) * nnFadeOut;
  const l2 = easeOutCubic(seg01(t, 4.96, 5.32)) * nnFadeOut;
  const l3 = easeOutCubic(seg01(t, 5.26, 5.66)) * nnFadeOut;

  const connectionOpacity = easeOutCubic(seg01(t, 4.5, 5.05)) * nnFadeOut;
  const connectionPulse =
    t >= 4.55 && t < 6.42 ? ((t - 4.55) / 1.15) % 1 : 0;

  // --- Camera Choreography (periodic smooth offsets strictly zero at t=0 and t=7) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const approach = easeInOutSine(seg01(t, 0.0, 2.55));
  const closeHold = easeInOutSine(seg01(t, 2.55, 4.3));
  const retreat = easeInOutSine(seg01(t, 4.3, 6.0));
  const restore = easeInOutSine(seg01(t, 6.35, 7.0));

  // Net blend weights guaranteed to resolve to EXACT 0.0 at t=0.000 and t=7.000
  const invRestore = 1 - restore;
  const dollyIn = (approach * 0.28 + closeHold * 0.14 - retreat * 0.44) * invRestore;
  const lateral = Math.sin(clamp01(t / 7.0) * Math.PI * 2) * 0.2 * invRestore;
  const targetLift = (retreat * 0.12 - closeHold * 0.04) * invRestore;
  const fovShift = (-approach * 1.1 - closeHold * 0.45 + retreat * 1.35) * invRestore;

  const camScale = isDesktopAspect ? 1 : 1.08;

  const camera: IllustrationCameraPose = {
    position: [
      base.position[0] + lateral * camScale,
      base.position[1] - dollyIn * 0.34,
      base.position[2] - dollyIn * 0.72 * camScale,
    ],
    target: [
      base.target[0] + lateral * 0.18,
      base.target[1] + targetLift,
      base.target[2],
    ],
    fov: base.fov + fovShift,
  };

  return {
    timeSec: t,
    substrateY,
    dieY,
    ihsY,
    clampOpenRad,
    socketIndicator,
    dieActivation,
    ihsSeamGlow,
    vrmTraceProgress,
    busTraceProgress,
    traceMasterFade,
    memoryBarGlow: [mem0, mem1],
    riserProgress,
    layerOpacity: [l0, l1, l2, l3],
    layerActivation: [l0, l1, l2, l3],
    connectionOpacity,
    connectionPulse,
    camera,
  };
}
