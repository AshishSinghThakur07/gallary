/**
 * Resonance Field — Zero-Allocation Heightfield & Critically Damped Ripple Simulation.
 *
 * Three coordinated sinusoidal motion layers:
 * - Layer A: Broad primary diagonal wave (~12s cycle)
 * - Layer B: Overlapping cross-axis secondary wave (~17s cycle, ~26% amplitude)
 * - Layer C: Flowing coherent orange contour ridge (~15s cycle) flowing primarily
 *            outside the centered typography quiet zone.
 */

import { RESONANCE_CONFIG, type ResonanceMode } from './resonanceConfig';

export interface ResonanceFieldSim {
  readonly count: number;
  readonly total: number;
  readonly heights: Float32Array; // normalized [0, 1] rendered piston height
  readonly orangeMix: Float32Array; // normalized [0, 1] white -> orange blend
  readonly rippleBoost: Float32Array; // normalized [0, 1] interactive pointer response
  step: (timeSec: number, deltaSec: number, mode?: ResonanceMode) => void;
  disturbGrid: (gx: number, gz: number, strength: number, radiusCells?: number) => void;
  disturbWorld: (wx: number, wz: number, strength: number, radiusCells?: number) => void;
  resetRipples: () => void;
}

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export function createResonanceSimulation(
  n: number = RESONANCE_CONFIG.gridCount,
  customSpacing?: number,
  options?: { quietCenter?: boolean },
): ResonanceFieldSim {
  const total = n * n;
  const heights = new Float32Array(total);
  const orangeMix = new Float32Array(total);
  const rippleBoost = new Float32Array(total);
  const ripPos = new Float32Array(total);
  const ripVel = new Float32Array(total);
  const ripNext = new Float32Array(total);

  const half = (n - 1) * 0.5;
  const invHalf = half > 0 ? 1 / half : 1;
  const quietCenter = options?.quietCenter ?? false;
  const { physics } = RESONANCE_CONFIG;
  const spacing = customSpacing ?? RESONANCE_CONFIG.spacing;

  // Angular frequencies for calm, seamless architectural motion
  const wPrimary = (Math.PI * 2) / 12.0; // Layer A: ~12s cycle
  const wSecondary = (Math.PI * 2) / 17.0; // Layer B: ~17s cycle
  const wAccent = (Math.PI * 2) / 14.5; // Layer C: ~14.5s contour flow

  const disturbGrid = (
    gx: number,
    gz: number,
    strength: number,
    radiusCells = 4.0,
  ) => {
    const r2 = radiusCells * radiusCells;
    const minX = Math.max(0, Math.floor(gx - radiusCells));
    const maxX = Math.min(n - 1, Math.ceil(gx + radiusCells));
    const minZ = Math.max(0, Math.floor(gz - radiusCells));
    const maxZ = Math.min(n - 1, Math.ceil(gz + radiusCells));

    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const dx = x - gx;
        const dz = z - gz;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        const falloff = Math.exp(-d2 / (r2 * 0.36));
        const idx = z * n + x;
        ripVel[idx] = Math.max(
          -3.2,
          Math.min(3.2, ripVel[idx] + strength * 3.4 * falloff),
        );
        rippleBoost[idx] = Math.min(1, rippleBoost[idx] + falloff * (strength >= 0.3 ? 0.65 : 0.25));
      }
    }
  };

  const disturbWorld = (
    wx: number,
    wz: number,
    strength: number,
    radiusCells = 4.0,
  ) => {
    const gx = wx / spacing + half;
    const gz = wz / spacing + half;
    if (gx < -1.5 || gx > n + 0.5 || gz < -1.5 || gz > n + 0.5) return;
    disturbGrid(gx, gz, strength, radiusCells);
  };

  const step = (timeSec: number, deltaSec: number) => {
    const dt = Math.min(0.032, Math.max(0, deltaSec));

    if (dt > 0) {
      const k = physics.rippleStiffness;
      const damp = Math.exp(-physics.rippleDamping * dt);
      const spread = physics.rippleSpread;

      for (let z = 0; z < n; z += 1) {
        const zOff = z * n;
        for (let x = 0; x < n; x += 1) {
          const i = zOff + x;
          let sum = 0;
          let nbrs = 0;
          if (x > 0) {
            sum += ripPos[i - 1];
            nbrs += 1;
          }
          if (x < n - 1) {
            sum += ripPos[i + 1];
            nbrs += 1;
          }
          if (z > 0) {
            sum += ripPos[i - n];
            nbrs += 1;
          }
          if (z < n - 1) {
            sum += ripPos[i + n];
            nbrs += 1;
          }
          const avg = nbrs > 0 ? sum / nbrs : 0;
          const force = (avg - ripPos[i]) * k * (1 + spread) - ripPos[i] * k * 0.55;
          ripVel[i] = (ripVel[i] + force * dt) * damp;
          ripNext[i] = Math.max(
            -physics.maxRipple,
            Math.min(physics.maxRipple, ripPos[i] + ripVel[i] * dt),
          );
          rippleBoost[i] = Math.max(0, rippleBoost[i] - dt * 1.15);
        }
      }
      ripPos.set(ripNext);
    }

    const pA = timeSec * wPrimary;
    const pB = timeSec * wSecondary;
    const pC = timeSec * wAccent;

    for (let z = 0; z < n; z += 1) {
      const zOff = z * n;
      const dz = z - half;
      const nz = dz * invHalf;
      for (let x = 0; x < n; x += 1) {
        const i = zOff + x;
        const dx = x - half;
        const nx = dx * invHalf;

        // World-space-invariant wave scale regardless of grid size
        const u = dx * 0.24;
        const v = dz * 0.24;

        // Layer A — Primary diagonal wave
        const waveA = Math.sin(u * 1.15 + v * 0.85 - pA);
        // Layer B — Secondary cross-axis wave (~26% amplitude)
        const waveB = Math.sin(-u * 0.72 + v * 1.28 + pB) * 0.26;
        // Layer C — Broad travelling contour ridge for orange accent pistons
        const ridgePhase = Math.sin(u * 0.92 - v * 0.68 - pC);
        const ridgeCross = Math.cos(u * 0.54 + v * 1.05 + pC * 0.75);
        const ridgeRaw = 0.5 + 0.34 * ridgePhase + 0.22 * ridgeCross;

        // Subtle central quiet zone protecting centered headline & CTA readability
        let centerCalm = 1;
        let orangeCenterMask = 1;
        if (quietCenter) {
          // Account for screen-aligned diamond orientation (45deg rotated grid)
          const rNorm = Math.hypot(nx * 0.95, nz * 1.05);
          centerCalm = 0.38 + 0.62 * smoothstep(0.14, 0.56, rNorm);
          orangeCenterMask = 0.14 + 0.86 * smoothstep(0.24, 0.58, rNorm);
        }

        const waveSum = (waveA + waveB) * 0.32 * centerCalm;
        const baseH = quietCenter ? 0.38 + waveSum : 0.48 + waveSum;
        const rawH = baseH + ripPos[i] * 0.36;
        const h = rawH < 0.06 ? 0.06 : rawH > 1 ? 1 : rawH;
        heights[i] = h;

        // ~15-20% coherent flowing orange bands, ~80-85% pure/warm white field
        const crestSignal = ridgeRaw * orangeCenterMask + Math.abs(ripPos[i]) * 0.28 + rippleBoost[i] * 0.16;
        orangeMix[i] = smoothstep(0.68, 0.84, crestSignal);
      }
    }
  };

  // Seed a balanced, flowing editorial frame right at frame 0
  step(2.15, 0);

  return {
    count: n,
    total,
    heights,
    orangeMix,
    rippleBoost,
    step,
    disturbGrid,
    disturbWorld,
    resetRipples: () => {
      ripPos.fill(0);
      ripVel.fill(0);
      ripNext.fill(0);
      rippleBoost.fill(0);
    },
  };
}
