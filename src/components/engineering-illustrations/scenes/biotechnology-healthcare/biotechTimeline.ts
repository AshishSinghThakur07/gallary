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
  readonly labRiseY: number;
  readonly scopeSlideZ: number;
  readonly stageLiftY: number;
  readonly turretYaw: number;
  readonly beamOpacity: number;
  readonly vialDrop: readonly [number, number, number, number];
  readonly vialGlow: readonly [number, number, number, number];
  readonly chamberScaleY: number;
  readonly cellRotY: number;
  readonly cellBreath: number;
  readonly cellOpacity: number;
  readonly dnaBuild: number; // 0..1 vertical base-pair assembly
  readonly dnaRotY: number;
  readonly scanRingY: number;
  readonly scanRing2Y: number;
  readonly scanRingOpacity: number;
  readonly pulseLeftU: number; // Microscope -> DNA
  readonly pulseRightU: number; // DNA -> Bio-Reactor
  readonly pulseActive: number;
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
 * Deterministic evaluator for redesigned IA-06:
 *   0.00–6.35s: Full sequential Bio-Genomics lab construction
 *   6.35s+:     Continuous seamless 2.0s living loop (DNA spins, dual laser rings scan,
 *               living cell breathes/rotates inside glass vessel, telemetry pulses travel).
 */
export function evaluateBiotechTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = BIOTECH_CAMERA_RIG,
): BiotechFrameState {
  const isLive = rawTimeSec >= 6.35;
  const loopU = isLive ? ((((rawTimeSec - 6.35) % 2.0) + 2.0) % 2.0) / 2.0 : 0;
  const t = Math.max(0, Math.min(BIOTECH_DURATION_SEC, rawTimeSec));
  const { microscope, dna } = BIOTECH_LAYOUT;

  const labRiseY = isLive ? 0 : (1 - easeOutCubic(seg01(t, 0.0, 1.35))) * -0.45;
  const scopeSlideZ = isLive
    ? microscope.slideExamZ
    : microscope.slideRestZ +
      (microscope.slideExamZ - microscope.slideRestZ) * easeInOutSine(seg01(t, 1.0, 2.0));
  const stageLiftY = isLive ? 0.032 : easeInOutSine(seg01(t, 1.1, 2.1)) * 0.032;
  const turretYaw = isLive
    ? (Math.PI * 2) / 3
    : easeInOutSine(seg01(t, 1.0, 2.0)) * ((Math.PI * 2) / 3);
  const beamOpacity = isLive
    ? 0.24 + 0.12 * Math.sin(loopU * Math.PI * 2)
    : easeOutCubic(seg01(t, 2.0, 2.8)) * 0.28;

  const vialDrop: [number, number, number, number] = [
    isLive ? 0 : (1 - easeOutCubic(seg01(t, 1.2, 1.85))) * 0.35,
    isLive ? 0 : (1 - easeOutCubic(seg01(t, 1.38, 2.02))) * 0.35,
    isLive ? 0 : (1 - easeOutCubic(seg01(t, 1.56, 2.2))) * 0.35,
    isLive ? 0 : (1 - easeOutCubic(seg01(t, 1.74, 2.38))) * 0.35,
  ];
  const vialGlow: [number, number, number, number] = isLive
    ? [
        0.55 + 0.45 * Math.max(0, Math.sin(loopU * Math.PI * 2)),
        0.55 + 0.45 * Math.max(0, Math.sin(loopU * Math.PI * 2 - 1.57)),
        0.55 + 0.45 * Math.max(0, Math.sin(loopU * Math.PI * 2 - 3.14)),
        0.55 + 0.45 * Math.max(0, Math.sin(loopU * Math.PI * 2 - 4.71)),
      ]
    : [
        easeOutCubic(seg01(t, 2.4, 2.9)),
        easeOutCubic(seg01(t, 2.65, 3.15)),
        easeOutCubic(seg01(t, 2.9, 3.4)),
        easeOutCubic(seg01(t, 3.15, 3.65)),
      ];

  // Keep full helix immediately recognizable while smoothly rising and scanning
  const chamberScaleY = isLive ? 1 : 0.72 + easeOutCubic(seg01(t, 0.0, 1.6)) * 0.28;
  const cellOpacity = isLive ? 1 : 0.35 + easeOutCubic(seg01(t, 0.4, 2.2)) * 0.65;
  const cellRotY = isLive
    ? 1.4 + loopU * Math.PI * 2
    : easeInOutSine(seg01(t, 0.0, 6.35)) * 1.4;
  const cellBreath = isLive
    ? 1 + Math.sin(loopU * Math.PI * 2) * 0.04
    : 1 + Math.sin(seg01(t, 0.0, 6.35) * Math.PI * 2) * 0.025;

  const dnaBuild = isLive ? 1 : 0.32 + easeOutCubic(seg01(t, 0.0, 2.6)) * 0.68;
  // Exact 2π per 2.0s live loop so DNA rotation wraps identically with zero seam!
  const dnaRotY = isLive
    ? Math.PI * 2 + loopU * Math.PI * 2
    : easeInOutSine(seg01(t, 2.2, 6.35)) * Math.PI * 2;

  const scanWave = isLive
    ? 0.5 - 0.5 * Math.cos(loopU * Math.PI * 2)
    : 0.5 - 0.5 * Math.cos(seg01(t, 4.35, 6.35) * Math.PI * 2);
  const scanWave2 = isLive
    ? 0.5 + 0.5 * Math.cos(loopU * Math.PI * 2)
    : 0.5 + 0.5 * Math.cos(seg01(t, 4.35, 6.35) * Math.PI * 2);
  const scanRingY =
    BIOTECH_LAYOUT.focalCenterY + (scanWave - 0.5) * dna.height * 0.84;
  const scanRing2Y =
    BIOTECH_LAYOUT.focalCenterY + (scanWave2 - 0.5) * dna.height * 0.84;
  const scanRingOpacity = isLive ? 0.88 : easeOutCubic(seg01(t, 4.3, 4.9)) * 0.88;

  const pulseActive = isLive ? 1 : easeOutCubic(seg01(t, 4.5, 5.0));
  const pulseLeftU = isLive ? loopU : seg01(t, 4.5, 5.5);
  const pulseRightU = isLive ? (loopU + 0.5) % 1 : seg01(t, 5.0, 6.0);

  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const liveSway = isLive ? Math.sin(loopU * Math.PI * 2) * 0.14 : Math.sin(seg01(t, 0, 6.35) * Math.PI * 2) * 0.18;
  const dolly = isLive ? 0 : (1 - easeOutCubic(seg01(t, 0, 2.2))) * 0.35;

  return {
    timeSec: isLive ? 6.35 + loopU * 2.0 : t,
    labRiseY,
    scopeSlideZ,
    stageLiftY,
    turretYaw,
    beamOpacity,
    vialDrop,
    vialGlow,
    chamberScaleY,
    cellRotY,
    cellBreath,
    cellOpacity,
    dnaBuild,
    dnaRotY,
    scanRingY,
    scanRing2Y,
    scanRingOpacity,
    pulseLeftU,
    pulseRightU,
    pulseActive,
    camera: {
      position: [
        base.position[0] + liveSway,
        base.position[1] + dolly * 0.15,
        base.position[2] + dolly * 0.45,
      ],
      target: base.target,
      fov: base.fov,
    },
  };
}
