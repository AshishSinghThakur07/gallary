import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createStallAssemblyTimeline,
  type BoothAssemblyRefs,
  type StallAssemblyController,
} from '../../animation/stallAssemblyTimeline';
import { ENTRANCE_COLOR_TOKENS, ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { BOOTH_CONFIGS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { EntranceGateway } from './EntranceGateway';
import { ExhibitionBooth, type SharedStallMaterials } from './ExhibitionBooth';

export interface StallsHandoffHandle {
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
}

export interface ExhibitionStallsProps {
  /** Active AN-02 rendering quality tier. */
  tier: RenderingQualityTier;
  /** Play stall assembly automatically on mount. */
  autoPlay?: boolean;
  /** Playback speed multiplier (e.g., 0.22 for slow inspection). */
  timeScale?: number;
  /** Render immediately in completed resting position. */
  startCompleted?: boolean;
  /** Callback invoked when the complete pavilion finishes assembling. */
  onComplete?: () => void;
  /** Exposes composable controller handle for AN-10 master timeline & dev preview. */
  onControllerReady?: (handle: StallsHandoffHandle) => void;
}

/**
 * Coordinates the procedural 6-booth architectural exhibition hall + entrance
 * gateway, sharing reusable PBR materials across all stalls and owning the
 * single composable StallAssemblyController.
 */
export function ExhibitionStalls({
  tier,
  autoPlay = false,
  timeScale = 1,
  startCompleted = false,
  onComplete,
  onControllerReady,
}: ExhibitionStallsProps) {
  const { invalidate } = useThree();

  const materials = useMemo<SharedStallMaterials>(() => {
    const matte = ENTRANCE_MATERIAL_TOKENS.architecturalMatte;
    const ivory = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
    const dark = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;
    const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;

    return {
      pillarMat: new THREE.MeshStandardMaterial({
        color: dark.color,
        roughness: dark.roughness,
        metalness: dark.metalness,
      }),
      wallMat: new THREE.MeshStandardMaterial({
        color: matte.color,
        roughness: matte.roughness,
        metalness: matte.metalness,
      }),
      beamMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.exhibitionBase,
        roughness: 0.62,
        metalness: 0.32,
      }),
      counterMat: new THREE.MeshStandardMaterial({
        color: ivory.color,
        roughness: ivory.roughness,
        metalness: ivory.metalness,
      }),
      pedestalMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.exhibitPedestal,
        roughness: 0.84,
        metalness: 0.04,
      }),
      displayPanelMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.exhibitPedestal,
        roughness: 0.9,
        metalness: 0.02,
      }),
      orangeAccentMat: new THREE.MeshStandardMaterial({
        color: orange.color,
        roughness: orange.roughness,
        metalness: orange.metalness,
        emissive: orange.emissive,
        emissiveIntensity: orange.emissiveIntensity,
      }),
      redAccentMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.secondaryAccent,
        roughness: 0.5,
        metalness: 0.08,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const boothRefsArray = useRef<BoothAssemblyRefs[]>([]);
  const gatewayRefs = useRef<{
    columnsGroup: THREE.Group | null;
    beamGroup: THREE.Group | null;
    accentGroup: THREE.Group | null;
  }>({ columnsGroup: null, beamGroup: null, accentGroup: null });

  const controllerRef = useRef<StallAssemblyController | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onControllerReadyRef = useRef(onControllerReady);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onControllerReadyRef.current = onControllerReady;
  });

  const handleBoothRefsReady = useCallback(
    (idx: number) => (refs: BoothAssemblyRefs) => {
      boothRefsArray.current[idx] = refs;
    },
    [],
  );

  const handleGatewayRefsReady = useCallback(
    (refs: {
      columnsGroup: THREE.Group | null;
      beamGroup: THREE.Group | null;
      accentGroup: THREE.Group | null;
    }) => {
      gatewayRefs.current = refs;
    },
    [],
  );

  useEffect(() => {
    const controller = createStallAssemblyTimeline(
      {
        booths: boothRefsArray.current.filter(Boolean),
        gatewayGroup: gatewayRefs.current.columnsGroup,
        gatewayBeamGroup: gatewayRefs.current.beamGroup,
        gatewayAccentGroup: gatewayRefs.current.accentGroup,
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
    <group name="ExhibitionStalls">
      {BOOTH_CONFIGS.map((booth, idx) => (
        <ExhibitionBooth
          key={booth.id}
          booth={booth}
          tier={tier}
          materials={materials}
          onRefsReady={handleBoothRefsReady(idx)}
        />
      ))}

      <EntranceGateway
        tier={tier}
        materials={materials}
        onRefsReady={handleGatewayRefsReady}
      />
    </group>
  );
}
