import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createRoboticAssemblyTimeline,
  type RoboticAssemblyController,
} from '../../animation/roboticAssemblyTimeline';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import type { RoboticAssemblyState } from '../../config/roboticsConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import type { RoboticPoseKey } from '../../utils/roboticKinematics';
import { PickupStation } from './PickupStation';
import { PlacementObject } from './PlacementObject';
import { RoboticArm, type RoboticArmRefs } from './RoboticArm';

export interface SharedRobotMaterials {
  readonly darkIndustrial: THREE.MeshStandardMaterial;
  readonly charcoal: THREE.MeshStandardMaterial;
  readonly ivory: THREE.MeshStandardMaterial;
  readonly brushedMetal: THREE.MeshStandardMaterial;
  readonly orange: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  readonly rubber: THREE.MeshStandardMaterial;
  readonly indicator: THREE.MeshBasicMaterial;
}

export interface RoboticsHandoffHandle {
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  applyNamedPose: (pose: RoboticPoseKey) => void;
  completeImmediately: () => void;
  cancel: () => void;
}

export interface RoboticAssemblyProps {
  tier: RenderingQualityTier;
  autoPlay?: boolean;
  timeScale?: number;
  startCompleted?: boolean;
  /** Dev-only joint pivot markers. */
  showPivots?: boolean;
  onStateChange?: (state: RoboticAssemblyState) => void;
  onComplete?: () => void;
  onControllerReady?: (handle: RoboticsHandoffHandle) => void;
}

/**
 * Complete industrial pick-and-place workstation transferring the machined CPU
 * package from `PickupStation` onto Booth D's PCB socket.
 */
export function RoboticAssembly({
  tier,
  autoPlay = false,
  timeScale = 1,
  startCompleted = false,
  showPivots = false,
  onStateChange,
  onComplete,
  onControllerReady,
}: RoboticAssemblyProps) {
  const { invalidate } = useThree();

  const materials = useMemo<SharedRobotMaterials>(() => {
    const dark = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;
    const ivory = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
    const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;
    const indicator = ENTRANCE_MATERIAL_TOKENS.emissiveIndicator;

    // Industrial satin-painted robot arm shell (clearcoat only on HIGH/BALANCED)
    const orangeMat =
      tier === 'LOW'
        ? new THREE.MeshStandardMaterial({
            color: orange.color,
            roughness: 0.42,
            metalness: 0.16,
          })
        : new THREE.MeshPhysicalMaterial({
            color: orange.color,
            roughness: 0.34,
            metalness: 0.18,
            clearcoat: 0.42,
            clearcoatRoughness: 0.28,
          });

    return {
      darkIndustrial: new THREE.MeshStandardMaterial({
        color: dark.color,
        roughness: 0.46,
        metalness: 0.56,
      }),
      charcoal: new THREE.MeshStandardMaterial({
        color: '#171A20',
        roughness: 0.38,
        metalness: 0.68,
      }),
      ivory: new THREE.MeshStandardMaterial({
        color: ivory.color,
        roughness: 0.42,
        metalness: 0.12,
      }),
      brushedMetal: new THREE.MeshStandardMaterial({
        color: '#9BA4B0',
        roughness: 0.24,
        metalness: 0.88,
      }),
      orange: orangeMat,
      rubber: new THREE.MeshStandardMaterial({
        color: '#181B21',
        roughness: 0.92,
        metalness: 0.04,
      }),
      indicator: new THREE.MeshBasicMaterial({
        color: indicator.color,
        toneMapped: false,
      }),
    };
  }, [tier]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const armRefs = useRef<RoboticArmRefs>({
    baseRotationGroup: null,
    shoulderPivotGroup: null,
    elbowPivotGroup: null,
    wristPivotGroup: null,
    leftFingerGroup: null,
    rightFingerGroup: null,
    gripSocket: null,
    statusIndicator: null,
  });
  const placementObjectRef = useRef<THREE.Group>(null);
  const controllerRef = useRef<RoboticAssemblyController | null>(null);
  const onStateChangeRef = useRef(onStateChange);
  const onCompleteRef = useRef(onComplete);
  const onControllerReadyRef = useRef(onControllerReady);

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
    onCompleteRef.current = onComplete;
    onControllerReadyRef.current = onControllerReady;
  });

  const handleArmRefsReady = useCallback((refs: RoboticArmRefs) => {
    armRefs.current = refs;
  }, []);

  useEffect(() => {
    const controller = createRoboticAssemblyTimeline(
      {
        ...armRefs.current,
        placementObject: placementObjectRef.current,
        invalidate,
      },
      {
        onStateChange: (s) => onStateChangeRef.current?.(s),
        onComplete: () => onCompleteRef.current?.(),
      },
    );
    controllerRef.current = controller;

    onControllerReadyRef.current?.({
      play: (scale = timeScale) => controller.play(scale),
      pause: () => controller.pause(),
      reset: () => controller.reset(),
      seek: (p) => controller.seek(p),
      applyNamedPose: (k) => controller.applyNamedPose(k),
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
    <group name="RoboticAssembly">
      <PickupStation tier={tier} />
      <RoboticArm
        tier={tier}
        materials={materials}
        showPivots={showPivots}
        onRefsReady={handleArmRefsReady}
      />
      <PlacementObject ref={placementObjectRef} tier={tier} />
    </group>
  );
}
