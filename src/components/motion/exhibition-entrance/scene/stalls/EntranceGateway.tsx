import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { PLATFORM_CONFIG } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import { STALL_CONFIG, STALL_QUALITY_DETAILS } from '../../config/stallConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import type { SharedStallMaterials } from './ExhibitionBooth';

export interface EntranceGatewayProps {
  tier: RenderingQualityTier;
  materials: SharedStallMaterials;
  onRefsReady?: (refs: {
    columnsGroup: THREE.Group | null;
    beamGroup: THREE.Group | null;
    accentGroup: THREE.Group | null;
  }) => void;
}

/**
 * Minimal architectural entrance gateway framing the front threshold & central
 * walkway opening with generous sightline clearance for AN-11 camera movement.
 * Final RRGI EXHIBITION 2026 wordmark reveal belongs to AN-12.
 */
export function EntranceGateway({
  tier,
  materials,
  onRefsReady,
}: EntranceGatewayProps) {
  const detail = STALL_QUALITY_DETAILS[tier];
  const {
    spanWidth,
    columnWidth,
    columnDepth,
    clearanceHeight,
    beamHeight,
    zOffsetFromPlatformEdge,
  } = STALL_CONFIG.gateway;

  const baseZ = SCENE_DIMENSIONS.platformDepth / 2 + zOffsetFromPlatformEdge;
  const baseY = PLATFORM_CONFIG.threshold.height + 0.05; // flush atop ivory landing tread
  const colX = spanWidth / 2;

  const columnsRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Group>(null);
  const accentRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onRefsReady?.({
      columnsGroup: columnsRef.current,
      beamGroup: beamRef.current,
      accentGroup: accentRef.current,
    });
  }, [onRefsReady]);

  return (
    <group name="ExhibitionEntranceGateway" position={[0, baseY, baseZ]}>
      {/* Twin dark industrial support columns */}
      <group ref={columnsRef} name="GatewayColumns">
        <mesh
          name="GatewayColumnLeft"
          position={[-colX, clearanceHeight / 2, 0]}
          material={materials.beamMat}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[columnWidth, clearanceHeight, columnDepth]} />
        </mesh>
        <mesh
          name="GatewayColumnRight"
          position={[colX, clearanceHeight / 2, 0]}
          material={materials.beamMat}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[columnWidth, clearanceHeight, columnDepth]} />
        </mesh>
      </group>

      {/* Thin overhead portal frame (reserved surface for AN-12 branding) */}
      <group ref={beamRef} name="GatewayBeamGroup">
        <mesh
          name="GatewayHeaderBeam"
          position={[0, clearanceHeight + beamHeight / 2, 0]}
          material={materials.wallMat}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[spanWidth + columnWidth + 0.14, beamHeight, columnDepth + 0.06]} />
        </mesh>
      </group>

      {/* Restrained Signature Orange gateway inlay */}
      {detail.showAccents && (
        <group ref={accentRef} name="GatewayAccentGroup">
          <mesh
            name="GatewayOrangeAccent"
            position={[0, clearanceHeight + beamHeight * 0.45, (columnDepth + 0.06) / 2 + 0.012]}
            material={materials.orangeAccentMat}
          >
            <boxGeometry args={[spanWidth * 0.54, 0.036, 0.02]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
