import type { Vec3 } from '../types/scene.types';

export interface CinematicCameraWaypoint {
  /** Exact normalized time in the 10.00s master sequence (0.00..1.00). */
  readonly t: number;
  readonly label: string;
  readonly position: Vec3;
  readonly target: Vec3;
  /** Physical perspective focal-length FOV (degrees). */
  readonly fov: number;
}

/**
 * 11-waypoint centripetal Catmull-Rom camera trajectory across the 10.00s
 * industrial robotics commercial sequence.
 *
 * Shot map:
 *   0.00–0.90s  Establishing wide shot (46°)
 *   0.90–2.00s  Smooth dolly-in toward robotic workstation (43° → 35°)
 *   2.00–3.25s  Medium close-up of CPU grip & symmetrical clamp (30°)
 *   3.25–5.20s  Restrained tracking arc during lift & servo transfer (34° → 37°)
 *   5.20–6.65s  Precision PCB placement close-up on Booth D (32° → 34°)
 *   6.65–8.15s  Smooth dolly-out revealing full exhibition hall (45°)
 *   8.15–9.40s  Balanced hero framing with upper branding safe zone (45° → 44°)
 *   9.40–10.00s Controlled forward settle into gateway transition (42°)
 */
export const CINEMATIC_CAMERA_WAYPOINTS: readonly CinematicCameraWaypoint[] = [
  {
    t: 0.0,
    label: 'Scene 01 — Establishing Wide',
    position: [10.6, 6.4, 12.8],
    target: [-0.25, 0.95, 0.2],
    fov: 46,
  },
  {
    t: 0.09,
    label: 'Scene 01→02 — Start Dolly-In',
    position: [7.6, 5.1, 9.7],
    target: [-1.15, 1.02, 0.82],
    fov: 43,
  },
  {
    t: 0.2,
    label: 'Scene 02→03 — Elevated Approach',
    position: [0.55, 3.35, 4.45],
    target: [-1.9, 1.02, 1.0],
    fov: 35,
  },
  {
    t: 0.285,
    label: 'Scene 03 — CPU Grip Close-Up',
    position: [-1.62, 2.32, 3.25],
    target: [-1.62, 0.96, 0.9],
    fov: 31,
  },
  {
    t: 0.36,
    label: 'Scene 03→04 — Lift Follow',
    position: [-1.82, 2.58, 3.92],
    target: [-2.12, 1.24, 1.18],
    fov: 34,
  },
  {
    t: 0.47,
    label: 'Scene 04 — Transfer Tracking Arc',
    position: [-1.32, 2.54, 3.92],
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
