import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';

export interface MechanicalMaterialSet {
  blockGraphite: THREE.MeshStandardMaterial;
  blockMachined: THREE.MeshStandardMaterial;
  linerSteel: THREE.MeshStandardMaterial;
  crankSteel: THREE.MeshStandardMaterial;
  pistonAluminum: THREE.MeshStandardMaterial;
  pistonRing: THREE.MeshStandardMaterial;
  rodForged: THREE.MeshStandardMaterial;
  headAluminum: THREE.MeshStandardMaterial;
  valveCover: THREE.MeshStandardMaterial;
  gearDrive: THREE.MeshStandardMaterial;
  gearDriven: THREE.MeshStandardMaterial;
  copperBearing: THREE.MeshStandardMaterial;
  accentOrange: THREE.MeshStandardMaterial;
  statusLed: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMechanicalMaterials(): MechanicalMaterialSet {
  // VR-12/VR-16: share cached 128x128 NoColorSpace directional brushed & cast maps
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const trimMaps = getSharedProceduralMaps('brushed', 0.18, 0.32, 0.95, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);

  const blockGraphite = new THREE.MeshStandardMaterial({
    color: '#303A48',
    metalness: 0.46,
    roughness: graphiteMaps ? 1.0 : 0.48,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.32, 0.32),
  });

  const blockMachined = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    metalness: 0.9,
    roughness: alumMaps ? 1.0 : 0.26,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.24, 0.24),
  });

  const linerSteel = new THREE.MeshStandardMaterial({
    color: '#7D8999',
    metalness: 0.92,
    roughness: trimMaps ? 1.0 : 0.22,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.16, 0.16),
  });

  const crankSteel = new THREE.MeshStandardMaterial({
    color: '#8B96A4',
    metalness: 0.94,
    roughness: trimMaps ? 1.0 : 0.22,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.2, 0.2),
  });

  const pistonAluminum = new THREE.MeshStandardMaterial({
    color: '#CDD5DF',
    metalness: 0.92,
    roughness: trimMaps ? 1.0 : 0.2,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const pistonRing = new THREE.MeshStandardMaterial({
    color: '#222831',
    metalness: 0.72,
    roughness: 0.36,
  });

  const rodForged = new THREE.MeshStandardMaterial({
    color: '#6E7886',
    metalness: 0.8,
    roughness: graphiteMaps ? 1.0 : 0.34,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
  });

  const headAluminum = new THREE.MeshStandardMaterial({
    color: '#A1A9B3',
    metalness: 0.84,
    roughness: alumMaps ? 1.0 : 0.3,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
  });

  const valveCover = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.graphite,
    metalness: 0.36,
    roughness: graphiteMaps ? 1.0 : 0.48,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.24, 0.24),
  });

  const gearDrive = new THREE.MeshStandardMaterial({
    color: '#8E99A7',
    metalness: 0.92,
    roughness: trimMaps ? 1.0 : 0.24,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const gearDriven = new THREE.MeshStandardMaterial({
    color: '#6E7A89',
    metalness: 0.9,
    roughness: trimMaps ? 1.0 : 0.26,
    roughnessMap: trimMaps?.roughnessMap ?? null,
    normalMap: trimMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.2, 0.2),
  });

  const copperBearing = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    metalness: 0.85,
    roughness: copperMaps ? 1.0 : 0.3,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const accentOrange = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.orange,
    metalness: 0.16,
    roughness: 0.42,
  });

  const statusLed = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.3,
    metalness: 0.1,
  });

  return {
    blockGraphite,
    blockMachined,
    linerSteel,
    crankSteel,
    pistonAluminum,
    pistonRing,
    rodForged,
    headAluminum,
    valveCover,
    gearDrive,
    gearDriven,
    copperBearing,
    accentOrange,
    statusLed,
    dispose: () => {
      blockGraphite.dispose();
      blockMachined.dispose();
      linerSteel.dispose();
      crankSteel.dispose();
      pistonAluminum.dispose();
      pistonRing.dispose();
      rodForged.dispose();
      headAluminum.dispose();
      valveCover.dispose();
      gearDrive.dispose();
      gearDriven.dispose();
      copperBearing.dispose();
      accentOrange.dispose();
      statusLed.dispose();
    },
  };
}
