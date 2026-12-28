/**
 * Universal Motion Realism Engine — Centralized Motion Profiles & Pure Math.
 * Zero allocations, zero React state, frame-rate independent analytical curves
 * tailored to physical mass, inertia, and mechanical purpose across all seven
 * RRGI EXHIBITION 2026 engineering illustrations and connected overview.
 */

export type MotionProfileId =
  | 'precision-assembly'
  | 'heavy-industrial'
  | 'continuous-rotation'
  | 'mechanical-transmission'
  | 'robotic-manipulation'
  | 'organic-motion'
  | 'environmental-motion'
  | 'electrical-visualization'
  | 'vehicle-motion'
  | 'cinematic-camera';

export interface MotionProfileSpec {
  readonly id: MotionProfileId;
  readonly label: string;
  readonly massClass: 'light' | 'medium' | 'heavy' | 'conceptual';
  readonly dampingLambda: number;
  readonly description: string;
}

export const MOTION_PROFILES: Readonly<Record<MotionProfileId, MotionProfileSpec>> = {
  'precision-assembly': {
    id: 'precision-assembly',
    label: 'Precision Assembly',
    massClass: 'light',
    dampingLambda: 7.5,
    description: 'C2 quintic alignment with crisp zero-velocity seating for CPU, PCB & optical parts.',
  },
  'heavy-industrial': {
    id: 'heavy-industrial',
    label: 'Heavy Industrial',
    massClass: 'heavy',
    dampingLambda: 3.6,
    description: 'Gradual torque buildup and strong braking inertia for concrete pylons, decks & foundations.',
  },
  'continuous-rotation': {
    id: 'continuous-rotation',
    label: 'Continuous Rotation',
    massClass: 'heavy',
    dampingLambda: 2.8,
    description: 'Momentum-preserving angular motion preventing dead stops at loop boundaries.',
  },
  'mechanical-transmission': {
    id: 'mechanical-transmission',
    label: 'Mechanical Transmission',
    massClass: 'medium',
    dampingLambda: 5.0,
    description: 'Mathematically linked slider-crank, camshaft (1:2) and involute spur gear ratios.',
  },
  'robotic-manipulation': {
    id: 'robotic-manipulation',
    label: 'Robotic Manipulation',
    massClass: 'medium',
    dampingLambda: 6.2,
    description: 'C2 servo S-curve joint coordination with exact TCP attachment and flush jaw contact.',
  },
  'organic-motion': {
    id: 'organic-motion',
    label: 'Organic Motion',
    massClass: 'light',
    dampingLambda: 3.2,
    description: 'Gentle sinusoidal breathing and steady molecular rotation without jitter.',
  },
  'environmental-motion': {
    id: 'environmental-motion',
    label: 'Environmental Motion',
    massClass: 'conceptual',
    dampingLambda: 2.4,
    description: 'Subtle continuous dual-sine river ripple and natural breeze oscillation.',
  },
  'electrical-visualization': {
    id: 'electrical-visualization',
    label: 'Electrical Visualization',
    massClass: 'conceptual',
    dampingLambda: 9.0,
    description: 'Clean causal signal pulse propagation strictly following routed hardware traces.',
  },
  'vehicle-motion': {
    id: 'vehicle-motion',
    label: 'Vehicle Motion',
    massClass: 'medium',
    dampingLambda: 4.5,
    description: 'Acceleration, steady cruise, braking ramp and exact rolling wheel angular coupling.',
  },
  'cinematic-camera': {
    id: 'cinematic-camera',
    label: 'Cinematic Camera',
    massClass: 'heavy',
    dampingLambda: 4.8,
    description: 'Frame-rate-independent exponentially damped dolly, parallax & quaternion orientation.',
  },
} as const;

export function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/**
 * C2-continuous quintic smootherstep (Perlin):
 * Zero velocity AND zero acceleration at both u=0 and u=1 — eliminates
 * mechanical snap & robotic kink discontinuities on precision and heavy assemblies.
 */
export function smootherstep01(x: number): number {
  const u = clamp01(x);
  return u * u * u * (u * (u * 6 - 15) + 10);
}

/**
 * Heavy-inertia S-curve blending smootherstep with a gentle sinusoidal tail
 * for multi-ton structural elements (concrete pylons, bridge decks, pile caps).
 */
export function heavyEase01(x: number): number {
  const u = clamp01(x);
  const q = smootherstep01(u);
  const s = 0.5 - 0.5 * Math.cos(Math.PI * u);
  return q * 0.72 + s * 0.28;
}

/**
 * Frame-rate-independent exponential critical damping factor.
 * Guarantees mathematically identical smoothing across 30, 60, 90, 120 & 240 FPS.
 */
export function expDampFactor(lambda: number, deltaSec: number): number {
  const dt = Math.max(0, Math.min(0.05, deltaSec));
  return 1 - Math.exp(-lambda * dt);
}

/**
 * Exact rolling wheel rotation angle derived strictly from linear distance
 * traveled and physical wheel radius (prevents sliding wheels).
 */
export function rollingWheelAngle(distanceTraveled: number, wheelRadius: number): number {
  return -distanceTraveled / Math.max(0.001, wheelRadius);
}

/**
 * Acceleration -> Cruise -> Braking normalized position curve (exact 0..1,
 * zero start/end velocity, steady momentum across middle segment).
 */
export function cruiseVelocityCurve01(uRaw: number, accelFrac = 0.16): number {
  const u = clamp01(uRaw);
  const a = Math.max(0.02, Math.min(0.45, accelFrac));
  const vMax = 1 / (1 - a);
  if (u < a) {
    const k = u / a;
    return vMax * a * 0.5 * (k - Math.sin(k * Math.PI) / Math.PI);
  }
  if (u <= 1 - a) {
    return 0.5 * a * vMax + (u - a) * vMax;
  }
  const k = (1 - u) / a;
  return 1 - vMax * a * 0.5 * (k - Math.sin(k * Math.PI) / Math.PI);
}

/**
 * Momentum-preserving continuous forward angular progression:
 * Completes an EXACT integer number of revolutions across periodSec (0 mod 2π)
 * while maintaining minimum cruising inertia (never dead-stopping mid-loop).
 */
export function inertiaRotorAngle(
  timeSec: number,
  periodSec: number,
  totalTurns: number,
  minSpeedRatio = 0.62,
): number {
  const u = clamp01(timeSec / Math.max(0.001, periodSec));
  const m = Math.max(0, Math.min(1, minSpeedRatio));
  const breezeMod = (1 - m) * (Math.sin(u * Math.PI * 2) / (Math.PI * 2));
  return totalTurns * Math.PI * 2 * (u - breezeMod);
}

/**
 * Causal motor spin-up integral for cooling fans:
 * Low idle spin -> torque ramp during active load -> smooth coast settle,
 * totaling EXACT integer revolutions at periodSec for 0.00e+0 loop continuity.
 */
export function motorFanAngle(timeSec: number, periodSec: number, totalTurns = 8): number {
  const u = clamp01(timeSec / Math.max(0.001, periodSec));
  // Smooth symmetric bump integral normalized strictly 0 -> 1
  const shaped = u - (0.36 / (Math.PI * 2)) * Math.sin(u * Math.PI * 2);
  return -totalTurns * Math.PI * 2 * shaped;
}
