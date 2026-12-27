import type { Vec3 } from '../types/scene.types';

export interface CinematicCameraWaypoint {
  /** Exact normalized time in the 12.00s master sequence (0.00..1.00). */
  readonly t: number;
  readonly label: string;
  readonly position: Vec3;
  readonly target: Vec3;
  /** Physical perspective focal-length FOV (degrees). */
  readonly fov: number;
}

/**
 * 12-waypoint centripetal Catmull-Rom camera trajectory across the 12.00s
 * Premium Cinematic Entrance V3.
 *
 * Balances opening/closing shots symmetrically around world X = 0 so the entire
 * pavilion, entrance gate, and six stalls fill ~75–85% of the frame with calm
 * negative space and zero wide-angle distortion.
 */
export const CINEMATIC_CAMERA_WAYPOINTS: readonly CinematicCameraWaypoint[] = [
  {
    t: 0.0,
    label: 'Scene 01 — Studio Opening',
    position: [8.4, 6.2, 16.4],
    target: [0.0, 1.35, 0.35],
    fov: 40,
  },
  {
    t: 0.067,
    label: 'Scene 01→02 — Soft Settle',
    position: [7.9, 5.9, 15.6],
    target: [0.0, 1.38, 0.35],
    fov: 40,
  },
  {
    t: 0.167,
    label: 'Scene 02 — Centered Establishing Hold',
    position: [6.8, 5.3, 14.3],
    target: [0.0, 1.32, 0.55],
    fov: 39,
  },
  {
    t: 0.267,
    label: 'Scene 03 — Motorized Dolly Approach',
    position: [0.45, 3.35, 4.45],
    target: [-1.85, 1.0, 0.98],
    fov: 34,
  },
  {
    t: 0.35,
    label: 'Scene 04 — CPU Pickup Close-Up',
    position: [-1.62, 2.28, 3.25],
    target: [-1.62, 0.96, 0.9],
    fov: 30,
  },
  {
    t: 0.445,
    label: 'Scene 05 — Lift & Transfer Tracking',
    position: [-1.32, 2.52, 3.92],
    target: [-2.88, 1.28, 1.72],
    fov: 35,
  },
  {
    t: 0.555,
    label: 'Scene 06 — PCB Placement Close-Up',
    target: [-2.88, 1.28, 1.72],
    fov: 36,
  },
  {
    t: 0.585,
    label: 'Scene 05 — PCB Placement Close-Up',
    position: [-1.35, 2.08, 3.45],
    target: [-3.55, 1.14, 2.28],
    fov: 32,
  },
  {
    t: 0.665,
    label: 'Scene 05 — Release Settle',
    position: [-1.25, 2.68, 3.95],
    target: [-3.35, 1.18, 2.22],
    fov: 35,
  },
  {
    t: 0.815,
    label: 'Scene 06→07 — Exhibition Reveal',
    position: [8.8, 5.5, 11.5],
    target: [0.0, 1.48, 0.15],
    fov: 45,
  },
  {
    t: 0.94,
    label: 'Scene 07→08 — Brand Hold',
    position: [6.5, 4.2, 9.3],
    target: [0.0, 1.4, 1.0],
    fov: 44,
  },
  {
    t: 1.0,
    label: 'Scene 08 — Gateway Handoff',
    position: [3.2, 2.85, 7.65],
    target: [0.0, 1.25, 2.6],
    fov: 42,
  },
] as const;

export const CINEMATIC_CAMERA_LIMITS = {
  near: 0.2,
  far: 110,
  minFloorY: 1.2,
  portraitDistanceScale: 1.42,
  portraitNarrowDistanceScale: 1.56,
  portraitFovBoostDeg: 7,
  maxMobileFovDeg: 58,
} as const;