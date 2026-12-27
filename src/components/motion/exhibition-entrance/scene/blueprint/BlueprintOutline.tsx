import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BLUEPRINT_CONFIG, BLUEPRINT_QUALITY_DETAILS } from '../../config/blueprintConfig';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import type { RenderingQualityTier } from '../../types/entrance.types';
import {
  buildExhibitionPerimeter,
  type SampledPolyline,
} from '../../utils/blueprintGeometry';

export interface BlueprintOutlineProps {
  tier: RenderingQualityTier;
  onTargetsReady?: (targets: {
    geometry: THREE.BufferGeometry;
    material: THREE.LineBasicMaterial;
    polyline: SampledPolyline;
    headMesh: THREE.Mesh | null;
    headMaterial: THREE.MeshBasicMaterial | null;
  }) => void;
}

/**
 * Continuous Signature Orange exhibition perimeter path with an optional
 * precision plotter drawing head tracking the exact path vertex.
 */
export function BlueprintOutline({ tier, onTargetsReady }: BlueprintOutlineProps) {
  const showHead = BLUEPRINT_QUALITY_DETAILS[tier].showDrawingHead;
  const headRef = useRef<THREE.Mesh>(null);

  const { geometry, polyline, material, headGeo, headMat, lineObj } = useMemo(() => {
    const built = buildExhibitionPerimeter();
    const mat = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintAccent,
      transparent: true,
      opacity: BLUEPRINT_CONFIG.opacity.perimeterActive,
      depthWrite: false,
      toneMapped: false,
    });
    const line = new THREE.Line(built.geometry, mat);
    const hGeo = new THREE.OctahedronGeometry(BLUEPRINT_CONFIG.drawingHeadRadius, 0);
    const hMat = new THREE.MeshBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintAccent,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    return {
      geometry: built.geometry,
      polyline: built.polyline,
      material: mat,
      headGeo: hGeo,
      headMat: hMat,
      lineObj: line,
    };
  }, []);

  useEffect(() => {
    onTargetsReady?.({
      geometry,
      material,
      polyline,
      headMesh: showHead ? headRef.current : null,
      headMaterial: showHead ? headMat : null,
    });
  }, [geometry, material, polyline, headMat, showHead, onTargetsReady]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      headGeo.dispose();
      headMat.dispose();
    };
  }, [geometry, material, headGeo, headMat]);

  return (
    <group name="BlueprintOutline">
      <primitive object={lineObj} />
      {showHead && (
        <mesh
          ref={headRef}
          name="BlueprintDrawingHead"
          geometry={headGeo}
          material={headMat}
          visible={false}
        />
      )}
    </group>
  );
}
