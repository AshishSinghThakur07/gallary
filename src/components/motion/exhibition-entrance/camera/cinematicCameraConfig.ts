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
    position: [-1.35, 2.08, 3.45],
    target: [-3.55, 1.14, 2.28],
    fov: 31,
  },
  {
    t: 0.65,
    label: 'Scene 06 — Placement Settle',
    position: [-1.25, 2.68, 3.95],
    target: [-3.35, 1.18, 2.22],
    fov: 34,
  },
  {
    t: 0.767,
    label: 'Scene 07 — Exhibition Exploration Glide',
    position: [3.2, 4.2, 9.4],
    target: [0.0, 1.4, -0.2],
    fov: 40,
  },
  {
    t: 0.867,
    label: 'Scene 08 — Centered Zoom-Out Reveal',
    position: [7.8, 5.7, 15.6],
    target: [0.0, 1.35, 0.5],
    fov: 40,
  },
  {
    t: 0.95,
    label: 'Scene 09 — Final Brand Appreciation Hold',
    position: [7.4, 5.4, 15.0],
    target: [0.0, 1.35, 0.65],
    fov: 40,
  },
  {
    t: 1.0,
    label: 'Scene 10 — Seamless Gateway Handoff',
    position: [5.4, 4.1, 12.6],
    target: [0.0, 1.25, 1.8],
    fov: 39,
  },
] as const;

export const CINEMATIC_CAMERA_LIMITS = {
  near: 0.2,
  far: 120,
  minFloorY: 1.2,
  portraitDistanceScale: 1.38,
  portraitNarrowDistanceScale: 1.52,
  portraitFovBoostDeg: 6,
  maxMobileFovDeg: 56,
} as const;
