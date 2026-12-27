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

/**
 * Generates an extruded mechanical spur gear geometry with clean trapezoidal
 * tooth profile matching pitch radius `r = m * z / 2`.
 */
export function createSpurGearGeometry(
  teeth: number,
  mod: number,
  thickness: number,
  boreRadius: number,
): THREE.ExtrudeGeometry {
  const pitchR = (mod * teeth) / 2;
  const addendum = mod * 0.9;
  const dedendum = mod * 1.1;
  const outerR = pitchR + addendum;
  const rootR = Math.max(boreRadius + 0.01, pitchR - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i += 1) {
    const base = i * step;
    const a0 = base;
    const a1 = base + step * 0.16;
    const a2 = base + step * 0.34;
    const a3 = base + step * 0.5;
    const a4 = base + step * 0.66;
    const a5 = base + step * 0.84;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
    shape.lineTo(Math.cos(a5) * rootR, Math.sin(a5) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 1,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}
