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
