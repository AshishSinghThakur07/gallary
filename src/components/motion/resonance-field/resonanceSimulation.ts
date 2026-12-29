/**
 * Resonance Field — Pure Zero-Allocation Heightfield & Damped Ripple Simulation.
 * Combines continuous analytic interference waves (`wave`, `spiral`, `pulse`)
 * with an interactive 2D damped spring-wave layer driven by pointer hover & click.
 */

import { RESONANCE_CONFIG, type ResonanceMode } from './resonanceConfig';

export interface ResonanceFieldSim {
  readonly count: number;
  readonly total: number;
  readonly heights: Float32Array; // normalized [0, 1] rendered height
  readonly energy: Float32Array; // normalized [0, 1] crest + ripple intensity
  readonly impulse: Float32Array; // extra click/red highlight [0, 1]
  step: (
    timeSec: number,
    deltaSec: number,
    mode: ResonanceMode,
  ) => void;
  disturbGrid: (gx: number, gz: number, strength: number, radiusCells?: number) => void;
  disturbWorld: (
    wx: number,
    wz: number,
    strength: number,
    radiusCells?: number,
  ) => void;
  resetRipples: () => void;
}

export function createResonanceSimulation(
  n: number = RESONANCE_CONFIG.gridCount,
  customSpacing?: number,
): ResonanceFieldSim {
  const total = n * n;
  const heights = new Float32Array(total);
  const energy = new Float32Array(total);
  const impulse = new Float32Array(total);
  const ripPos = new Float32Array(total);
  const ripVel = new Float32Array(total);
  const ripNext = new Float32Array(total);

  const half = (n - 1) * 0.5;
  const { physics } = RESONANCE_CONFIG;
  const spacing = customSpacing ?? RESONANCE_CONFIG.spacing;

  const evaluateBase = (
    gx: number,
    gz: number,
    t: number,
    mode: ResonanceMode,
  ): number => {
    const x = gx - half;
    const z = gz - half;
    const r = Math.hypot(x, z);

    if (mode === 'spiral') {
      const ang = Math.atan2(z, x);
      const w1 = Math.sin(r * 0.68 - t * 1.65 + ang * 2.0);
      const w2 = Math.cos(r * 0.32 + t * 0.9 - ang);
      return 0.5 + 0.3 * w1 + 0.16 * w2;
    }

    if (mode === 'pulse') {
      const ring = Math.sin(r * 0.85 - t * 2.05) * Math.exp(-r * 0.045);
      const breath = Math.cos(x * 0.28 + t * 0.7) * Math.sin(z * 0.28 - t * 0.6);
      return 0.46 + 0.38 * ring + 0.12 * breath;
    }

    // Default 'wave' — sculpted diagonal gallery interference wave
    const d1 = x * 0.34 + z * 0.26;
    const d2 = x * 0.18 - z * 0.36;
    const w1 = Math.sin(d1 - t * 1.35);
    const w2 = Math.sin(d2 + t * 0.92);
    const radial = Math.cos(r * 0.42 - t * 0.82) * 0.26;
    return 0.47 + 0.24 * w1 + 0.16 * w2 + radial;
  };

  const disturbGrid = (
    gx: number,
    gz: number,
    strength: number,
    radiusCells = 2.4,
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
        const falloff = Math.exp(-d2 / (r2 * 0.38));
        const idx = z * n + x;
        ripVel[idx] = Math.max(
          -6,
          Math.min(6, ripVel[idx] + strength * 4.2 * falloff),
        );
        if (strength >= 0.7) {
          impulse[idx] = Math.min(1, impulse[idx] + falloff * 0.95);
        }
      }
    }
  };

  const disturbWorld = (
    wx: number,
    wz: number,
    strength: number,
    radiusCells = 2.4,
  ) => {
    const gx = wx / spacing + half;
    const gz = wz / spacing + half;
    if (gx < -1.5 || gx > n + 0.5 || gz < -1.5 || gz > n + 0.5) return;
    disturbGrid(gx, gz, strength, radiusCells);
  };

  const step = (timeSec: number, deltaSec: number, mode: ResonanceMode) => {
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
          const force = (avg - ripPos[i]) * k * (1 + spread) - ripPos[i] * k * 0.42;
          ripVel[i] = (ripVel[i] + force * dt) * damp;
          ripNext[i] = Math.max(
            -physics.maxRipple,
            Math.min(physics.maxRipple, ripPos[i] + ripVel[i] * dt),
          );
          impulse[i] = Math.max(0, impulse[i] - dt * 1.1);
        }
      }
      ripPos.set(ripNext);
    }

    for (let z = 0; z < n; z += 1) {
      const zOff = z * n;
      for (let x = 0; x < n; x += 1) {
        const i = zOff + x;
        const base = evaluateBase(x, z, timeSec, mode);
        const rawH = base + ripPos[i] * 0.62;
        const h = rawH < 0.02 ? 0.02 : rawH > 1 ? 1 : rawH;
        heights[i] = h;
        const ripBoost = Math.min(0.42, Math.abs(ripPos[i]) * 0.75);
        const e = Math.min(1, Math.max(0, (h - 0.14) / 0.8 + ripBoost));
        energy[i] = e;
      }
    }
  };

  // Seed a rich sculptural hero pose right on frame 0
  step(1.35, 0, RESONANCE_CONFIG.defaultMode);

  return {
    count: n,
    total,
    heights,
    energy,
    impulse,
    step,
    disturbGrid,
    disturbWorld,
    resetRipples: () => {
      ripPos.fill(0);
      ripVel.fill(0);
      ripNext.fill(0);
      impulse.fill(0);
    },
  };
}
