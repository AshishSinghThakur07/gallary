import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import { inertiaRotorAngle } from '../../motion/motionProfiles';
import {
  ENERGY_CAMERA_RIG,
  ENERGY_DURATION_SEC,
} from './energyConfig';

export interface EnergyFrameState {
  readonly timeSec: number;
  // Wind turbine rotor angle around local Z (EXACT 4π rad = 2 full revs -> 0 mod 2π at loop!)
  readonly rotorAngle: number;
  // Sunlight sweep highlight across solar array (0..1)
  readonly solarSweep: number;
  readonly windFlowProg: number;
  readonly solarFlowProg: number;
  readonly converterActive: number;
  readonly storageFlowProg: number;
  readonly batteryCells: readonly [number, number, number, number];
  readonly gridFlowProg: number;
  readonly buildingGlow: number;
  readonly lampGlow: number;
  readonly evActive: number;
  readonly flowFade: number;
  readonly camera: IllustrationCameraPose;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function seg01(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Pure deterministic evaluator for the exact 7.000-second IA-07 timeline:
 *   0.00–0.80s  Scene 01 — Renewable Energy Ecosystem Reveal
 *   0.80–1.75s  Scene 02 — Wind Energy Activation
 *   1.75–2.70s  Scene 03 — Solar Energy Activation
 *   2.70–3.80s  Scene 04 — Energy Conversion & Integration
 *   3.80–4.85s  Scene 05 — Battery Energy Storage
 *   4.85–6.35s  Scene 06 — Sustainable Infrastructure Activation
 *   6.35–7.00s  Scene 07 — Seamless Loop Restoration
 *
 * Guarantees exact rotor periodicity (4π = 2 full revolutions mod 2π === 0)
 * with continuous C1 forward motion and zero reversal/teleportation.
 */
export function evaluateEnergyTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = ENERGY_CAMERA_RIG,
): EnergyFrameState {
  const t = Math.max(0, Math.min(ENERGY_DURATION_SEC, rawTimeSec));

  // Momentum-preserving continuous forward rotation totaling EXACT 4π rad (2 revs, never dead-stops)
  const rotorAngle = -inertiaRotorAngle(t, ENERGY_DURATION_SEC, 2, 0.62);

  const fadeOut = 1 - easeInOutSine(seg01(t, 6.35, 6.92));

  // Sequential energy journey: Wind -> Solar -> Conversion -> Storage -> Infrastructure
  const windFlowProg = seg01(t, 0.95, 1.85);
  const solarSweep =
    t >= 1.75 && t < 6.45
      ? easeOutCubic(seg01(t, 1.75, 2.35)) * (1 - easeInOutSine(seg01(t, 2.65, 3.05)))
      : 0;
  const solarFlowProg = seg01(t, 1.95, 2.8);
  const converterActive = easeOutCubic(seg01(t, 2.7, 3.15)) * fadeOut;
  const storageFlowProg = seg01(t, 3.25, 4.05);

  const batteryCells: [number, number, number, number] = [
    easeOutCubic(seg01(t, 3.85, 4.15)) * fadeOut,
    easeOutCubic(seg01(t, 4.08, 4.38)) * fadeOut,
    easeOutCubic(seg01(t, 4.3, 4.6)) * fadeOut,
    easeOutCubic(seg01(t, 4.52, 4.82)) * fadeOut,
  ];

  const gridFlowProg = seg01(t, 4.78, 5.42);
  const buildingGlow = easeOutCubic(seg01(t, 5.0, 5.55)) * fadeOut;
  const lampGlow = easeOutCubic(seg01(t, 5.2, 5.65)) * fadeOut;
  const evActive = easeOutCubic(seg01(t, 5.35, 5.75)) * fadeOut;
  const flowFade = easeOutCubic(seg01(t, 0.9, 1.2)) * fadeOut;

  // --- Camera Choreography (strictly exact base pose at t=0.000 and t=7.000) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const invRestore = 1 - easeInOutSine(seg01(t, 6.35, 7.0));

  const windBias = easeInOutSine(seg01(t, 0.75, 1.6)) * (1 - easeInOutSine(seg01(t, 1.9, 2.6)));
  const solarBias = easeInOutSine(seg01(t, 1.75, 2.5)) * (1 - easeInOutSine(seg01(t, 2.8, 3.5)));
  const storageBias = easeInOutSine(seg01(t, 3.6, 4.35)) * (1 - easeInOutSine(seg01(t, 4.75, 5.5)));
  const scale = isDesktopAspect ? 1 : 1.04;

  const posX = base.position[0] + (windBias * -0.58 + solarBias * -0.18 + storageBias * 0.35) * invRestore * scale;
  const posY = base.position[1] + (windBias * -0.12 + solarBias * -0.35 + storageBias * -0.22) * invRestore;
  const posZ = base.position[2] + (windBias * -0.4 + solarBias * -0.55 + storageBias * -0.5) * invRestore * scale;

  const tgtX = base.target[0] + (windBias * -0.62 + solarBias * -0.16 + storageBias * 0.32) * invRestore;
  const tgtY = base.target[1] + (windBias * 0.22 + solarBias * -0.18) * invRestore;
  const tgtZ = base.target[2];
  const fov = base.fov + (solarBias * -1.2 + storageBias * -1.4) * invRestore;

  return {
    timeSec: t,
    rotorAngle,
    solarSweep,
    windFlowProg,
    solarFlowProg,
    converterActive,
    storageFlowProg,
    batteryCells,
    gridFlowProg,
    buildingGlow,
    lampGlow,
    evActive,
    flowFade,
    camera: {
      position: [posX, posY, posZ],
      target: [tgtX, tgtY, tgtZ],
      fov,
    },
  };
}
