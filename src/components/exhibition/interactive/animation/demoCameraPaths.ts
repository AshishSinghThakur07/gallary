import type { ExhibitionTheme, ExhibitionThemeId, Vec3 } from '../types/exhibition.types';
import { easeInOutCubic, lerp, lerpVec3, localToWorld, range01 } from './demoMath';

export interface DemoCameraKeyframe {
  readonly t: number;
  /** Stall-local camera coordinates (front of stall is +Z). */
  readonly localPos: Vec3;
  /** Stall-local look-at coordinates. */
  readonly localTarget: Vec3;
  readonly fov: number;
}

export interface EvaluatedDemoCamera {
  readonly position: [number, number, number];
  readonly target: [number, number, number];
  readonly fov: number;
}

/**
 * Per-discipline choreographed camera shots defined strictly in stall-local space
 * (keeping local Z >= 1.95 so cameras always stay safely in front of every stall).
 */
export const DEMO_CAMERA_KEYFRAMES: Readonly<
  Record<ExhibitionThemeId, readonly DemoCameraKeyframe[]>
> = {
  'computing-ai': [
    { t: 0.0, localPos: [1.0, 2.08, 4.55], localTarget: [0.0, 1.08, -0.05], fov: 39 },
    { t: 1.2, localPos: [0.32, 1.66, 2.65], localTarget: [-0.05, 0.88, 0.06], fov: 35 },
    { t: 2.4, localPos: [0.18, 1.48, 2.15], localTarget: [0.02, 0.88, 0.08], fov: 32 },
    { t: 4.8, localPos: [0.18, 1.5, 2.2], localTarget: [0.02, 0.9, 0.08], fov: 32 },
    { t: 6.0, localPos: [0.72, 1.68, 3.15], localTarget: [0.15, 0.98, -0.06], fov: 36 },
    { t: 7.0, localPos: [0.88, 1.84, 3.75], localTarget: [0.04, 1.04, -0.05], fov: 38 },
    { t: 8.0, localPos: [1.02, 2.06, 4.5], localTarget: [0.0, 1.08, -0.05], fov: 39 },
  ],
  'robotics-mechatronics': [
    { t: 0.0, localPos: [0.95, 2.1, 4.6], localTarget: [0.0, 1.1, -0.05], fov: 39 },
    { t: 1.3, localPos: [0.72, 1.72, 2.9], localTarget: [0.15, 1.05, 0.06], fov: 36 },
    { t: 2.4, localPos: [0.82, 1.52, 2.28], localTarget: [0.38, 0.95, 0.14], fov: 33 },
    { t: 4.0, localPos: [0.78, 1.58, 2.42], localTarget: [0.32, 1.0, 0.12], fov: 34 },
    { t: 5.5, localPos: [0.85, 1.75, 2.95], localTarget: [0.22, 1.1, -0.02], fov: 37 },
    { t: 6.6, localPos: [1.18, 1.58, 2.38], localTarget: [0.68, 0.92, -0.18], fov: 33 },
    { t: 8.2, localPos: [1.1, 1.66, 2.7], localTarget: [0.45, 0.98, -0.08], fov: 35 },
    { t: 10.0, localPos: [0.96, 2.08, 4.55], localTarget: [0.0, 1.08, -0.05], fov: 39 },
  ],
  'mechanical-engineering': [
    { t: 0.0, localPos: [-0.96, 2.08, 4.55], localTarget: [0.0, 1.08, -0.05], fov: 39 },
    { t: 1.3, localPos: [-0.55, 1.64, 2.75], localTarget: [-0.15, 0.98, 0.05], fov: 35 },
    { t: 2.8, localPos: [-0.42, 1.6, 2.55], localTarget: [-0.18, 1.02, 0.04], fov: 34 },
    { t: 4.2, localPos: [-0.24, 1.48, 2.22], localTarget: [-0.22, 0.96, 0.06], fov: 32 },
    { t: 6.4, localPos: [-0.1, 1.5, 2.25], localTarget: [-0.12, 0.96, 0.05], fov: 32 },
    { t: 7.4, localPos: [0.85, 1.52, 2.35], localTarget: [0.82, 0.92, -0.12], fov: 33 },
    { t: 9.0, localPos: [-0.9, 2.06, 4.5], localTarget: [0.0, 1.08, -0.05], fov: 39 },
  ],
  'electronics-communication': [
    { t: 0.0, localPos: [-0.88, 1.98, 4.5], localTarget: [0.0, 1.04, -0.04], fov: 39 },
    { t: 1.2, localPos: [-0.28, 1.62, 2.35], localTarget: [-0.12, 0.92, 0.08], fov: 34 },
    { t: 3.4, localPos: [-0.18, 1.56, 2.08], localTarget: [-0.12, 0.92, 0.1], fov: 31 },
    { t: 5.2, localPos: [-0.1, 1.6, 2.45], localTarget: [0.1, 0.96, 0.04], fov: 35 },
