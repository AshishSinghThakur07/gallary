import type { RenderingQualityTier } from '../types/entrance.types';
import type { Vec3 } from '../types/scene.types';

export type CameraShotId =
  | 'establishing'
  | 'construction'
  | 'roboticFocus'
  | 'heroReveal'
  | 'entranceApproach';

export interface CameraShotSpec {
  readonly id: CameraShotId;
  readonly label: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly position: Vec3;
  readonly target: Vec3;
  /** Multiplier applied atop responsive `computeIsometricOrthoZoom()`. */
  readonly zoomMultiplier: number;
  readonly ease: string;
}

/**
 * Five coordinated compositions forming ONE continuous orthographic camera path
 * over the full 0.00–4.00s cinematic sequence (no hard cuts, no camera roll,
 * no projection jumps).
 *
 * Notice:
 * - Shot 04 holds balanced negative space above the model for AN-12 branding.
 * - Shot 05 stays strictly outside the Entrance Gateway (z = 11.4 vs z = 5.04).
 */
export const CAMERA_SHOTS: readonly CameraShotSpec[] = [
  {
    id: 'establishing',
    label: 'Establishing Blueprint',
    startSec: 0.0,
    endSec: 0.5,
    position: [13.8, 10.6, 14.0],
    target: [0, 0.35, 0],
    zoomMultiplier: 0.96,
    ease: 'sine.inOut',
  },
  {
    id: 'construction',
    label: 'Construction Observation',
    startSec: 0.5,
    endSec: 1.8,
    position: [11.8, 9.2, 12.6],
    target: [0, 0.85, -0.2],
    zoomMultiplier: 1.04,
    ease: 'power2.inOut',
  },
  {
    id: 'roboticFocus',
    label: 'Robotic Activity Focus',
    startSec: 1.8,
    endSec: 2.7,
    position: [8.4, 7.2, 10.8],
    target: [-1.45, 0.92, 1.05],
    zoomMultiplier: 1.18,
    ease: 'power2.inOut',
  },
  {
    id: 'heroReveal',
    label: 'Exhibition Hero & Branding',
    startSec: 2.7,
    endSec: 3.5,
    position: [10.6, 8.2, 12.2],
    target: [0, 1.12, 0.15],
    zoomMultiplier: 1.02,
    ease: 'power2.out',
  },
  {
    id: 'entranceApproach',
    label: 'Forward Entrance Approach',
    startSec: 3.5,
    endSec: 4.0,
    position: [1.8, 3.8, 11.4],
    target: [0, 1.25, 4.2],
    zoomMultiplier: 1.62,
    ease: 'power3.inOut',
  },
] as const;

export const CAMERA_SHOT_MAP: Readonly<Record<CameraShotId, CameraShotSpec>> = {
  establishing: CAMERA_SHOTS[0],
  construction: CAMERA_SHOTS[1],
  roboticFocus: CAMERA_SHOTS[2],
  heroReveal: CAMERA_SHOTS[3],
  entranceApproach: CAMERA_SHOTS[4],
} as const;

/**
 * Scales camera travel subtly by rendering quality profile so lower-tier or
 * narrow mobile devices stay comfortable without cropping.
 */
export const CAMERA_TRAVEL_SCALE: Readonly<Record<RenderingQualityTier, number>> = {
  HIGH: 1.0,
  BALANCED: 0.9,
  LOW: 0.45,
  SVG: 0,
  STATIC: 0,
} as const;

/** Handoff endpoint exposed to AN-13 Homepage Transition. */
export const CAMERA_TRANSITION_HANDOFF = {
  endpointPosition: CAMERA_SHOT_MAP.entranceApproach.position,
  endpointTarget: CAMERA_SHOT_MAP.entranceApproach.target,
  endpointZoomMultiplier: CAMERA_SHOT_MAP.entranceApproach.zoomMultiplier,
  brandingHoldStartSec: CAMERA_SHOT_MAP.heroReveal.startSec,
  brandingHoldEndSec: CAMERA_SHOT_MAP.heroReveal.endSec,
} as const;
