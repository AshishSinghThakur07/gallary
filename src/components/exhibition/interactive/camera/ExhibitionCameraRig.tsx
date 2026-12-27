import { useEffect, useRef, type ComponentRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateDemoCamera } from '../animation/demoCameraPaths';
import { getResponsiveFov } from '../config/exhibitionCameraConfig';
import { getHotspotById } from '../config/exhibitionHotspots';
import { getExhibitionThemeById } from '../config/exhibitionThemes';
import type {
  CameraPreset,
  CameraViewMode,
  ExhibitionThemeId,
  ManualCameraCommand,
} from '../types/exhibition.types';
import {
  buildSafeTransitionSpline,
  clampCameraAboveFloor,
  computeTransitionDuration,
} from './cameraCollision';
import { getHotspotFocusPose, getStallOrbitLimits } from './cameraPoseRegistry';

export interface ExhibitionCameraRigProps {
  preset: CameraPreset;
  activeThemeId: ExhibitionThemeId;
  viewMode: CameraViewMode;
  isDemoPlaying: boolean;
  isManualControl: boolean;
  zoomOffset: number;
  hotspotFocusedId: string | null;
  manualCommand: ManualCameraCommand | null;
  reducedMotion: boolean;
  demoTimeRef: { current: number };
  onManualInteract?: () => void;
  onTransitionComplete?: () => void;
}

/**
 * Authoritative camera rig (IE-12 + IE-15).
 * Strictly single-owner camera architecture:
 *   - `isManualControl === true`  -> Drei `<CameraControls>` owns camera exclusively
 *   - `isManualControl === false` -> Spline transitions + deterministic demo choreography
 */
export function ExhibitionCameraRig({
  preset,
  activeThemeId,
  viewMode,
  isDemoPlaying,
  isManualControl,
  zoomOffset,
  hotspotFocusedId,
  manualCommand,
  reducedMotion,
  demoTimeRef,
  onManualInteract,
  onTransitionComplete,
}: ExhibitionCameraRigProps) {
  const { get, size, invalidate } = useThree();
  const controlsRef = useRef<ComponentRef<typeof CameraControls>>(null);

  const targetRef = useRef<THREE.Vector3 | null>(null);
  const goalPosRef = useRef<THREE.Vector3 | null>(null);
  const goalTargetRef = useRef<THREE.Vector3 | null>(null);
  const scratchDirRef = useRef<THREE.Vector3 | null>(null);
  const splineRef = useRef<THREE.CatmullRomCurve3 | null>(null);
  const splineStartTargetRef = useRef<THREE.Vector3 | null>(null);
  const splineProgressRef = useRef(1);
  const splineDurationRef = useRef(1.4);
  const prevKeyRef = useRef<string>('');
  const settledRef = useRef(false);
  const lastCmdIdRef = useRef(0);
  const wasManualRef = useRef(false);

  const aspect = size.width / Math.max(1, size.height);
  const orbitLimits = getStallOrbitLimits(activeThemeId);

  // One-time scratch vector allocation
  useEffect(() => {
    targetRef.current = new THREE.Vector3(...preset.target);
    goalPosRef.current = new THREE.Vector3(...preset.position);
    goalTargetRef.current = new THREE.Vector3(...preset.target);
    scratchDirRef.current = new THREE.Vector3();
    splineStartTargetRef.current = new THREE.Vector3(...preset.target);
    return () => {
      targetRef.current = null;
      goalPosRef.current = null;
      goalTargetRef.current = null;
      scratchDirRef.current = null;
      splineStartTargetRef.current = null;
      splineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Synchronize CameraControls seamlessly when entering manual exploration
  useEffect(() => {
    const cam = get().camera;
    const ctrl = controlsRef.current;

    if (isManualControl && !wasManualRef.current && ctrl) {
      wasManualRef.current = true;
      splineRef.current = null;
      splineProgressRef.current = 1;
      const curTarget = targetRef.current ?? new THREE.Vector3(...orbitLimits.target);
      void ctrl.setLookAt(
        cam.position.x,
        cam.position.y,
        cam.position.z,
        curTarget.x,
        curTarget.y,
        curTarget.z,
        false,
      );
      invalidate();
    } else if (!isManualControl && wasManualRef.current) {
      wasManualRef.current = false;
      // Trigger smooth return transition from current live manual camera position
      prevKeyRef.current = '';
      invalidate();
    }
  }, [isManualControl, get, orbitLimits.target, invalidate]);

  // Execute button-based accessible manual camera commands
  useEffect(() => {
    if (!isManualControl || !manualCommand || manualCommand.id === lastCmdIdRef.current) {
      return;
    }
    lastCmdIdRef.current = manualCommand.id;
    const ctrl = controlsRef.current;
    if (!ctrl) return;

    switch (manualCommand.kind) {
      case 'rotateLeft':
        void ctrl.rotate(-0.42, 0, true);
        break;
      case 'rotateRight':
        void ctrl.rotate(0.42, 0, true);
        break;
      case 'zoomIn':
        void ctrl.dolly(0.85, true);
        break;
      case 'zoomOut':
        void ctrl.dolly(-0.85, true);
        break;
      case 'reset': {
        const theme = getExhibitionThemeById(activeThemeId);
        const resetPose = evaluateDemoCamera(theme, demoTimeRef.current);
        void ctrl.setLookAt(
          resetPose.position[0],
          resetPose.position[1],
          resetPose.position[2],
          orbitLimits.target[0],
          orbitLimits.target[1],
          orbitLimits.target[2],
          true,
        );
        break;
      }
    }
    invalidate();
  }, [isManualControl, manualCommand, activeThemeId, demoTimeRef, orbitLimits.target, invalidate]);

  // Trigger collision-safe spline transition when changing stall / mode / hotspot focus
  useEffect(() => {
    if (isManualControl) return;
    const key = `${viewMode}:${activeThemeId}:${hotspotFocusedId ?? ''}`;
    if (prevKeyRef.current === key) {
      invalidate();
      return;
    }

    const isFirstMount = prevKeyRef.current === '';
    prevKeyRef.current = key;
    settledRef.current = false;

    const cam = get().camera;
    const curTarget = targetRef.current;
    if (!curTarget) return;

    let destPos: readonly [number, number, number] = preset.position;
    let destTarget: readonly [number, number, number] = preset.target;

    if (viewMode !== 'overview') {
      const hs = getHotspotById(hotspotFocusedId);
      if (hs && hs.themeId === activeThemeId) {
        const hsPose = getHotspotFocusPose(activeThemeId, hs);
        destPos = hsPose.position;
        destTarget = hsPose.target;
      } else {
        const theme = getExhibitionThemeById(activeThemeId);
        const frame = evaluateDemoCamera(theme, demoTimeRef.current);
        destPos = frame.position;
        destTarget = frame.target;
      }
    }

    if (isFirstMount || reducedMotion) {
      splineRef.current = null;
      splineProgressRef.current = 1;
      cam.position.set(destPos[0], destPos[1], destPos[2]);
      curTarget.set(destTarget[0], destTarget[1], destTarget[2]);
      cam.lookAt(curTarget);
      invalidate();
      return;
    }

    const from: [number, number, number] = [cam.position.x, cam.position.y, cam.position.z];
    splineRef.current = buildSafeTransitionSpline(from, destPos);
    splineStartTargetRef.current?.copy(curTarget);
    splineDurationRef.current = computeTransitionDuration(from, destPos, reducedMotion);
    splineProgressRef.current = 0;
    invalidate();
  }, [
    isManualControl,
    viewMode,
    activeThemeId,
    hotspotFocusedId,
    preset,
    reducedMotion,
    get,
    demoTimeRef,
    invalidate,
  ]);

  useFrame((_state, delta) => {
    if (isManualControl) return;

    const cam = get().camera;
    const curTarget = targetRef.current;
    const goalPos = goalPosRef.current;
    const goalTarget = goalTargetRef.current;
    if (!(cam instanceof THREE.PerspectiveCamera) || !curTarget || !goalPos || !goalTarget) {
      return;
    }

    let desiredFov: number;

    if (viewMode === 'overview') {
      goalPos.set(preset.position[0], preset.position[1], preset.position[2]);
      goalTarget.set(preset.target[0], preset.target[1], preset.target[2]);
      desiredFov = preset.fov;
    } else {
      const hs = getHotspotById(hotspotFocusedId);
      if (hs && hs.themeId === activeThemeId) {
        const hsPose = getHotspotFocusPose(activeThemeId, hs);
        goalPos.set(...hsPose.position);
        goalTarget.set(...hsPose.target);
        desiredFov = hsPose.fov;
      } else {
        const theme = getExhibitionThemeById(activeThemeId);
        const camFrame = evaluateDemoCamera(theme, demoTimeRef.current);
        goalPos.set(...camFrame.position);
        goalTarget.set(...camFrame.target);
        desiredFov = camFrame.fov;
      }
    }

    // Apply physical dolly zoom offset along view vector (zero per-frame Vector3 allocation)
    if (Math.abs(zoomOffset) > 0.01 && scratchDirRef.current) {
      scratchDirRef.current.copy(goalTarget).sub(goalPos).normalize();
      goalPos.addScaledVector(scratchDirRef.current, zoomOffset);
      clampCameraAboveFloor(goalPos);
    }

    const responsiveFov = getResponsiveFov(desiredFov, aspect);
    const dt = Math.min(0.05, Math.max(0.001, delta));

    if (splineRef.current && splineProgressRef.current < 1) {
      const dur = Math.max(0.25, splineDurationRef.current);
      splineProgressRef.current = Math.min(1, splineProgressRef.current + dt / dur);
      // Cubic smooth ease-in-out along spline
      const t = splineProgressRef.current;
      const u = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      splineRef.current.getPoint(u, cam.position);
      clampCameraAboveFloor(cam.position);
      if (splineStartTargetRef.current) {
        curTarget.lerpVectors(splineStartTargetRef.current, goalTarget, u);
      }
      cam.fov = cam.fov + (responsiveFov - cam.fov) * (1 - Math.exp(-6.0 * dt));
      cam.updateProjectionMatrix();
      cam.lookAt(curTarget);
      invalidate();

      if (splineProgressRef.current >= 1) {
        splineRef.current = null;
        onTransitionComplete?.();
      }
      return;
    }

    // Normal choreographed tracking / gentle settle
    const damp = isDemoPlaying ? 9.5 : 5.8;
    const alpha = 1 - Math.exp(-damp * dt);

    cam.position.lerp(goalPos, alpha);
    clampCameraAboveFloor(cam.position);
    curTarget.lerp(goalTarget, alpha);

    if (Math.abs(cam.fov - responsiveFov) > 0.05) {
      cam.fov = cam.fov + (responsiveFov - cam.fov) * alpha;
      cam.updateProjectionMatrix();
    }
    cam.lookAt(curTarget);

    const moving =
      cam.position.distanceTo(goalPos) > 0.008 ||
      curTarget.distanceTo(goalTarget) > 0.008 ||
      Math.abs(cam.fov - responsiveFov) > 0.08;

    if (moving || isDemoPlaying) {
      settledRef.current = false;
      invalidate();
    } else if (!settledRef.current) {
      settledRef.current = true;
      cam.position.copy(goalPos);
      curTarget.copy(goalTarget);
      cam.fov = responsiveFov;
      cam.updateProjectionMatrix();
      cam.lookAt(curTarget);
      onTransitionComplete?.();
    }
  });

  return isManualControl ? (
    <CameraControls
      ref={controlsRef}
      makeDefault={false}
      minDistance={orbitLimits.minDistance}
      maxDistance={orbitLimits.maxDistance}
      minPolarAngle={orbitLimits.minPolarAngle}
      maxPolarAngle={orbitLimits.maxPolarAngle}
      smoothTime={0.18}
      draggingSmoothTime={0.12}
      onStart={() => onManualInteract?.()}
      onChange={() => invalidate()}
    />
  ) : null;
}
