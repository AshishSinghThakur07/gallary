import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { buildFloorPanelSpecs } from '../../utils/platformGeometry';

export interface ExhibitionFloorProps {
  tier: RenderingQualityTier;
  onPanelRefs?: (groups: THREE.Group[]) => void;
}

/**
 * Layer 03 — Finished Warm Ivory / architectural matte modular flooring.
 * HIGH / BALANCED render 4 distinct panels flanking the central walkway with
 * restrained recessed seams; LOW collapses to a single clean slab.
 */
export function ExhibitionFloor({ tier, onPanelRefs }: ExhibitionFloorProps) {
  const detail = PLATFORM_QUALITY_DETAILS[tier];
  const panels = useMemo(() => buildFloorPanelSpecs(), []);
  const { floorBottom, floorHeight } = PLATFORM_CONFIG.elevations;
  const matteMat = ENTRANCE_MATERIAL_TOKENS.architecturalMatte;

  const sharedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: matteMat.color,
        roughness: 0.9,
        metalness: 0.03,
      }),
    [matteMat.color],
  );

  useEffect(() => {
    return () => {
      sharedMat.dispose();
    };
  }, [sharedMat]);

  const refs: THREE.Group[] = [];
  const captureRef = (idx: number) => (node: THREE.Group | null) => {
    if (node) refs[idx] = node;
    if (refs.filter(Boolean).length === (detail.showFloorSeams ? panels.length : 1)) {
      onPanelRefs?.(refs.filter(Boolean));
    }
  };

  if (!detail.showFloorSeams) {
    return (
      <group name="PlatformExhibitionFloor">
        <group ref={captureRef(0)}>
          <mesh
            name="ExhibitionFloorUnified"
            position={[0, floorBottom + floorHeight / 2, 0]}
            material={sharedMat}
            receiveShadow={detail.receiveShadows}
          >
            <boxGeometry
              args={[
                SCENE_DIMENSIONS.platformWidth - 0.12,
                floorHeight,
                SCENE_DIMENSIONS.platformDepth - 0.12,
              ]}
            />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group name="PlatformExhibitionFloor">
      {panels.map((panel, idx) => (
        <group key={panel.id} ref={captureRef(idx)}>
          <mesh
            name={panel.id}
            position={panel.position}
            material={sharedMat}
            receiveShadow={detail.receiveShadows}
          >
            <boxGeometry args={[panel.width, floorHeight, panel.depth]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
