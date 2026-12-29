import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import {
  ELECTRONICS_CAMERA_RIG,
  ELECTRONICS_DURATION_SEC,
  ELECTRONICS_LAYOUT,
} from './electronicsConfig';

export interface ElectronicsFrameState {
  readonly timeSec: number;
  // Exploded Y offsets above PCB top (0.000 = seated flush)
  readonly mcuOffsetY: number;
  readonly passivesOffsetY: number;
  readonly rfModuleOffsetY: number;
  readonly connectorOffsetY: number;
  // System & trace activation (0..1)
  readonly txPowerLed: number;
  readonly mcuActive: number;
  readonly powerTraceProg: number;
  readonly clockTraceProg: number;
  readonly rfTraceProg: number;
  readonly traceFade: number;
  // Wireless wavefront transmission (0..1)
  readonly txAntActive: number;
  readonly rfWaveEnvelope: number;
  readonly rfWavePhase: number; // advances 0 -> 2.2 during Scene 05–06
  readonly rxAntActive: number;
  readonly rxDataLed: number;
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
 * Pure deterministic evaluator for the exact 7.000-second IA-04 timeline:
 *   0.00–0.80s  Scene 01 — Exploded Electronics Reveal
 *   0.80–2.00s  Scene 02 — Precision PCB Assembly
 *   2.00–2.85s  Scene 03 — Electronic System Activation
 *   2.85–4.00s  Scene 04 — Embedded Signal Processing
 *   4.00–5.35s  Scene 05 — Wireless Signal Transmission
 *   5.35–6.35s  Scene 06 — Successful Communication
 *   6.35–7.00s  Scene 07 — Seamless Loop Restoration
 *
 * Guarantees exact equality between t = 0.000 and t = 7.000 on every field.
 */
export function evaluateElectronicsTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = ELECTRONICS_CAMERA_RIG,
): ElectronicsFrameState {
  const isLive = rawTimeSec >= 6.35;
  const loopU = isLive ? ((((rawTimeSec - 6.35) % 2.0) + 2.0) % 2.0) / 2.0 : 0;
  const t = Math.max(0, Math.min(ELECTRONICS_DURATION_SEC, rawTimeSec));
  const ex = ELECTRONICS_LAYOUT.exploded;

  // --- Staggered Exploded -> Seated PCB Assembly (stays permanently mounted in live loop) ---
  let mcuOffsetY: number;
  let passivesOffsetY: number;
  let rfModuleOffsetY: number;
  let connectorOffsetY: number;

  if (t < 0.8) {
    const breathe = Math.sin((t / 0.8) * Math.PI) * 0.012;
    mcuOffsetY = ex.mcuY + breathe;
    passivesOffsetY = ex.passivesY + breathe * 0.7;
    rfModuleOffsetY = ex.rfModuleY + breathe * 0.9;
    connectorOffsetY = ex.connectorY + breathe * 0.8;
  } else if (t < 2.0) {
    mcuOffsetY = lerp(ex.mcuY, 0, easeInOutCubic(seg01(t, 0.8, 1.28)));
    passivesOffsetY = lerp(ex.passivesY, 0, easeInOutCubic(seg01(t, 1.0, 1.46)));
    rfModuleOffsetY = lerp(ex.rfModuleY, 0, easeInOutCubic(seg01(t, 1.22, 1.68)));
    connectorOffsetY = lerp(ex.connectorY, 0, easeInOutCubic(seg01(t, 1.44, 1.92)));
  } else {
    mcuOffsetY = 0;
    passivesOffsetY = 0;
    rfModuleOffsetY = 0;
    connectorOffsetY = 0;
  }

  // --- Continuous Signal Pulses & RF Transmission every 2.0s ---
  const txPowerLed = isLive ? 0.85 + 0.15 * Math.sin(loopU * Math.PI * 2) : easeOutCubic(seg01(t, 2.02, 2.26));
  const mcuActive = isLive ? 0.78 + 0.22 * Math.sin(loopU * Math.PI * 2 + 0.4) : easeOutCubic(seg01(t, 2.22, 2.58));

  const powerTraceProg = isLive ? (loopU * 1.4) % 1 : seg01(t, 2.85, 3.28);
  const clockTraceProg = isLive ? ((loopU + 0.28) * 1.4) % 1 : seg01(t, 3.12, 3.48);
  const rfTraceProg = isLive ? ((loopU + 0.56) * 1.4) % 1 : seg01(t, 3.38, 4.0);
  const traceFade = isLive ? 1 : easeOutCubic(seg01(t, 2.82, 3.05));

  const rfWaveEnvelope = isLive ? 1 : easeOutCubic(seg01(t, 3.98, 4.24));
  const rfWavePhase = isLive ? loopU * 2.0 : t >= 4.0 ? (t - 4.0) * 0.92 : 0;
  const txAntActive = isLive ? 0.7 + 0.3 * Math.sin(loopU * Math.PI * 4) : easeOutCubic(seg01(t, 3.95, 4.22));
  const rxAntActive = isLive ? 0.7 + 0.3 * Math.sin(loopU * Math.PI * 4 - 1.5) : easeOutCubic(seg01(t, 4.72, 5.02));
  const rxDataLed = isLive ? 0.65 + 0.35 * Math.sin(loopU * Math.PI * 4 - 2.0) : easeOutCubic(seg01(t, 4.96, 5.32));

  // --- Camera Choreography (calm wide view showing TX -> RF waves -> RX in live loop) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const txFocus = isLive ? 0 : easeInOutSine(seg01(t, 0.85, 2.2)) * (1 - easeInOutSine(seg01(t, 3.7, 4.35)));
  const rfWide = isLive ? 0.3 : easeInOutSine(seg01(t, 3.9, 4.65)) * (1 - easeInOutSine(seg01(t, 5.6, 6.35)));
  const scale = isDesktopAspect ? 1 : 1.05;

  const posX = base.position[0] + (txFocus * -0.45 + rfWide * 0.25) * scale;
  const posY = base.position[1] + (txFocus * -0.3 + rfWide * -0.1);
  const posZ = base.position[2] + (txFocus * -0.78 + rfWide * -0.15) * scale;

  const tgtX = base.target[0] + (txFocus * -0.5 + rfWide * 0.14);
  const tgtY = base.target[1] + (txFocus * -0.12 + rfWide * 0.04);
  const tgtZ = base.target[2] + txFocus * 0.08;
  const fov = base.fov + (txFocus * -1.4 + rfWide * 0.6);

  return {
    timeSec: isLive ? 6.35 + loopU * 2.0 : t,
    mcuOffsetY,
    passivesOffsetY,
    rfModuleOffsetY,
    connectorOffsetY,
    txPowerLed,
    mcuActive,
    powerTraceProg,
    clockTraceProg,
    rfTraceProg,
    traceFade,
    txAntActive,
    rfWaveEnvelope,
    rfWavePhase,
    rxAntActive,
    rxDataLed,
    camera: {
      position: [posX, posY, posZ],
      target: [tgtX, tgtY, tgtZ],
      fov,
    },
  };
}
