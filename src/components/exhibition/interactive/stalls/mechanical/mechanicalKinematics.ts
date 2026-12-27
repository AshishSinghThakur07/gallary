import * as THREE from 'three';

export const ENGINE_SPEC = {
  crankRadius: 0.055,
  rodLength: 0.145,
  crankCenterY: 0.11,
  cylinderX: [-0.21, -0.07, 0.07, 0.21] as const,
  phaseOffsets: [0, Math.PI, Math.PI, 0] as const,
} as const;

export const GEAR_SPEC = {
  module: 0.013,
  zDrive: 18,
  zDriven: 12,
  // Exact external gear center distance = m * (z1 + z2) / 2
  centerDistance: 0.013 * (18 + 12) / 2, // 0.195
  ratio: 18 / 12, // 1.5
} as const;

export interface CylinderKinematics {
  readonly pinX: number; // local Z-axis crank offset
  readonly pinY: number;
  readonly pistonY: number;
  readonly rodAngleZ: number;
}

/**
 * Exact planar slider-crank solver operating in the YZ plane (crankshaft along X).
 * Guarantees zero gap/disconnection between crankpin, connecting rod, and piston.
 */
export function solveSliderCrank(
  crankAngleRad: number,
  phaseRad: number,
): CylinderKinematics {
  const { crankRadius: r, rodLength: L, crankCenterY: yc } = ENGINE_SPEC;
  const theta = crankAngleRad + phaseRad;

  const pinZ = r * Math.sin(theta);
  const pinY = yc + r * Math.cos(theta);
  const dx = Math.sqrt(Math.max(0.0001, L * L - pinZ * pinZ));
  const pistonY = yc + r * Math.cos(theta) + dx;
  const rodAngleZ = Math.atan2(-pinZ, dx);

  return {
    pinX: pinZ,
    pinY,
    pistonY,
    rodAngleZ,
  };
}

