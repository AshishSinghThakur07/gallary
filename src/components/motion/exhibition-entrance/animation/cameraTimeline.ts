import gsap from 'gsap';
import * as THREE from 'three';
import {
  CAMERA_SHOT_MAP,
  CAMERA_SHOTS,
  CAMERA_TRAVEL_SCALE,
  type CameraShotId,
} from '../config/cameraPaths';
import type { RenderingQualityTier } from '../types/entrance.types';
import type { CameraFitResult } from '../utils/cameraFit';

export interface CameraTimelineOptions {
  /** Getter returning the active R3F camera (keeps React Compiler happy). */
  readonly getCamera: () => THREE.Camera;
  /** Returns responsive base orthographic zoom for current viewport size. */
  readonly getBaseZoom: () => number;
  /** Optional AN-14 responsive fit getter supplying target Y bias & travel scaling. */
  readonly getFit?: () => CameraFitResult;
  /** Active rendering quality tier. */
  readonly tier: RenderingQualityTier;
  /** True on narrow portrait viewports to restrain zoom/pan aggressiveness. */
  readonly isCompactViewport?: boolean;
  /** Invalidates demand-driven R3F renderer after camera update. */
  readonly invalidate?: () => void;
}

export interface CameraAnimationController {
  /** Child GSAP timeline plugged straight into MasterEntranceTimeline `cameraSlot`. */
  readonly timeline: gsap.core.Timeline;
  reset: () => void;
  applyShot: (shotId: CameraShotId) => void;
  /** Re-applies zoom & vertical safe-area bias mid-playback on resize/orientation change. */
  refreshFraming: () => void;
  completeImmediately: () => void;
  destroy: () => void;
}

/**
 * Builds the continuous 0.00–4.00s orthographic camera choreography timeline
 * plugged directly into AN-10's `cameraSlot`. Supports live resize/orientation
 * framing updates without restarting playback or rebuilding the renderer.
 */
export function createCameraTimeline(
  options: CameraTimelineOptions,
): CameraAnimationController {
  const initialFit = options.getFit?.();
  const baseTravel =
    CAMERA_TRAVEL_SCALE[options.tier] *
    (initialFit ? initialFit.travelMultiplier : options.isCompactViewport ? 0.55 : 1);
  const startShot = CAMERA_SHOTS[0];

  const blendShot = (shot: (typeof CAMERA_SHOTS)[number], travel = baseTravel) => ({
    px: startShot.position[0] + (shot.position[0] - startShot.position[0]) * travel,
    py: startShot.position[1] + (shot.position[1] - startShot.position[1]) * travel,
    pz: startShot.position[2] + (shot.position[2] - startShot.position[2]) * travel,
    tx: startShot.target[0] + (shot.target[0] - startShot.target[0]) * travel,
    ty: startShot.target[1] + (shot.target[1] - startShot.target[1]) * travel,
    tz: startShot.target[2] + (shot.target[2] - startShot.target[2]) * travel,
    zm: startShot.zoomMultiplier + (shot.zoomMultiplier - startShot.zoomMultiplier) * travel,
  });

  const rigState = {
    px: startShot.position[0],
    py: startShot.position[1],
    pz: startShot.position[2],
    tx: startShot.target[0],
    ty: startShot.target[1],
    tz: startShot.target[2],
    zm: startShot.zoomMultiplier,
  };

  const applyToCamera = () => {
    const cam = options.getCamera();
    const fit = options.getFit?.();
    const biasY = fit?.targetBiasY ?? 0;

    cam.position.set(rigState.px, rigState.py, rigState.pz);
    cam.lookAt(rigState.tx, rigState.ty + biasY, rigState.tz);

    if (cam instanceof THREE.OrthographicCamera) {
      cam.near = -20;
      cam.far = 90;
      cam.zoom = (fit ? fit.zoom : options.getBaseZoom()) * rigState.zm;
      cam.updateProjectionMatrix();
    } else if (cam instanceof THREE.PerspectiveCamera) {
      cam.near = 0.25;
      cam.far = 90;
      cam.updateProjectionMatrix();
    }

    options.invalidate?.();
  };

  // Master-composed child timeline (NOT paused; controlled strictly by MasterEntranceTimeline)
  const tl = gsap.timeline({
    onUpdate: applyToCamera,
  });

  for (let i = 1; i < CAMERA_SHOTS.length; i += 1) {
    const shot = CAMERA_SHOTS[i];
    const dest = blendShot(shot);
    const dur = Math.max(0.05, shot.endSec - shot.startSec);
    tl.to(
      rigState,
      {
        ...dest,
        duration: dur,
        ease: shot.ease,
      },
      shot.startSec,
    );
  }

  return {
    timeline: tl,
    reset: () => {
      Object.assign(rigState, blendShot(startShot));
      applyToCamera();
    },
    applyShot: (shotId) => {
      const shot = CAMERA_SHOT_MAP[shotId];
      Object.assign(rigState, {
        px: shot.position[0],
        py: shot.position[1],
        pz: shot.position[2],
        tx: shot.target[0],
        ty: shot.target[1],
        tz: shot.target[2],
        zm: shot.zoomMultiplier,
      });
      applyToCamera();
    },
    refreshFraming: () => {
      applyToCamera();
    },
    completeImmediately: () => {
      Object.assign(rigState, blendShot(CAMERA_SHOTS[CAMERA_SHOTS.length - 1]));
      applyToCamera();
    },
    destroy: () => {
      tl.kill();
    },
  };
}
