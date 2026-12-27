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

