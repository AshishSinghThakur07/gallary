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

/**
 * Evaluates piecewise-linear FOV across authored camera waypoints so focal-length
 * shifts feel smooth and physically motivated (no artificial digital scaling).
 */
function sampleFov(t: number): number {
  const pts = CINEMATIC_CAMERA_WAYPOINTS;
  if (t <= pts[0].t) return pts[0].fov;
  const last = pts[pts.length - 1];
  if (t >= last.t) return last.fov;

  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t >= a.t && t <= b.t) {
      const u = (t - a.t) / Math.max(0.0001, b.t - a.t);
      const smooth = u * u * (3 - 2 * u); // smoothstep
      return a.fov + (b.fov - a.fov) * smooth;
    }
  }
  return last.fov;
}

/**
 * Physical perspective spline camera rig driving the 10.00-second ABB/Apple-style
 * dolly-in, close-up CPU pickup tracking, PCB placement shot, and wide exhibition reveal.
 *
 * Uses centripetal Catmull-Rom curves (zero overshoot, zero camera roll, zero
 * per-frame allocations) plus dedicated portrait mobile pull-back & FOV compensation.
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
      curves.posCurve.getPoint(p, scratchPos);
      curves.tgtCurve.getPoint(p, scratchTgt);

      const w = Math.max(1, sizeRef.current.width);
      const h = Math.max(1, sizeRef.current.height);
      const aspect = w / h;

      // Dedicated portrait mobile framing (pull camera back & widen FOV slightly)
      let fov = sampleFov(p);
      if (aspect < 0.85) {
        const distScale =
          w < 380
            ? CINEMATIC_CAMERA_LIMITS.portraitNarrowDistanceScale
            : CINEMATIC_CAMERA_LIMITS.portraitDistanceScale;
        scratchOffset
          .subVectors(scratchPos, scratchTgt)
          .multiplyScalar(distScale);
        scratchPos.addVectors(scratchTgt, scratchOffset);
        // Protect upper RRGI EXHIBITION 2026 branding band on tall phones
        scratchTgt.y += 0.28;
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
