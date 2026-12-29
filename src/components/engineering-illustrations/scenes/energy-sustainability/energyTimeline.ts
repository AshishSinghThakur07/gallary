import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import {
  ENERGY_CAMERA_RIG,
  ENERGY_DURATION_SEC,
} from './energyConfig';

export interface EnergyFrameState {
  readonly timeSec: number;
  readonly rotorAngle: number;
  readonly beaconGlow: number;
  readonly solarTilt: number;
  readonly solarSweep: number;
  readonly riseProgress: number;
  readonly windFlowProg: number;
  readonly solarFlowProg: number;
  readonly converterActive: number;
  readonly storageFlowProg: number;
  readonly batteryCells: readonly [number, number, number, number];
  readonly gridFlowProg: number;
  readonly buildingGlow: number;
  readonly lampGlow: number;
  readonly evActive: number;
  readonly shuttleU: number;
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

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
}

/**
 * Deterministic evaluator for redesigned IA-07:
 *   0.00–6.35s: Full Eco-Island smart microgrid assembly & power-up
 *   6.35s+:     Continuous 2.0s living loop (exact 4π rotor revs, continuous energy beads,
 *               breathing battery columns, blinking beacons, orbiting EV shuttle!).
 */
export function evaluateEnergyTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = ENERGY_CAMERA_RIG,
): EnergyFrameState {
  const isLive = rawTimeSec >= 6.35;
  const loopU = isLive ? ((((rawTimeSec - 6.35) % 2.0) + 2.0) % 2.0) / 2.0 : 0;
  const t = Math.max(0, Math.min(ENERGY_DURATION_SEC, rawTimeSec));

  const riseProgress = isLive ? 1 : easeOutCubic(seg01(t, 0.0, 1.35));

  // Continuous smooth forward rotation: exact 4π (2 full revs) per 2.0s live loop!
  const rotorAngle = isLive
    ? -(Math.PI * 4 + loopU * Math.PI * 4)
    : -Math.PI * 4 * (seg01(t, 0.25, 6.35) * seg01(t, 0.25, 6.35) * (3 - 2 * seg01(t, 0.25, 6.35)));

  const beaconGlow = isLive
    ? 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(loopU * Math.PI * 4)), 3)
    : easeOutCubic(seg01(t, 1.0, 1.6)) * 0.85;

  const solarTilt = isLive
    ? 0.44 + Math.sin(loopU * Math.PI * 2) * 0.06
    : 0.14 + easeInOutSine(seg01(t, 1.1, 2.35)) * 0.3;
  const solarSweep = isLive
    ? 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(loopU * Math.PI * 2))
    : easeOutCubic(seg01(t, 1.4, 2.5)) * 0.5;

  const windFlowProg = isLive ? loopU : seg01(t, 0.9, 2.1);
  const solarFlowProg = isLive ? (loopU + 0.25) % 1 : seg01(t, 1.8, 3.0);
  const converterActive = isLive ? 0.8 + 0.2 * Math.sin(loopU * Math.PI * 4) : easeOutCubic(seg01(t, 2.5, 3.2));
  const storageFlowProg = isLive ? (loopU + 0.5) % 1 : seg01(t, 3.0, 4.1);

  const batteryCells: [number, number, number, number] = isLive
    ? [
        0.72 + 0.28 * Math.sin(loopU * Math.PI * 2),
        0.72 + 0.28 * Math.sin(loopU * Math.PI * 2 - 1.1),
        0.72 + 0.28 * Math.sin(loopU * Math.PI * 2 - 2.2),
        0.72 + 0.28 * Math.sin(loopU * Math.PI * 2 - 3.3),
      ]
    : [
        easeOutCubic(seg01(t, 3.4, 3.8)),
        easeOutCubic(seg01(t, 3.7, 4.1)),
        easeOutCubic(seg01(t, 4.0, 4.4)),
        easeOutCubic(seg01(t, 4.3, 4.7)),
      ];

  const gridFlowProg = isLive ? (loopU + 0.72) % 1 : seg01(t, 4.4, 5.4);
  const buildingGlow = isLive ? 0.88 + 0.12 * Math.sin(loopU * Math.PI * 2) : easeOutCubic(seg01(t, 4.6, 5.3));
  const lampGlow = isLive ? 0.9 + 0.1 * Math.sin(loopU * Math.PI * 2 + 0.8) : easeOutCubic(seg01(t, 4.9, 5.5));
  const evActive = isLive ? 0.85 + 0.15 * Math.sin(loopU * Math.PI * 4) : easeOutCubic(seg01(t, 5.1, 5.7));
  const shuttleU = isLive ? loopU : seg01(t, 4.9, 6.35) * 0.45;
  const flowFade = isLive ? 1 : easeOutCubic(seg01(t, 0.8, 1.3));

  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const liveSway = isLive
    ? Math.sin(loopU * Math.PI * 2) * 0.16
    : Math.sin(seg01(t, 0, 6.35) * Math.PI * 2) * 0.22;
  const dolly = isLive ? 0 : (1 - easeOutCubic(seg01(t, 0, 2.2))) * 0.35;

  return {
    timeSec: isLive ? 6.35 + loopU * 2.0 : t,
    rotorAngle,
    beaconGlow,
    solarTilt,
    solarSweep,
    riseProgress,
    windFlowProg,
    solarFlowProg,
    converterActive,
    storageFlowProg,
    batteryCells,
    gridFlowProg,
    buildingGlow,
    lampGlow,
    evActive,
    shuttleU,
    flowFade,
    camera: {
      position: [
        base.position[0] + liveSway,
        base.position[1] + dolly * 0.18,
        base.position[2] + dolly * 0.4,
      ],
      target: base.target,
      fov: base.fov,
    },
  };
}
