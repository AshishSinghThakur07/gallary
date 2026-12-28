import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../config/illustrationConfig';
import { getSharedProceduralMaps } from './proceduralTextures';

export interface SharedStudioMaterials {
  brushedAluminum: THREE.MeshStandardMaterial;
  stainlessTrim: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  graphiteDark: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  technicalBlue: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Reusable industrial PBR material bundle shared across all seven engineering
 * illustrations (upgraded in VR-01/VR-02/VR-03 with cached tileable NoColorSpace
 * normalMaps & calibrated roughnessMaps — zero duplicate shader programs).
 */
export function createSharedStudioMaterials(): SharedStudioMaterials {
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const trimMaps = getSharedProceduralMaps('brushed', 0.18, 0.32, 0.95, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);
  const graphiteDarkMaps = getSharedProceduralMaps('cast', 0.56, 0.76, 1.65, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);
  const techBlueMaps = getSharedProceduralMaps('micro', 0.34, 0.48, 0.85, 2, 2);

  const brushedAluminum = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    metalness: 0.88,
    roughness: alumMaps ? 1.0 : 0.32,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.28, 0.28),
  });

  const stainlessTrim = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.aluminumLight,
    metalness: 0.94,
    roughness: trimMaps ? 1.0 : 0.22,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const graphite = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.graphite,
    metalness: 0.26,
    roughness: graphiteMaps ? 1.0 : 0.56,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.32, 0.32),
  });

  const graphiteDark = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.graphiteDark,
    metalness: 0.2,
    roughness: graphiteDarkMaps ? 1.0 : 0.64,
    roughnessMap: graphiteDarkMaps?.roughnessMap ?? null,
    normalMap: graphiteDarkMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.36, 0.36),
  });

  const copper = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    metalness: 0.92,
    roughness: copperMaps ? 1.0 : 0.30,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.20, 0.20),
  });

  const technicalBlue = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.technicalBlue,
    metalness: 0.48,
    roughness: techBlueMaps ? 1.0 : 0.42,
    roughnessMap: techBlueMaps?.roughnessMap ?? null,
    normalMap: techBlueMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  return {
    brushedAluminum,
    stainlessTrim,
    graphite,
    graphiteDark,
    copper,
    technicalBlue,
    // Shared procedural CanvasTextures remain globally cached across discipline switches
    dispose: () => {
      brushedAluminum.dispose();
      stainlessTrim.dispose();
      graphite.dispose();
      graphiteDark.dispose();
      copper.dispose();
      technicalBlue.dispose();
    },
  };
}
