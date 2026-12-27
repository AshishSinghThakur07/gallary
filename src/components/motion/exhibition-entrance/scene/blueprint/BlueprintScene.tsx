import { useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBlueprintTimeline,
  type BlueprintAnimationController,
} from '../../animation/blueprintTimeline';
import type { RenderingQualityTier } from '../../types/entrance.types';
import type { SampledPolyline } from '../../utils/blueprintGeometry';
import { BlueprintBoothLayout } from './BlueprintBoothLayout';
import { BlueprintGrid } from './BlueprintGrid';
import { BlueprintMarkers } from './BlueprintMarkers';
import { BlueprintOutline } from './BlueprintOutline';
import { BlueprintWalkway } from './BlueprintWalkway';

export interface BlueprintHandoffHandle {
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
  fadeForPlatformHandoff: (durationSec?: number) => void;
}

export interface BlueprintSceneProps {
  /** Active AN-02 rendering quality tier. */
  tier: RenderingQualityTier;
  /** Play blueprint automatically on mount (defaults to false for controlled playback). */
  autoPlay?: boolean;
  /** Optional playback speed scale (e.g., 0.22 for slow dev inspection). */
  timeScale?: number;
  /** Render directly in its completed static state (e.g. reduced motion / inspection). */
  startCompleted?: boolean;
  /** Fires once the blueprint sequence finishes drawing. */
  onComplete?: () => void;
  /** Exposes composable controller handle for AN-05 / AN-10 / dev preview. */
  onControllerReady?: (handle: BlueprintHandoffHandle) => void;
}

/**
 * Coordinates the AN-04 Engineering Blueprint assembly layers and owns the
 * single composable GSAP BlueprintAnimationController.
 *
 * Cleans up cleanly under React Strict Mode and never triggers per-frame
 * React state rerenders.
 */
export function BlueprintScene({
  tier,
  autoPlay = false,
  timeScale = 1,
  startCompleted = false,
  onComplete,
  onControllerReady,
}: BlueprintSceneProps) {
  const { invalidate } = useThree();

  const targetsRef = useRef<{
    gridMajorMat: THREE.LineBasicMaterial | null;
    gridMinorMat: THREE.LineBasicMaterial | null;
    perimeterGeo: THREE.BufferGeometry | null;
    perimeterMat: THREE.LineBasicMaterial | null;
    perimeterPolyline: SampledPolyline | null;
    drawingHeadMesh: THREE.Mesh | null;
    drawingHeadMat: THREE.MeshBasicMaterial | null;
    boothOuterGeos: THREE.BufferGeometry[];
    boothInnerGeos: THREE.BufferGeometry[];
    boothMat: THREE.LineBasicMaterial | null;
    boothInnerMat: THREE.LineBasicMaterial | null;
    walkwayRailGeo: THREE.BufferGeometry | null;
    walkwayTickGeo: THREE.BufferGeometry | null;
    walkwayMat: THREE.LineBasicMaterial | null;
    markersMat: THREE.LineBasicMaterial | null;
  }>({
    gridMajorMat: null,
    gridMinorMat: null,
    perimeterGeo: null,
    perimeterMat: null,
    perimeterPolyline: null,
    drawingHeadMesh: null,
    drawingHeadMat: null,
    boothOuterGeos: [],
    boothInnerGeos: [],
    boothMat: null,
    boothInnerMat: null,
    walkwayRailGeo: null,
    walkwayTickGeo: null,
    walkwayMat: null,
    markersMat: null,
  });

  const controllerRef = useRef<BlueprintAnimationController | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onControllerReadyRef = useRef(onControllerReady);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onControllerReadyRef.current = onControllerReady;
  });

  const handleGridReady = useCallback(
    (mats: { majorMat: THREE.LineBasicMaterial; minorMat: THREE.LineBasicMaterial }) => {
      targetsRef.current.gridMajorMat = mats.majorMat;
      targetsRef.current.gridMinorMat = mats.minorMat;
    },
    [],
  );

  const handleOutlineReady = useCallback(
    (t: {
      geometry: THREE.BufferGeometry;
      material: THREE.LineBasicMaterial;
      polyline: SampledPolyline;
      headMesh: THREE.Mesh | null;
      headMaterial: THREE.MeshBasicMaterial | null;
    }) => {
      targetsRef.current.perimeterGeo = t.geometry;
      targetsRef.current.perimeterMat = t.material;
      targetsRef.current.perimeterPolyline = t.polyline;
      targetsRef.current.drawingHeadMesh = t.headMesh;
      targetsRef.current.drawingHeadMat = t.headMaterial;
    },
    [],
  );

  const handleBoothsReady = useCallback(
    (t: {
      outerGeos: THREE.BufferGeometry[];
      innerGeos: THREE.BufferGeometry[];
      outerMat: THREE.LineBasicMaterial;
      innerMat: THREE.LineBasicMaterial;
    }) => {
      targetsRef.current.boothOuterGeos = t.outerGeos;
      targetsRef.current.boothInnerGeos = t.innerGeos;
      targetsRef.current.boothMat = t.outerMat;
      targetsRef.current.boothInnerMat = t.innerMat;
    },
    [],
  );

  const handleWalkwayReady = useCallback(
    (t: {
      railGeo: THREE.BufferGeometry;
      tickGeo: THREE.BufferGeometry;
      material: THREE.LineBasicMaterial;
    }) => {
      targetsRef.current.walkwayRailGeo = t.railGeo;
      targetsRef.current.walkwayTickGeo = t.tickGeo;
      targetsRef.current.walkwayMat = t.material;
    },
    [],
  );

  const handleMarkersReady = useCallback((material: THREE.LineBasicMaterial) => {
    targetsRef.current.markersMat = material;
  }, []);

  // Build shared composable timeline once child geometries/materials register
  useEffect(() => {
    const controller = createBlueprintTimeline(
      {
        ...targetsRef.current,
        invalidate,
      },
      {
        onComplete: () => onCompleteRef.current?.(),
      },
    );
    controllerRef.current = controller;

    onControllerReadyRef.current?.({
      play: (scale = timeScale) => controller.play(scale),
      pause: () => controller.pause(),
      reset: () => controller.reset(),
      seek: (p) => controller.seek(p),
      completeImmediately: () => controller.completeImmediately(),
      cancel: () => controller.cancel(),
      fadeForPlatformHandoff: (dur) => {
        controller.fadeForPlatformHandoff(dur);
      },
    });

    if (startCompleted) {
      controller.completeImmediately();
    } else if (autoPlay) {
      controller.play(timeScale);
    }

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [tier, autoPlay, timeScale, startCompleted, invalidate]);

  return (
    <group name="BlueprintScene">
      <BlueprintGrid tier={tier} onMaterialsReady={handleGridReady} />
      <BlueprintWalkway tier={tier} onTargetsReady={handleWalkwayReady} />
      <BlueprintBoothLayout tier={tier} onTargetsReady={handleBoothsReady} />
      <BlueprintMarkers tier={tier} onMaterialReady={handleMarkersReady} />
      <BlueprintOutline tier={tier} onTargetsReady={handleOutlineReady} />
    </group>
  );
}
