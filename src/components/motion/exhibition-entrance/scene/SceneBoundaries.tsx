import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ENTRANCE_COLOR_TOKENS } from '../config/materialTokens';
import { BOOTH_CONFIGS, SCENE_DIMENSIONS } from '../config/sceneConfig';

export interface SceneBoundariesProps {
  /** Renders subtle architectural footprint lines for spatial alignment validation. */
  visible?: boolean;
}

/**
 * Lightweight reserved-footprint guide lines marking the future platform perimeter,
 * central aisle, and Booth A–F footprints so AN-04 through AN-08 align precisely.
 * Automatically disposes its manually allocated BufferGeometries on unmount.
 */
export function SceneBoundaries({ visible = true }: SceneBoundariesProps) {
  const { platformGeo, boothGeo, lineMaterial, accentMaterial } = useMemo(() => {
    const y = SCENE_DIMENSIONS.groundPlaneY + 0.01;
    const hw = SCENE_DIMENSIONS.platformWidth / 2;
    const hd = SCENE_DIMENSIONS.platformDepth / 2;

    const pPts: THREE.Vector3[] = [
      // Outer platform perimeter
      new THREE.Vector3(-hw, y, -hd),
      new THREE.Vector3(hw, y, -hd),
      new THREE.Vector3(hw, y, -hd),
      new THREE.Vector3(hw, y, hd),
      new THREE.Vector3(hw, y, hd),
      new THREE.Vector3(-hw, y, hd),
      new THREE.Vector3(-hw, y, hd),
      new THREE.Vector3(-hw, y, -hd),
      // Central aisle guide rails
      new THREE.Vector3(-hw, y, -SCENE_DIMENSIONS.mainAisleWidth / 2),
      new THREE.Vector3(hw, y, -SCENE_DIMENSIONS.mainAisleWidth / 2),
      new THREE.Vector3(-hw, y, SCENE_DIMENSIONS.mainAisleWidth / 2),
      new THREE.Vector3(hw, y, SCENE_DIMENSIONS.mainAisleWidth / 2),
    ];

    const bPts: THREE.Vector3[] = [];
    BOOTH_CONFIGS.forEach((booth) => {
      const [bx, , bz] = booth.position;
      const bw = booth.footprint[0] / 2;
      const bd = booth.footprint[1] / 2;
      bPts.push(
        new THREE.Vector3(bx - bw, y + 0.005, bz - bd),
        new THREE.Vector3(bx + bw, y + 0.005, bz - bd),
        new THREE.Vector3(bx + bw, y + 0.005, bz - bd),
        new THREE.Vector3(bx + bw, y + 0.005, bz + bd),
        new THREE.Vector3(bx + bw, y + 0.005, bz + bd),
        new THREE.Vector3(bx - bw, y + 0.005, bz + bd),
        new THREE.Vector3(bx - bw, y + 0.005, bz + bd),
        new THREE.Vector3(bx - bw, y + 0.005, bz - bd),
      );
    });

    const pGeo = new THREE.BufferGeometry().setFromPoints(pPts);
    const bGeo = new THREE.BufferGeometry().setFromPoints(bPts);
    const mat = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintLines,
      transparent: true,
      opacity: 0.24,
    });
    const accent = new THREE.LineBasicMaterial({
      color: ENTRANCE_COLOR_TOKENS.blueprintAccent,
      transparent: true,
      opacity: 0.55,
    });

    return {
      platformGeo: pGeo,
      boothGeo: bGeo,
      lineMaterial: mat,
      accentMaterial: accent,
    };
  }, []);

  useEffect(() => {
    return () => {
      platformGeo.dispose();
      boothGeo.dispose();
      lineMaterial.dispose();
      accentMaterial.dispose();
    };
  }, [platformGeo, boothGeo, lineMaterial, accentMaterial]);

  if (!visible) return null;

  return (
    <group name="SceneBoundaryGuides">
      <lineSegments geometry={platformGeo} material={lineMaterial} />
      <lineSegments geometry={boothGeo} material={accentMaterial} />
    </group>
  );
}
