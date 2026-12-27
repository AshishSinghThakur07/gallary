import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BLUEPRINT_CONFIG, BLUEPRINT_QUALITY_DETAILS } from '../../config/blueprintConfig';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { buildWalkwayGeometries } from '../../utils/blueprintGeometry';

export interface BlueprintWalkwayProps {
  tier: RenderingQualityTier;
  onTargetsReady?: (targets: {
    railGeo: THREE.BufferGeometry;
    tickGeo: THREE.BufferGeometry;
    material: THREE.LineBasicMaterial;
  }) => void;
}

/**
 * Central exhibition circulation path linking the front entrance opening
 * directly through the middle aisle between booth rows A–C and D–F.
 */
export function BlueprintWalkway({ tier, onTargetsReady }: BlueprintWalkwayProps) {
  const showTicks = BLUEPRINT_QUALITY_DETAILS[tier].showWalkwayTicks;

  const { railGeo, tickGeo, material } = useMemo(() => {
    const built = buildWalkwayGeometries(showTicks);
    const mat = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintLines,
      transparent: true,
      opacity: BLUEPRINT_CONFIG.opacity.walkwayActive,
      depthWrite: false,
    });
    return { ...built, material: mat };
  }, [showTicks]);

  useEffect(() => {
    onTargetsReady?.({ railGeo, tickGeo, material });
  }, [railGeo, tickGeo, material, onTargetsReady]);

  useEffect(() => {
    return () => {
      railGeo.dispose();
      tickGeo.dispose();
      material.dispose();
    };
  }, [railGeo, tickGeo, material]);

  return (
    <group name="BlueprintWalkway">
      <lineSegments geometry={railGeo} material={material} />
      {showTicks && <lineSegments geometry={tickGeo} material={material} />}
    </group>
  );
}
