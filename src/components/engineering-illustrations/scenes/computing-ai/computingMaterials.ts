import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';
import type { ComputingTextures } from './computingTextures';

export interface ComputingMaterialSet {
  pcbBody: THREE.MeshStandardMaterial;
  pcbEdgeCopper: THREE.MeshStandardMaterial;
  socketHousing: THREE.MeshStandardMaterial;
  socketMetal: THREE.MeshStandardMaterial;
  goldPin: THREE.MeshStandardMaterial;
  substrate: THREE.MeshStandardMaterial;
  dieSilicon: THREE.MeshStandardMaterial;
  ihsAluminum: THREE.MeshStandardMaterial;
  ihsEdge: THREE.MeshStandardMaterial;
  heatsinkAluminum: THREE.MeshStandardMaterial;
  capacitorCan: THREE.MeshStandardMaterial;
  chokeBody: THREE.MeshStandardMaterial;
  memoryBody: THREE.MeshStandardMaterial;
  memoryBar: THREE.MeshStandardMaterial;
  socketIndicator: THREE.MeshStandardMaterial;
  ihsSeamGlow: THREE.MeshStandardMaterial;
  copperTrace: THREE.MeshStandardMaterial;
  chipsetPlate: THREE.MeshStandardMaterial;
  graphiteDark: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createComputingMaterials(
  textures: ComputingTextures,
): ComputingMaterialSet {
  // VR-23/VR-30: share cached 128x128 NoColorSpace maps across metal/graphite parts
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const trimMaps = getSharedProceduralMaps('brushed', 0.18, 0.32, 0.95, 2, 2);
  const graphiteDarkMaps = getSharedProceduralMaps('cast', 0.56, 0.76, 1.65, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);

  const pcbBody = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.pcbMap,
    roughness: 0.62,
    metalness: 0.14,
  });

  const pcbEdgeCopper = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    metalness: 0.82,
    roughness: copperMaps ? 1.0 : 0.34,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const socketHousing = new THREE.MeshStandardMaterial({
    color: '#303A48',
    metalness: 0.28,
    roughness: 0.5,
  });

  const socketMetal = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.aluminumLight,
    metalness: 0.9,
    roughness: trimMaps ? 1.0 : 0.25,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.16, 0.16),
  });

  const goldPin = new THREE.MeshStandardMaterial({
    color: '#CFA05C',
    metalness: 0.94,
    roughness: 0.24,
  });

  const substrate = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.substrateMap,
    roughness: 0.52,
    metalness: 0.2,
  });

  const dieSilicon = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.dieColorMap,
    roughnessMap: textures.dieRoughnessMap,
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveMap: textures.dieEmissiveMap,
    emissiveIntensity: 0.12,
    metalness: 0.72,
    roughness: 0.28,
  });

  const ihsAluminum = new THREE.MeshPhysicalMaterial({
    color: '#FFFFFF',
    map: textures.ihsColorMap,
    roughnessMap: textures.ihsRoughnessMap,
    metalness: 0.9,
    roughness: 0.28,
    clearcoat: 0.16,
    clearcoatRoughness: 0.32,
  });

  const ihsEdge = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    metalness: 0.92,
    roughness: trimMaps ? 1.0 : 0.24,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.16, 0.16),
  });

  const heatsinkAluminum = new THREE.MeshStandardMaterial({
    color: '#8D96A3',
    metalness: 0.84,
    roughness: alumMaps ? 1.0 : 0.34,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
  });

  const capacitorCan = new THREE.MeshStandardMaterial({
    color: '#B6BDC7',
    metalness: 0.88,
    roughness: trimMaps ? 1.0 : 0.24,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.14, 0.14),
  });

  const chokeBody = new THREE.MeshStandardMaterial({
    color: '#3A4658',
    metalness: 0.38,
    roughness: 0.48,
  });

  const memoryBody = new THREE.MeshStandardMaterial({
    color: '#303D50',
    metalness: 0.48,
    roughness: 0.4,
  });

  const memoryBar = new THREE.MeshStandardMaterial({
    color: '#3D4859',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    metalness: 0.2,
    roughness: 0.35,
  });

  const socketIndicator = new THREE.MeshStandardMaterial({
    color: '#3B2C20',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    metalness: 0.1,
    roughness: 0.3,
  });

  const ihsSeamGlow = new THREE.MeshStandardMaterial({
    color: '#3A4352',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    metalness: 0.5,
    roughness: 0.3,
  });

  const copperTrace = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    metalness: 0.84,
    roughness: copperMaps ? 1.0 : 0.3,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.16, 0.16),
    emissive: new THREE.Color('#B77B48'),
    emissiveIntensity: 0.06,
  });

  const chipsetPlate = new THREE.MeshStandardMaterial({
    color: '#263042',
    metalness: 0.62,
    roughness: 0.36,
  });

  const graphiteDark = new THREE.MeshStandardMaterial({
    color: '#2C3544',
    metalness: 0.28,
    roughness: graphiteDarkMaps ? 1.0 : 0.56,
    roughnessMap: graphiteDarkMaps?.roughnessMap ?? null,
    normalMap: graphiteDarkMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.24, 0.24),
  });

  return {
    pcbBody,
    pcbEdgeCopper,
    socketHousing,
    socketMetal,
    goldPin,
    substrate,
    dieSilicon,
    ihsAluminum,
    ihsEdge,
    heatsinkAluminum,
    capacitorCan,
    chokeBody,
    memoryBody,
    memoryBar,
    socketIndicator,
    ihsSeamGlow,
    copperTrace,
    chipsetPlate,
    graphiteDark,
    dispose: () => {
      pcbBody.dispose();
      pcbEdgeCopper.dispose();
      socketHousing.dispose();
      socketMetal.dispose();
      goldPin.dispose();
      substrate.dispose();
      dieSilicon.dispose();
      ihsAluminum.dispose();
      ihsEdge.dispose();
      heatsinkAluminum.dispose();
      capacitorCan.dispose();
      chokeBody.dispose();
      memoryBody.dispose();
      memoryBar.dispose();
      socketIndicator.dispose();
      ihsSeamGlow.dispose();
      copperTrace.dispose();
      chipsetPlate.dispose();
      graphiteDark.dispose();
    },
  };
}
