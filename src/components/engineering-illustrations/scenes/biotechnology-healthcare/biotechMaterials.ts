import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';

export interface BiotechMaterialSet {
  // Microscope (Laboratory Scale)
  labWhite: THREE.MeshStandardMaterial;
  labGraphite: THREE.MeshStandardMaterial;
  labAluminum: THREE.MeshStandardMaterial;
  labGlass: THREE.MeshStandardMaterial;
  specimenStain: THREE.MeshStandardMaterial;
  stageLight: THREE.MeshStandardMaterial;
  // Cell (Cellular Scale)
  membrane: THREE.MeshStandardMaterial;
  cytoplasm: THREE.MeshStandardMaterial;
  nucleus: THREE.MeshStandardMaterial;
  mitochondria: THREE.MeshStandardMaterial;
  chromosome: THREE.MeshStandardMaterial;
  // DNA (Molecular Scale)
  backboneA: THREE.MeshStandardMaterial;
  backboneB: THREE.MeshStandardMaterial;
  baseA: THREE.MeshStandardMaterial;
  baseT: THREE.MeshStandardMaterial;
  baseG: THREE.MeshStandardMaterial;
  baseC: THREE.MeshStandardMaterial;
  scanRing: THREE.MeshStandardMaterial;
  irisRing: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createBiotechMaterials(): BiotechMaterialSet {
  // VR-21/VR-23: cached metal/graphite micro-maps ONLY; optical glass stays clean
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);

  const labWhite = new THREE.MeshStandardMaterial({
    color: '#E4E7EA',
    roughness: 0.42,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });

  const labGraphite = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.graphite,
    roughness: graphiteMaps ? 1.0 : 0.56,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
    metalness: 0.28,
    transparent: true,
    opacity: 1,
  });

  const labAluminum = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    roughness: alumMaps ? 1.0 : 0.28,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
    metalness: 0.88,
    transparent: true,
    opacity: 1,
  });

  const labGlass = new THREE.MeshStandardMaterial({
    color: '#CBE2E4',
    roughness: 0.14,
    metalness: 0.15,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });

  const specimenStain = new THREE.MeshStandardMaterial({
    color: '#B77D89',
    roughness: 0.48,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88,
  });

  const stageLight = new THREE.MeshStandardMaterial({
    color: '#6BB8BD',
    emissive: new THREE.Color('#79BFC5'),
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 1,
  });

  // Cellular Scale (muted biological teal, soft cyan, cellular rose)
  const membrane = new THREE.MeshStandardMaterial({
    color: '#408B83',
    roughness: 0.36,
    metalness: 0.08,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const cytoplasm = new THREE.MeshStandardMaterial({
    color: '#2A4E59',
    roughness: 0.65,
    metalness: 0.04,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const nucleus = new THREE.MeshStandardMaterial({
    color: '#B77D89',
    roughness: 0.42,
    metalness: 0.08,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const mitochondria = new THREE.MeshStandardMaterial({
    color: '#D28F62',
    roughness: 0.46,
    metalness: 0.08,
    transparent: true,
    opacity: 0,
  });

  const chromosome = new THREE.MeshStandardMaterial({
    color: '#E6DDD0',
    emissive: new THREE.Color('#B77D89'),
    emissiveIntensity: 0.16,
    roughness: 0.4,
    metalness: 0.1,
    transparent: true,
    opacity: 0,
  });

  // Molecular Scale (IA-15 satin scientific polymer finish)
  const backboneA = new THREE.MeshPhysicalMaterial({
    color: '#448D87',
    roughness: 0.34,
    metalness: 0.0,
    clearcoat: 0.32,
    clearcoatRoughness: 0.26,
    transparent: true,
    opacity: 0,
  });

  const backboneB = new THREE.MeshPhysicalMaterial({
    color: '#527EA8',
    roughness: 0.34,
    metalness: 0.0,
    clearcoat: 0.32,
    clearcoatRoughness: 0.26,
    transparent: true,
    opacity: 0,
  });

  const baseA = new THREE.MeshStandardMaterial({
    color: '#79BFC5',
    roughness: 0.38,
    metalness: 0.16,
    transparent: true,
    opacity: 0,
  });

  const baseT = new THREE.MeshStandardMaterial({
    color: '#B77D89',
    roughness: 0.38,
    metalness: 0.16,
    transparent: true,
    opacity: 0,
  });

  const baseG = new THREE.MeshStandardMaterial({
    color: '#D9A76C',
    roughness: 0.38,
    metalness: 0.16,
    transparent: true,
    opacity: 0,
  });

  const baseC = new THREE.MeshStandardMaterial({
    color: '#E8EBEF',
    roughness: 0.38,
    metalness: 0.16,
    transparent: true,
    opacity: 0,
  });

  const scanRing = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.orange,
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 1.25,
    roughness: 0.25,
    metalness: 0.2,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const irisRing = new THREE.MeshStandardMaterial({
    color: '#79BFC5',
    emissive: new THREE.Color('#79BFC5'),
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const all: THREE.Material[] = [
    labWhite, labGraphite, labAluminum, labGlass, specimenStain, stageLight,
    membrane, cytoplasm, nucleus, mitochondria, chromosome,
    backboneA, backboneB, baseA, baseT, baseG, baseC, scanRing, irisRing,
  ];

  return {
    labWhite, labGraphite, labAluminum, labGlass, specimenStain, stageLight,
    membrane, cytoplasm, nucleus, mitochondria, chromosome,
    backboneA, backboneB, baseA, baseT, baseG, baseC, scanRing, irisRing,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}
