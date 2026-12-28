import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';
import type { ElectronicsTextures } from './electronicsTextures';

export interface ElectronicsMaterialSet {
  txPcb: THREE.MeshStandardMaterial;
  rxPcb: THREE.MeshStandardMaterial;
  pcbEdge: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  mcuBody: THREE.MeshStandardMaterial;
  mcuTop: THREE.MeshStandardMaterial;
  mcuRing: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  ceramicCap: THREE.MeshStandardMaterial;
  resistorBody: THREE.MeshStandardMaterial;
  txPowerLed: THREE.MeshStandardMaterial;
  rxDataLed: THREE.MeshStandardMaterial;
  txAntGlow: THREE.MeshStandardMaterial;
  rxAntGlow: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createElectronicsMaterials(
  textures: ElectronicsTextures,
): ElectronicsMaterialSet {
  // VR-23/VR-30: share cached 128x128 NoColorSpace maps across metal/graphite parts
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);

  const txPcb = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.txPcbMap,
    roughness: 0.56,
    metalness: 0.1,
  });

  const rxPcb = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.rxPcbMap,
    roughness: 0.56,
    metalness: 0.1,
  });

  const pcbEdge = new THREE.MeshStandardMaterial({
    color: '#193029',
    roughness: 0.72,
    metalness: 0.1,
  });

  const copper = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    metalness: 0.85,
    roughness: copperMaps ? 1.0 : 0.28,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  const mcuBody = new THREE.MeshStandardMaterial({
    color: '#222832',
    metalness: 0.22,
    roughness: 0.56,
  });

  const mcuTop = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    map: textures.mcuTopMap,
    roughness: 0.5,
    metalness: 0.18,
  });

  const mcuRing = new THREE.MeshStandardMaterial({
    color: '#344154',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.34,
    metalness: 0.3,
  });

  const aluminum = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    metalness: 0.9,
    roughness: alumMaps ? 1.0 : 0.24,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.2, 0.2),
  });

  const graphite = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.graphite,
    metalness: 0.3,
    roughness: graphiteMaps ? 1.0 : 0.56,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.24, 0.24),
  });

  const ceramicCap = new THREE.MeshStandardMaterial({
    color: '#9C7A52',
    metalness: 0.25,
    roughness: 0.45,
  });

  const resistorBody = new THREE.MeshStandardMaterial({
    color: '#2C3D54',
    metalness: 0.2,
    roughness: 0.54,
  });

  const txPowerLed = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.26,
    metalness: 0.08,
  });

  const rxDataLed = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.26,
    metalness: 0.08,
  });

  const txAntGlow = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.26,
    metalness: 0.1,
  });

  const rxAntGlow = new THREE.MeshStandardMaterial({
    color: '#46321F',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.26,
    metalness: 0.1,
  });

  return {
    txPcb,
    rxPcb,
    pcbEdge,
    copper,
    mcuBody,
    mcuTop,
    mcuRing,
    aluminum,
    graphite,
    ceramicCap,
    resistorBody,
    txPowerLed,
    rxDataLed,
    txAntGlow,
    rxAntGlow,
    dispose: () => {
      txPcb.dispose();
      rxPcb.dispose();
      pcbEdge.dispose();
      copper.dispose();
      mcuBody.dispose();
      mcuTop.dispose();
      mcuRing.dispose();
      aluminum.dispose();
      graphite.dispose();
      ceramicCap.dispose();
      resistorBody.dispose();
      txPowerLed.dispose();
      rxDataLed.dispose();
      txAntGlow.dispose();
      rxAntGlow.dispose();
    },
  };
}
