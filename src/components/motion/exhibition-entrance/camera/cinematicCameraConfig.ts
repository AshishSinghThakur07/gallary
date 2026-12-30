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
 * Time-based centripetal Catmull-Rom camera trajectory across the 12.00s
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
  // Travel above the front fascia, then stay in the open centre aisle
  // facing the pickup tray and the inward-facing board in booth D.
  {
    t: 0.239,
    label: 'Scene 03 — Clear the front row',
    position: [0.3, 4.7, 3.0],
    target: [-1.8, 1.25, 1.06],
    fov: 38,
  },
  {
    t: 0.32,
    label: 'Scene 04 — CPU pickup',
    position: [0.1, 2.12, 0.04],
    target: [-1.55, 1.1, 0.85],
    fov: 32,
  },
  {
    t: 0.383,
    label: 'Scene 04 — Gripper contact',
    position: [-0.28, 1.88, -0.22],
    target: [-1.55, 1.04, 0.85],
    fov: 30,
  },
  {
    t: 0.446,
    label: 'Scene 05 — Track the lift',
    position: [-1.32, 2.52, -0.88],
    target: [-1.6, 1.42, 0.88],
    fov: 37,
  },
  {
    t: 0.495,
    label: 'Scene 05 — Transfer across the aisle',
    position: [-2.85, 3.1, -0.86],
    target: [-2.55, 1.62, 1.6],
    fov: 43,
  },
  {
    t: 0.55,
    label: 'Scene 06 — Approach the socket',
    position: [-3.92, 2.25, 0.28],
    target: [-3.6, 1.37, 2.28],
    fov: 33,
  },
  {
    t: 0.61,
    label: 'Scene 06 — PCB placement',
    position: [-3.95, 1.91, 0.72],
    target: [-3.6, 1.22, 2.28],
    fov: 30,
  },
  {
    t: 0.65,
    label: 'Scene 06 — Release',
    position: [-3.81, 2.12, 0.46],
    target: [-3.6, 1.27, 2.28],
    fov: 34,
  },
  {
    t: 0.71,
    label: 'Scene 07 — Rise above the canopy',
    position: [-1.62, 5.45, 1.3],
    target: [-2.14, 1.16, 1.54],
    fov: 41,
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
  portraitNarrowDistanceScale: 1.85,
  portraitAspectScaleFactor: 1.04,
  portraitMaxDistanceScale: 2.35,
  portraitFovBoostDeg: 8,
  maxMobileFovDeg: 58,
} as const;
