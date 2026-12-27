import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import {
  EntranceGateSign,
  PillarBrandPlate,
} from '../../branding/EntranceGateSign';
import { exhibitionBranding } from '../../branding/ExhibitionBranding';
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
      {/* Twin dark industrial support columns + mounted vertical RRGI / 2026 plates */}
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
        <PillarBrandPlate
          side="left"
          columnX={-colX}
          columnDepth={columnDepth}
          centerY={clearanceHeight * 0.5}
        />
        <PillarBrandPlate
          side="right"
          columnX={colX}
          columnDepth={columnDepth}
          centerY={clearanceHeight * 0.5}
        />
      </group>

      {/* Main physically manufactured entrance fascia: RRGI EXHIBITION 2026 */}
      <group ref={beamRef} name="GatewayBeamGroup">
        <EntranceGateSign
          tier={tier}
          width={spanWidth + columnWidth + 0.14}
          centerY={clearanceHeight + exhibitionBranding.entrance.fascia.height / 2}
          depth={columnDepth + 0.06}
        />
      </group>

      {/* Restrained Signature Orange lower soffit datum inlay (never overlaps lettering) */}
      {detail.showAccents && (
        <group ref={accentRef} name="GatewayAccentGroup">
          <mesh
            name="GatewayOrangeAccent"
            position={[0, clearanceHeight + 0.008, (columnDepth + 0.06) / 2 + 0.012]}
            material={materials.orangeAccentMat}
          >
            <boxGeometry args={[spanWidth * 0.62, 0.018, 0.014]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
