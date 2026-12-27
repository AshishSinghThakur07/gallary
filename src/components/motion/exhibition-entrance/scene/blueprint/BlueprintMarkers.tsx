import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BLUEPRINT_QUALITY_DETAILS } from '../../config/blueprintConfig';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { buildConstructionMarkersGeometry } from '../../utils/blueprintGeometry';

export interface BlueprintMarkersProps {
  tier: RenderingQualityTier;
  onMaterialReady?: (material: THREE.LineBasicMaterial) => void;
}

/**
 * Selective corner alignment brackets and booth-center crosshairs reinforcing
 * architectural precision without random clutter or microtext.
 */
export function BlueprintMarkers({ tier, onMaterialReady }: BlueprintMarkersProps) {
  const visible = BLUEPRINT_QUALITY_DETAILS[tier].showMarkers;

  const { geometry, material } = useMemo(() => {
    const geo = buildConstructionMarkersGeometry();
    const mat = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintAccent,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    onMaterialReady?.(material);
  }, [material, onMaterialReady]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  if (!visible) return null;

  return (
    <group name="BlueprintMarkers">
      <lineSegments geometry={geometry} material={material} />
    </group>
  );
}
