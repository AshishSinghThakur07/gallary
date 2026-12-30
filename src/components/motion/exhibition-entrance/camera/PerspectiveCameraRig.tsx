import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { MASTER_TIMELINE_CONFIG } from '../config/timelineConfig';
import {
  CINEMATIC_CAMERA_LIMITS,
  CINEMATIC_CAMERA_WAYPOINTS,
} from './cinematicCameraConfig';

export interface PerspectiveCameraHandle {
  readonly timeline: gsap.core.Timeline;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
}

export interface PerspectiveCameraRigProps {
  /** Exposes child GSAP timeline plugged straight into MasterEntranceTimeline `cameraSlot`. */
  onControllerReady?: (handle: PerspectiveCameraHandle) => void;
}

// Three.js assigns equal time to every curve segment. Map the authored
// timestamps onto that curve so movement and lens changes match the arm.
function sampleShot(t: number) {
  const points = CINEMATIC_CAMERA_WAYPOINTS;
  const last = points.length - 1;
  const clampedT = Math.max(points[0].t, Math.min(points[last].t, t));
  let i = 0;
  while (i < last - 1 && clampedT > points[i + 1].t) i++;
  const a = points[i];
  const b = points[i + 1];
  const span = Math.max(1e-6, b.t - a.t);
  const u = Math.max(0, Math.min(1, (clampedT - a.t) / span));
  return {
    progress: (i + u) / last,
    fov: a.fov + (b.fov - a.fov) * u * u * (3 - 2 * u),
  };
}

/**
 * Physical perspective spline camera rig driving the 12-second
 * dolly-in, close-up CPU pickup tracking, PCB placement shot, and wide exhibition reveal.
 *
 * Uses centripetal Catmull-Rom curves (stable horizon) plus dedicated portrait mobile pull-back & FOV compensation.
 */
export function PerspectiveCameraRig({
  onControllerReady,
}: PerspectiveCameraRigProps) {
  const { get, size, invalidate } = useThree();
  const sizeRef = useRef(size);
  const readyCbRef = useRef(onControllerReady);
  const progressRef = useRef(0);

  useEffect(() => {
    sizeRef.current = size;
    readyCbRef.current = onControllerReady;
  });

  const curves = useMemo(() => {
    const posPoints = CINEMATIC_CAMERA_WAYPOINTS.map(
      (w) => new THREE.Vector3(w.position[0], w.position[1], w.position[2]),
    );
    const tgtPoints = CINEMATIC_CAMERA_WAYPOINTS.map(
      (w) => new THREE.Vector3(w.target[0], w.target[1], w.target[2]),
    );
    const posCurve = new THREE.CatmullRomCurve3(posPoints, false, 'centripetal', 0.5);
    const tgtCurve = new THREE.CatmullRomCurve3(tgtPoints, false, 'centripetal', 0.5);

    return { posCurve, tgtCurve };
  }, []);

  useEffect(() => {
    const proxy = { p: 0 };
    const scratchPos = new THREE.Vector3();
    const scratchTgt = new THREE.Vector3();
    const scratchOffset = new THREE.Vector3();

    const applyAt = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP));
      progressRef.current = p;

      const cam = get().camera;
      const shot = sampleShot(p);
      curves.posCurve.getPoint(shot.progress, scratchPos);
      curves.tgtCurve.getPoint(shot.progress, scratchTgt);

      const w = Math.max(1, sizeRef.current.width);
      const h = Math.max(1, sizeRef.current.height);
      const aspect = w / h;

      // Dedicated portrait mobile framing (aspect-scaled pull-back & FOV compensation)
      let fov = shot.fov;
      if (aspect < 0.85) {
        const aspectScale =
          CINEMATIC_CAMERA_LIMITS.portraitAspectScaleFactor / Math.max(0.4, aspect);
        const distScale = Math.min(
          CINEMATIC_CAMERA_LIMITS.portraitMaxDistanceScale,
          Math.max(CINEMATIC_CAMERA_LIMITS.portraitDistanceScale, aspectScale),
        );
        scratchOffset
          .subVectors(scratchPos, scratchTgt)
          .multiplyScalar(distScale);
        scratchPos.addVectors(scratchTgt, scratchOffset);
        // Protect upper RRGI TECHEXPO branding band on tall phones
        // Keep the focal point on the part through pickup and release.
        const wide = Math.min(1, Math.max(0, (Math.abs(p - 0.485) - 0.17) / 0.1));
        scratchTgt.y += 0.28 * wide;
        fov = Math.min(
          CINEMATIC_CAMERA_LIMITS.maxMobileFovDeg,
          fov + CINEMATIC_CAMERA_LIMITS.portraitFovBoostDeg,
        );
      }

      // Hard floor clearance guard
      if (scratchPos.y < CINEMATIC_CAMERA_LIMITS.minFloorY) {
        scratchPos.y = CINEMATIC_CAMERA_LIMITS.minFloorY;
      }

      cam.position.copy(scratchPos);
      cam.up.set(0, 1, 0);
      cam.lookAt(scratchTgt);

      if (cam instanceof THREE.PerspectiveCamera) {
        cam.fov = fov;
        cam.near = CINEMATIC_CAMERA_LIMITS.near;
        cam.far = CINEMATIC_CAMERA_LIMITS.far;
        cam.updateProjectionMatrix();
      }
      invalidate();
    };

    // Place camera cleanly at frame 0 immediately on mount
    applyAt(0);

    const tl = gsap.timeline({
      onUpdate: () => applyAt(proxy.p),
    });

    tl.to(proxy, {
      p: 1,
      duration: MASTER_TIMELINE_CONFIG.totalDurationSec,
      ease: 'none',
    });

    readyCbRef.current?.({
      timeline: tl,
      reset: () => {
        proxy.p = 0;
        applyAt(0);
      },
      seek: (normalizedProgress) => {
        proxy.p = Math.max(0, Math.min(1, normalizedProgress));
        applyAt(proxy.p);
      },
      completeImmediately: () => {
        proxy.p = 1;
        applyAt(1);
      },
    });

    return () => {
      tl.kill();
    };
  }, [get, curves, invalidate]);

  // Reframe cleanly mid-playback on resize/orientation change without restarting
  useEffect(() => {
    const cam = get().camera;
    if (cam instanceof THREE.PerspectiveCamera) {
      cam.aspect = Math.max(1, size.width) / Math.max(1, size.height);
      cam.updateProjectionMatrix();
      invalidate();
    }
  }, [get, size.width, size.height, invalidate]);

  return null;
}
