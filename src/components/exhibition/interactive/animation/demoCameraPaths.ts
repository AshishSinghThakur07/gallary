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
    { t: 6.6, localPos: [-0.45, 1.72, 3.3], localTarget: [0.22, 1.12, -0.08], fov: 38 },
    { t: 8.0, localPos: [-0.85, 1.96, 4.48], localTarget: [0.0, 1.04, -0.04], fov: 39 },
  ],
  'civil-engineering': [
    { t: 0.0, localPos: [0.72, 1.84, 4.5], localTarget: [0.0, 0.98, -0.04], fov: 39 },
    { t: 1.3, localPos: [0.42, 1.48, 2.75], localTarget: [-0.05, 0.9, 0.06], fov: 35 },
    { t: 4.0, localPos: [0.25, 1.52, 2.48], localTarget: [-0.06, 0.98, 0.06], fov: 34 },
    { t: 5.4, localPos: [0.08, 1.46, 2.35], localTarget: [-0.06, 0.96, 0.06], fov: 33 },
    { t: 6.8, localPos: [0.68, 1.58, 2.95], localTarget: [0.25, 0.94, -0.05], fov: 36 },
    { t: 9.0, localPos: [0.72, 1.84, 4.5], localTarget: [0.0, 0.98, -0.04], fov: 39 },
  ],
  'biotechnology-healthcare': [
    { t: 0.0, localPos: [-0.72, 1.84, 4.5], localTarget: [0.0, 0.98, -0.04], fov: 39 },
    { t: 1.2, localPos: [-0.62, 1.5, 2.38], localTarget: [-0.36, 0.98, 0.08], fov: 33 },
    { t: 3.4, localPos: [-0.46, 1.48, 2.28], localTarget: [-0.24, 1.0, 0.06], fov: 33 },
    { t: 4.5, localPos: [0.25, 1.52, 2.42], localTarget: [0.22, 1.04, 0.05], fov: 33 },
    { t: 6.8, localPos: [0.2, 1.54, 2.55], localTarget: [0.18, 1.02, 0.04], fov: 34 },
    { t: 8.0, localPos: [-0.72, 1.84, 4.5], localTarget: [0.0, 0.98, -0.04], fov: 39 },
  ],
  'energy-sustainability': [
    { t: 0.0, localPos: [0.85, 1.98, 4.55], localTarget: [0.0, 1.06, -0.05], fov: 39 },
    { t: 1.3, localPos: [-0.15, 1.82, 3.05], localTarget: [-0.62, 1.18, -0.18], fov: 37 },
    { t: 2.6, localPos: [0.18, 1.52, 2.42], localTarget: [0.08, 0.95, 0.06], fov: 34 },
    { t: 4.5, localPos: [0.42, 1.58, 2.85], localTarget: [0.25, 0.92, 0.06], fov: 36 },
    { t: 6.5, localPos: [0.95, 1.54, 2.65], localTarget: [0.72, 0.78, 0.14], fov: 35 },
    { t: 9.0, localPos: [0.85, 1.98, 4.55], localTarget: [0.0, 1.06, -0.05], fov: 39 },
  ],
};

export function evaluateDemoCamera(
  theme: ExhibitionTheme,
  tSec: number,
): EvaluatedDemoCamera {
  const frames = DEMO_CAMERA_KEYFRAMES[theme.id];
  const clamped = Math.max(0, Math.min(theme.demonstration.duration, tSec));

  let a = frames[0];
  let b = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i += 1) {
    if (clamped >= frames[i].t && clamped <= frames[i + 1].t) {
      a = frames[i];
      b = frames[i + 1];
      break;
    }
  }

  const u = easeInOutCubic(range01(clamped, a.t, b.t));
  const localPos = lerpVec3(a.localPos, b.localPos, u);
  const localTarget = lerpVec3(a.localTarget, b.localTarget, u);
  const fov = lerp(a.fov, b.fov, u);

  return {
    position: localToWorld(localPos, theme.transform.position, theme.transform.rotation[1]),
    target: localToWorld(localTarget, theme.transform.position, theme.transform.rotation[1]),
    fov,
  };
}
