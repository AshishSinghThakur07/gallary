import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';

export interface RoboticsMaterialSet {
  armOrange: THREE.MeshStandardMaterial;
  housingGraphite: THREE.MeshStandardMaterial;
  housingDark: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  workstationDeck: THREE.MeshStandardMaterial;
  fixturePlate: THREE.MeshStandardMaterial;
  alignmentBrass: THREE.MeshStandardMaterial;
  cableRubber: THREE.MeshStandardMaterial;
  baseLed: THREE.MeshStandardMaterial;
  sensorLed: THREE.MeshStandardMaterial;
  fixtureLed: THREE.MeshStandardMaterial;
  workpieceBody: THREE.MeshStandardMaterial;
  workpieceCollar: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Physically based matte industrial robotics materials matching RRGI palette:
 * matte orange structural shells, graphite servo housings, brushed steel &
 * aluminum joints — zero glossy plastic or excessive chrome.
 */
export function createRoboticsMaterials(): RoboticsMaterialSet {
  // VR-12/VR-16: cached directional metal & cast maps; painted orange housing stays non-anisotropic
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const trimMaps = getSharedProceduralMaps('brushed', 0.18, 0.32, 0.95, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);
  const graphiteDarkMaps = getSharedProceduralMaps('cast', 0.56, 0.76, 1.65, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);

  const armOrange = new THREE.MeshPhysicalMaterial({
    color: ILLUSTRATION_PALETTE.orange,
    metalness: 0.06,
    roughness: 0.38,
    clearcoat: 0.38,
    clearcoatRoughness: 0.26,
  });

  const housingGraphite = new THREE.MeshStandardMaterial({
    color: '#303A48',
    metalness: 0.36,
    roughness: graphiteMaps ? 1.0 : 0.48,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.24, 0.24),
  });

  const housingDark = new THREE.MeshStandardMaterial({
    color: '#222A36',
    metalness: 0.3,
    roughness: graphiteDarkMaps ? 1.0 : 0.54,
    roughnessMap: graphiteDarkMaps?.roughnessMap ?? null,
    normalMap: graphiteDarkMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.26, 0.26),
  });

  const aluminum = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    metalness: 0.9,
    roughness: alumMaps ? 1.0 : 0.28,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
  });

  const steel = new THREE.MeshStandardMaterial({
    color: '#7D8999',
    metalness: 0.92,
    roughness: trimMaps ? 1.0 : 0.24,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const workstationDeck = new THREE.MeshStandardMaterial({
    color: '#2D3646',
    metalness: 0.26,
    roughness: graphiteDarkMaps ? 1.0 : 0.56,
    roughnessMap: graphiteDarkMaps?.roughnessMap ?? null,
    normalMap: graphiteDarkMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.2, 0.2),
  });

  const fixturePlate = new THREE.MeshStandardMaterial({
    color: '#485364',
    metalness: 0.72,
    roughness: alumMaps ? 1.0 : 0.32,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
  });

  const alignmentBrass = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    metalness: 0.82,
    roughness: copperMaps ? 1.0 : 0.32,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const cableRubber = new THREE.MeshStandardMaterial({
    color: '#151921',
    metalness: 0.08,
    roughness: 0.82,
  });

  const baseLed = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.3,
    metalness: 0.1,
  });

  const sensorLed = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.28,
    metalness: 0.1,
  });

  const fixtureLed = new THREE.MeshStandardMaterial({
    color: '#3B2F23',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.28,
    metalness: 0.1,
  });

  const workpieceBody = new THREE.MeshStandardMaterial({
    color: '#C9D0D8',
    metalness: 0.9,
    roughness: 0.22,
    transparent: true,
    opacity: 1,
  });

  const workpieceCollar = new THREE.MeshStandardMaterial({
    color: '#2D3746',
    metalness: 0.55,
    roughness: 0.38,
    transparent: true,
    opacity: 1,
  });

  return {
    armOrange,
    housingGraphite,
    housingDark,
    aluminum,
    steel,
    workstationDeck,
    fixturePlate,
    alignmentBrass,
    cableRubber,
    baseLed,
    sensorLed,
    fixtureLed,
    workpieceBody,
    workpieceCollar,
    dispose: () => {
      armOrange.dispose();
      housingGraphite.dispose();
      housingDark.dispose();
      aluminum.dispose();
      steel.dispose();
      workstationDeck.dispose();
      fixturePlate.dispose();
      alignmentBrass.dispose();
      cableRubber.dispose();
      baseLed.dispose();
      sensorLed.dispose();
      fixtureLed.dispose();
      workpieceBody.dispose();
      workpieceCollar.dispose();
    },
  };
}
