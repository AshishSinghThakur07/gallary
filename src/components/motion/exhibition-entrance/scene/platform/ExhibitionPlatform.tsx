import { useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import {
  createPlatformTimeline,
  type PlatformAnimationController,
} from '../../animation/platformTimeline';
import { FloorWayfinding } from '../../branding/FloorWayfinding';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { ArchitecturalDeck } from './ArchitecturalDeck';
import { BoothFoundations } from './BoothFoundations';
import { CentralWalkway } from './CentralWalkway';
import { EntranceThreshold } from './EntranceThreshold';
import { ExhibitionFloor } from './ExhibitionFloor';
import { FoundationBase } from './FoundationBase';
import { PlatformEdgeDetails } from './PlatformEdgeDetails';

export interface PlatformHandoffHandle {
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
}

export interface ExhibitionPlatformProps {
  /** Active AN-02 rendering quality tier. */
  tier: RenderingQualityTier;
  /** Play platform assembly automatically on mount. */
  autoPlay?: boolean;
  /** Playback speed multiplier (e.g., 0.22 for slow inspection). */
  timeScale?: number;
  /** Render immediately in its completed resting state. */
  startCompleted?: boolean;
  /** Fires once the platform assembly settles completely. */
  onComplete?: () => void;
  /** Exposes composable controller handle for AN-10 master timeline & dev preview. */
  onControllerReady?: (handle: PlatformHandoffHandle) => void;
}

/**
 * Coordinates the 5-layer isometric exhibition platform assembly and owns its
 * single composable GSAP PlatformAnimationController.
 *
 * Mounts cleanly inside `ArchitectureGroup` aligned identically with the
 * AN-04 blueprint footprint.
 */
export function ExhibitionPlatform({
  tier,
  autoPlay = false,
  timeScale = 1,
  startCompleted = false,
  onComplete,
  onControllerReady,
}: ExhibitionPlatformProps) {
  const { invalidate } = useThree();

  const foundationRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const floorPanelRefs = useRef<THREE.Group[]>([]);
  const walkwayRef = useRef<THREE.Group>(null);
  const boothPadRefs = useRef<THREE.Group[]>([]);
  const thresholdRef = useRef<THREE.Group>(null);
  const edgeDetailsRef = useRef<THREE.Group>(null);

  const controllerRef = useRef<PlatformAnimationController | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onControllerReadyRef = useRef(onControllerReady);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onControllerReadyRef.current = onControllerReady;
  });

  const handleFloorPanelRefs = useCallback((groups: THREE.Group[]) => {
    floorPanelRefs.current = groups;
  }, []);

  const handleBoothPadRefs = useCallback((groups: THREE.Group[]) => {
    boothPadRefs.current = groups;
  }, []);

  useEffect(() => {
    const controller = createPlatformTimeline(
      {
        foundationGroup: foundationRef.current,
        deckGroup: deckRef.current,
        floorPanelGroups: floorPanelRefs.current,
        walkwayGroup: walkwayRef.current,
        boothPadGroups: boothPadRefs.current,
        thresholdGroup: thresholdRef.current,
        edgeDetailsGroup: edgeDetailsRef.current,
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
    <group name="ExhibitionPlatform">
      <FoundationBase ref={foundationRef} tier={tier} />
      <ArchitecturalDeck ref={deckRef} tier={tier} />
      <ExhibitionFloor tier={tier} onPanelRefs={handleFloorPanelRefs} />
      <CentralWalkway ref={walkwayRef} tier={tier} />
      <BoothFoundations tier={tier} onPadRefs={handleBoothPadRefs} />
      <EntranceThreshold ref={thresholdRef} tier={tier} />
      <PlatformEdgeDetails ref={edgeDetailsRef} tier={tier} />
      <FloorWayfinding tier={tier} />
    </group>
  );
}
