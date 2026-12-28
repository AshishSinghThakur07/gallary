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
  const t = Math.max(0, Math.min(ELECTRONICS_DURATION_SEC, rawTimeSec));
  const ex = ELECTRONICS_LAYOUT.exploded;

  // --- Staggered Exploded -> Seated PCB Component Assembly ---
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
  } else if (t < 6.46) {
    mcuOffsetY = 0;
    passivesOffsetY = 0;
    rfModuleOffsetY = 0;
    connectorOffsetY = 0;
  } else {
    const lift = easeInOutCubic(seg01(t, 6.46, 7.0));
    mcuOffsetY = lerp(0, ex.mcuY, lift);
    passivesOffsetY = lerp(0, ex.passivesY, lift);
    rfModuleOffsetY = lerp(0, ex.rfModuleY, lift);
    connectorOffsetY = lerp(0, ex.connectorY, lift);
  }

  // --- Electrical Activation & Sequential Trace Pulses ---
  const fadeOut = 1 - easeInOutCubic(seg01(t, 6.35, 6.56));
  const txPowerLed = easeOutCubic(seg01(t, 2.02, 2.26)) * fadeOut;
  const mcuActive = easeOutCubic(seg01(t, 2.22, 2.58)) * fadeOut;

  const powerTraceProg = seg01(t, 2.85, 3.28);
  const clockTraceProg = seg01(t, 3.12, 3.48);
  const rfTraceProg = seg01(t, 3.38, 4.0);
  const traceFade = easeOutCubic(seg01(t, 2.82, 3.05)) * fadeOut;

  // --- Wireless RF Wavefronts (TX Antenna -> RX Antenna) ---
  const rfWaveEnvelope =
    easeOutCubic(seg01(t, 3.98, 4.24)) * (1 - easeInOutCubic(seg01(t, 6.3, 6.52)));
  const rfWavePhase = t >= 4.0 && t < 6.52 ? (t - 4.0) * 0.92 : 0;
  const txAntActive = easeOutCubic(seg01(t, 3.95, 4.22)) * fadeOut;
  const rxAntActive = easeOutCubic(seg01(t, 4.72, 5.02)) * fadeOut;
  const rxDataLed = easeOutCubic(seg01(t, 4.96, 5.32)) * fadeOut;

  // --- Camera Choreography (strictly exact base pose at t=0.000 and t=7.000) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const invRestore = 1 - easeInOutSine(seg01(t, 6.35, 7.0));

  const txFocus =
    easeInOutSine(seg01(t, 0.85, 2.2)) * (1 - easeInOutSine(seg01(t, 3.7, 4.35)));
  const rfWide =
    easeInOutSine(seg01(t, 3.9, 4.65)) * (1 - easeInOutSine(seg01(t, 5.6, 6.35)));
  const scale = isDesktopAspect ? 1 : 1.05;

  const posX = base.position[0] + (txFocus * -0.45 + rfWide * 0.25) * invRestore * scale;
  const posY = base.position[1] + (txFocus * -0.3 + rfWide * -0.1) * invRestore;
  const posZ = base.position[2] + (txFocus * -0.78 + rfWide * -0.15) * invRestore * scale;

  const tgtX = base.target[0] + (txFocus * -0.5 + rfWide * 0.14) * invRestore;
  const tgtY = base.target[1] + (txFocus * -0.12 + rfWide * 0.04) * invRestore;
  const tgtZ = base.target[2] + txFocus * 0.08 * invRestore;
  const fov = base.fov + (txFocus * -1.4 + rfWide * 0.6) * invRestore;

  return {
    timeSec: t,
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
