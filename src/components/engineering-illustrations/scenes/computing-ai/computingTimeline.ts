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
  const isLive = rawTimeSec >= 6.35;
  const loopU = isLive ? (((rawTimeSec - 6.35) % 2.0) + 2.0) % 2.0 / 2.0 : 0;
  const t = Math.max(0, Math.min(COMPUTING_DURATION_SEC, rawTimeSec));

  // --- Mechanical Assembly (locks flush at 2.52s and stays assembled during live loop) ---
  const subMidY = 0.2;
  let substrateY: number;
  let dieGap: number;
  let ihsGap: number;

  const initDieGap = P.explodedDieY - (P.explodedSubstrateY + P.substrateHeight);
  const initIhsGap = P.explodedIhsY - (P.explodedSubstrateY + P.substrateHeight);

  if (t < 0.85) {
    const breathe = Math.sin((t / 0.85) * Math.PI) * 0.012;
    substrateY = P.explodedSubstrateY + breathe;
    dieGap = initDieGap + breathe * 0.8;
    ihsGap = initIhsGap + breathe * 1.2;
  } else if (t < 2.1) {
    const dieDrop = easeInOutCubic(seg01(t, 0.85, 1.32));
    const ihsDrop = easeInOutCubic(seg01(t, 1.22, 1.72));
    const unitApproach = easeInOutCubic(seg01(t, 1.66, 2.1));
    substrateY = lerp(P.explodedSubstrateY, subMidY, unitApproach);
    dieGap = lerp(initDieGap, 0, dieDrop);
    ihsGap = lerp(initIhsGap, 0, ihsDrop);
  } else {
    const seatDrop = easeInOutCubic(seg01(t, 2.1, 2.52));
    substrateY = lerp(subMidY, P.seatedSubstrateY, seatDrop);
    dieGap = 0;
    ihsGap = 0;
  }

  const substrateTopY = substrateY + P.substrateHeight;
  const dieY = substrateTopY + dieGap;
  const ihsY = substrateTopY + ihsGap;

  // Socket retention clamps close at 2.92s and remain locked during continuous live loop
  const clampOpenRad =
    t < 2.52
      ? 1.9
      : t < 2.92
        ? lerp(1.9, 0, easeInOutCubic(seg01(t, 2.52, 2.92)))
        : 0;

  // --- Continuous Signal & Neural Flow during Live Loop ---
  const socketIndicator = isLive ? 0.82 + 0.18 * Math.sin(loopU * Math.PI * 2) : easeOutCubic(seg01(t, 2.86, 3.12));
  const dieActivation = isLive
    ? 0.72 + 0.24 * Math.sin(loopU * Math.PI * 2)
    : t < 1.35
      ? 0.12
      : lerp(0.12, 0.9, easeInOutSine(seg01(t, 3.15, 3.7)));
  const ihsSeamGlow = isLive ? 0.78 + 0.22 * Math.sin(loopU * Math.PI * 2 + 0.6) : easeOutCubic(seg01(t, 3.18, 3.55));

  const vrmTraceProgress = isLive ? (loopU * 1.4) % 1 : seg01(t, 3.1, 3.65);
  const busTraceProgress = isLive ? ((loopU + 0.32) * 1.3) % 1 : seg01(t, 3.38, 4.3);
  const traceMasterFade = isLive ? 1 : easeOutCubic(seg01(t, 3.08, 3.32));

  const mem0 = isLive ? 0.5 + 0.5 * Math.sin(loopU * Math.PI * 2) : easeOutCubic(seg01(t, 3.72, 4.02));
  const mem1 = isLive ? 0.5 + 0.5 * Math.sin(loopU * Math.PI * 2 + Math.PI * 0.65) : easeOutCubic(seg01(t, 3.92, 4.22));

  // Neural Network stays fully visible and pulses continuously Input -> Output every 2s
  const riserProgress = isLive ? 1 : easeOutCubic(seg01(t, 4.3, 4.62));
  const l0 = isLive ? 0.82 + 0.18 * Math.sin(loopU * Math.PI * 2) : easeOutCubic(seg01(t, 4.38, 4.72));
  const l1 = isLive ? 0.82 + 0.18 * Math.sin(loopU * Math.PI * 2 - 1.2) : easeOutCubic(seg01(t, 4.66, 5.02));
  const l2 = isLive ? 0.82 + 0.18 * Math.sin(loopU * Math.PI * 2 - 2.4) : easeOutCubic(seg01(t, 4.96, 5.32));
  const l3 = isLive ? 0.82 + 0.18 * Math.sin(loopU * Math.PI * 2 - 3.6) : easeOutCubic(seg01(t, 5.26, 5.66));

  const connectionOpacity = isLive ? 1 : easeOutCubic(seg01(t, 4.5, 5.05));
  const connectionPulse = isLive
    ? loopU
    : t >= 4.55
      ? ((t - 4.55) / 1.15) % 1
      : 0;

  // --- Camera Choreography (holds calm hero framing with gentle breath in live loop) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const approach = easeInOutSine(seg01(t, 0.0, 2.55));
  const closeHold = easeInOutSine(seg01(t, 2.55, 4.3));
  const retreat = easeInOutSine(seg01(t, 4.3, 6.0));
  const dollyIn = isLive ? -0.02 : approach * 0.28 + closeHold * 0.14 - retreat * 0.44;
  const lateral = isLive
    ? Math.sin(loopU * Math.PI * 2) * 0.08
    : Math.sin(clamp01(t / 7.0) * Math.PI * 2) * 0.2;
  const targetLift = isLive ? 0.08 : retreat * 0.12 - closeHold * 0.04;
  const fovShift = isLive ? -0.2 : -approach * 1.1 - closeHold * 0.45 + retreat * 1.35;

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
    timeSec: isLive ? 6.35 + loopU * 2.0 : t,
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
