import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createExhibitAssemblyTimeline,
  type ExhibitAnimationRefs,
  type ExhibitAssemblyController,
} from '../../animation/exhibitAssemblyTimeline';
import {
  BOOTH_EXHIBIT_THEMES,
  EXHIBIT_CONFIG,
  EXHIBIT_QUALITY_DETAILS,
  ROBOTIC_PLACEMENT_TARGETS,
} from '../../config/exhibitConfig';
import { ENTRANCE_COLOR_TOKENS, ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { BOOTH_CONFIGS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { EXHIBIT_ATTACHMENTS } from '../../utils/stallGeometry';
import { CircuitBoardExhibit } from './CircuitBoardExhibit';
import { ComputingExhibit } from './ComputingExhibit';
import { RenewableEnergyExhibit } from './RenewableEnergyExhibit';
import { RoboticsExhibit } from './RoboticsExhibit';
import { SatelliteExhibit } from './SatelliteExhibit';
import { SmartInfrastructureExhibit } from './SmartInfrastructureExhibit';

export interface SharedExhibitMaterials {
  readonly darkIndustrial: THREE.MeshStandardMaterial;
  readonly ivory: THREE.MeshStandardMaterial;
  readonly brushedMetal: THREE.MeshStandardMaterial;
  readonly orange: THREE.MeshStandardMaterial;
  readonly solarPanel: THREE.MeshStandardMaterial;
  readonly pcbSubstrate: THREE.MeshStandardMaterial;
  readonly glassDisplay: THREE.MeshStandardMaterial;
  readonly indicator: THREE.MeshBasicMaterial;
}

export interface ExhibitsHandoffHandle {
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
}

export interface ScientificExhibitsProps {
  tier: RenderingQualityTier;
  autoPlay?: boolean;
  timeScale?: number;
  startCompleted?: boolean;
  /** Dev-only wireframe markers showing AN-08 robotic pickup/target zones. */
  showRoboticTargets?: boolean;
  onComplete?: () => void;
  onControllerReady?: (handle: ExhibitsHandoffHandle) => void;
}

/**
 * Mounts all 6 procedural scientific & technological exhibits onto the exact
 * AN-06 `EXHIBIT_ATTACHMENTS` pedestal surfaces inside `ExhibitGroup`.
 * Allocates shared PBR materials once and disposes them cleanly on unmount.
 */
export function ScientificExhibits({
  tier,
  autoPlay = false,
  timeScale = 1,
  startCompleted = false,
  showRoboticTargets = false,
  onComplete,
  onControllerReady,
}: ScientificExhibitsProps) {
  const { invalidate } = useThree();
  const detail = EXHIBIT_QUALITY_DETAILS[tier];

  const materials = useMemo<SharedExhibitMaterials>(() => {
    const dark = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;
    const ivory = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
    const metal = ENTRANCE_MATERIAL_TOKENS.brushedMetal;
    const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;
    const glass = ENTRANCE_MATERIAL_TOKENS.scientificDisplay;
    const indicator = ENTRANCE_MATERIAL_TOKENS.emissiveIndicator;

    return {
      darkIndustrial: new THREE.MeshStandardMaterial({
        color: dark.color,
        roughness: dark.roughness,
        metalness: dark.metalness,
      }),
      ivory: new THREE.MeshStandardMaterial({
        color: ivory.color,
        roughness: ivory.roughness,
        metalness: ivory.metalness,
      }),
      brushedMetal: new THREE.MeshStandardMaterial({
        color: metal.color,
        roughness: metal.roughness,
        metalness: metal.metalness,
      }),
      orange: new THREE.MeshStandardMaterial({
        color: orange.color,
        roughness: orange.roughness,
        metalness: orange.metalness,
        emissive: orange.emissive,
        emissiveIntensity: orange.emissiveIntensity,
      }),
      solarPanel: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.sceneBackground,
        roughness: 0.28,
        metalness: 0.62,
      }),
      pcbSubstrate: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.exhibitionBase,
        roughness: 0.62,
        metalness: 0.22,
      }),
      glassDisplay: new THREE.MeshStandardMaterial({
        color: glass.color,
        roughness: glass.roughness,
        metalness: glass.metalness,
        transparent: true,
        opacity: glass.opacity,
      }),
      indicator: new THREE.MeshBasicMaterial({
        color: indicator.color,
        toneMapped: false,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const exhibitRefsArray = useRef<ExhibitAnimationRefs[]>([]);
  const controllerRef = useRef<ExhibitAssemblyController | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onControllerReadyRef = useRef(onControllerReady);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onControllerReadyRef.current = onControllerReady;
  });

  const handleRefsReady = useCallback(
    (idx: number) => (refs: ExhibitAnimationRefs) => {
      exhibitRefsArray.current[idx] = refs;
    },
    [],
  );

  useEffect(() => {
    const controller = createExhibitAssemblyTimeline(
      {
        exhibits: exhibitRefsArray.current.filter(Boolean),
        allowSecondaryMotion: detail.showSecondaryMotion,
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
  }, [tier, autoPlay, timeScale, startCompleted, detail.showSecondaryMotion, invalidate]);

  return (
    <group name="ScientificExhibits">
      {BOOTH_CONFIGS.map((booth, idx) => {
        const attachment = EXHIBIT_ATTACHMENTS[booth.id];
        const theme = BOOTH_EXHIBIT_THEMES[booth.id];
        const scale = EXHIBIT_CONFIG.scaleByTheme[theme];
        const onReady = handleRefsReady(idx);

        return (
          <group
            key={booth.id}
            name={`ExhibitAnchor-${booth.code}`}
            position={attachment.mainExhibitWorldPos}
            rotation={[0, attachment.rotationY, 0]}
            scale={[scale, scale, scale]}
          >
            {theme === 'robotics' && (
              <RoboticsExhibit tier={tier} materials={materials} onRefsReady={onReady} />
            )}
            {theme === 'renewable-energy' && (
              <RenewableEnergyExhibit tier={tier} materials={materials} onRefsReady={onReady} />
            )}
            {theme === 'space-satellite' && (
              <SatelliteExhibit tier={tier} materials={materials} onRefsReady={onReady} />
            )}
            {theme === 'electronics' && (
              <CircuitBoardExhibit tier={tier} materials={materials} onRefsReady={onReady} />
            )}
            {theme === 'smart-infrastructure' && (
              <SmartInfrastructureExhibit tier={tier} materials={materials} onRefsReady={onReady} />
            )}
            {theme === 'computing' && (
              <ComputingExhibit tier={tier} materials={materials} onRefsReady={onReady} />
            )}
          </group>
        );
      })}

      {/* Development-only visualization of reserved AN-08 robotic placement targets */}
      {import.meta.env.DEV &&
        showRoboticTargets &&
        ROBOTIC_PLACEMENT_TARGETS.map((target) => (
          <group key={target.id} name={`DevTarget-${target.id}`}>
            <mesh position={target.pickupWorldPos}>
              <boxGeometry args={target.dimensions} />
              <meshBasicMaterial color="#FF8500" wireframe />
            </mesh>
            <mesh position={target.targetWorldPos}>
              <boxGeometry args={target.dimensions} />
              <meshBasicMaterial color="#C93632" wireframe />
            </mesh>
          </group>
        ))}
    </group>
  );
}
