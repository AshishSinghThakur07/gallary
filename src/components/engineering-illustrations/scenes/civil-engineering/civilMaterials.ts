import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';

export interface CivilMaterialSet {
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  steelGirder: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  markingIvory: THREE.MeshStandardMaterial;
  cableSteel: THREE.MeshStandardMaterial;
  terrainTop: THREE.MeshStandardMaterial;
  soilMid: THREE.MeshStandardMaterial;
  bedrock: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  carBody: THREE.MeshStandardMaterial;
  carGlass: THREE.MeshStandardMaterial;
  loadDeck: THREE.MeshStandardMaterial;
  loadCable: THREE.MeshStandardMaterial;
  loadPylon: THREE.MeshStandardMaterial;
  loadFoundation: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createCivilMaterials(): CivilMaterialSet {
  // VR-12/VR-14: tactile mineral normal/roughness maps (zero mesh displacement keeping car tires flush)
  const mineralMaps = getSharedProceduralMaps('cast', 0.78, 0.94, 1.9, 2, 2);
  const trimMaps = getSharedProceduralMaps('brushed', 0.18, 0.32, 0.95, 2, 2);

  const concrete = new THREE.MeshStandardMaterial({
    color: '#C4C5C1',
    roughness: mineralMaps ? 1.0 : 0.84,
    roughnessMap: mineralMaps?.roughnessMap ?? null,
    normalMap: mineralMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.32, 0.32),
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    color: '#939691',
    roughness: mineralMaps ? 1.0 : 0.88,
    roughnessMap: mineralMaps?.roughnessMap ?? null,
    normalMap: mineralMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.36, 0.36),
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });

  const steelGirder = new THREE.MeshStandardMaterial({
    color: '#7D8999',
    roughness: trimMaps ? 1.0 : 0.28,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
    metalness: 0.9,
    transparent: true,
    opacity: 1,
  });

  const asphalt = new THREE.MeshStandardMaterial({
    color: '#343A40',
    roughness: mineralMaps ? 1.0 : 0.88,
    roughnessMap: mineralMaps?.roughnessMap ?? null,
    normalMap: mineralMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.28, 0.28),
    metalness: 0.05,
    transparent: true,
    opacity: 1,
  });

  const markingIvory = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.ivory,
    roughness: 0.7,
    metalness: 0.02,
    transparent: true,
    opacity: 1,
  });

  const cableSteel = new THREE.MeshStandardMaterial({
    color: '#C2C8D0',
    roughness: 0.28,
    metalness: 0.9,
    transparent: true,
    opacity: 1,
  });

  const terrainTop = new THREE.MeshStandardMaterial({
    color: '#718465',
    roughness: 0.9,
    metalness: 0.0,
  });

  const soilMid = new THREE.MeshStandardMaterial({
    color: '#5B5649',
    roughness: 0.94,
    metalness: 0.02,
  });

  const bedrock = new THREE.MeshStandardMaterial({
    color: '#3C4148',
    roughness: 0.9,
    metalness: 0.08,
  });

  const water = new THREE.MeshStandardMaterial({
    color: '#3D6180',
    roughness: 0.2,
    metalness: 0.3,
    transparent: true,
    opacity: 0.86,
  });

  const carBody = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.ivory,
    roughness: 0.35,
    metalness: 0.3,
    transparent: true,
    opacity: 1,
  });

  const carGlass = new THREE.MeshStandardMaterial({
    color: '#1C2942',
    roughness: 0.16,
    metalness: 0.7,
    transparent: true,
    opacity: 1,
  });

  // Separate materials typed safely as MeshStandardMaterial for emissive load highlighting
  const loadDeck = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.orange,
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const loadCable = loadDeck.clone();
  const loadPylon = loadDeck.clone();
  const loadFoundation = loadDeck.clone();

  return {
    concrete,
    concreteDark,
    steelGirder,
    asphalt,
    markingIvory,
    cableSteel,
    terrainTop,
    soilMid,
    bedrock,
    water,
    carBody,
    carGlass,
    loadDeck,
    loadCable,
    loadPylon,
    loadFoundation,
    dispose: () => {
      concrete.dispose();
      concreteDark.dispose();
      steelGirder.dispose();
      asphalt.dispose();
      markingIvory.dispose();
      cableSteel.dispose();
      terrainTop.dispose();
      soilMid.dispose();
      bedrock.dispose();
      water.dispose();
      carBody.dispose();
      carGlass.dispose();
      loadDeck.dispose();
      loadCable.dispose();
      loadPylon.dispose();
      loadFoundation.dispose();
    },
  };
}
