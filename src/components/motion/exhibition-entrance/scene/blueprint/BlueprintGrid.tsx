import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BLUEPRINT_CONFIG, BLUEPRINT_QUALITY_DETAILS } from '../../config/blueprintConfig';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { buildDraftingGridGeometries } from '../../utils/blueprintGeometry';

export interface BlueprintGridProps {
  tier: RenderingQualityTier;
  onMaterialsReady?: (mats: {
    majorMat: THREE.LineBasicMaterial;
    minorMat: THREE.LineBasicMaterial;
  }) => void;
}

/**
 * Finite world-space architectural drafting grid bounded tightly around the
 * exhibition footprint with major/minor line hierarchy.
 */
export function BlueprintGrid({ tier, onMaterialsReady }: BlueprintGridProps) {
  const detail = BLUEPRINT_QUALITY_DETAILS[tier];

  const { majorGeo, minorGeo, majorMat, minorMat } = useMemo(() => {
    const geos = buildDraftingGridGeometries(tier);
    const maj = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintLines,
      transparent: true,
      opacity: BLUEPRINT_CONFIG.opacity.majorGrid,
      depthWrite: false,
    });
    const min = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintLines,
      transparent: true,
      opacity: BLUEPRINT_CONFIG.opacity.minorGrid,
      depthWrite: false,
    });
    return { ...geos, majorMat: maj, minorMat: min };
  }, [tier]);

  useEffect(() => {
    onMaterialsReady?.({ majorMat, minorMat });
  }, [majorMat, minorMat, onMaterialsReady]);

  useEffect(() => {
    return () => {
      majorGeo.dispose();
      minorGeo.dispose();
      majorMat.dispose();
      minorMat.dispose();
    };
  }, [majorGeo, minorGeo, majorMat, minorMat]);

  return (
    <group name="BlueprintGrid">
      {detail.showMinorGrid && (
        <lineSegments geometry={minorGeo} material={minorMat} />
      )}
      {detail.showMajorGrid && (
        <lineSegments geometry={majorGeo} material={majorMat} />
      )}
    </group>
  );
}
