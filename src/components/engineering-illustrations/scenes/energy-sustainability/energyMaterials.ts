import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';

export interface EnergyTextures {
  solarMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface EnergyMaterialSet {
  terrainTop: THREE.MeshStandardMaterial;
  terrainSide: THREE.MeshStandardMaterial;
  pathway: THREE.MeshStandardMaterial;
  turbineIvory: THREE.MeshStandardMaterial;
  turbineSteel: THREE.MeshStandardMaterial;
  solarCell: THREE.MeshStandardMaterial;
  solarFrame: THREE.MeshStandardMaterial;
  solarSheen: THREE.MeshStandardMaterial;
  cabinetBody: THREE.MeshStandardMaterial;
  cabinetDark: THREE.MeshStandardMaterial;
  copperBus: THREE.MeshStandardMaterial;
  buildingIvory: THREE.MeshStandardMaterial;
  buildingRoof: THREE.MeshStandardMaterial;
  windowLit: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  evLed: THREE.MeshStandardMaterial;
  converterLed: THREE.MeshStandardMaterial;
  batteryCells: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

function makeSolarTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#284B73';
    ctx.fillRect(0, 0, c.width, c.height);
    // Crisp photovoltaic wafer cell grid
    ctx.strokeStyle = 'rgba(205,222,240,0.48)';
    ctx.lineWidth = 3;
    for (let col = 1; col < 6; col++) {
      const x = (col / 6) * c.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, c.height);
      ctx.stroke();
    }
    for (let row = 1; row < 4; row++) {
      const y = (row / 4) * c.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }
    // Fine vertical silver busbars
    ctx.strokeStyle = 'rgba(247,244,236,0.18)';
    ctx.lineWidth = 1.4;
    for (let col = 0; col < 6; col++) {
      const x = ((col + 0.5) / 6) * c.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, c.height);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createEnergyMaterials(anisotropy: 4 | 8 | 16 = 8): {
  textures: EnergyTextures;
  materials: EnergyMaterialSet;
} {
  const solarMap = makeSolarTexture(anisotropy);
  // VR-23/VR-30: reuse globally cached 128x128 NoColorSpace maps from SharedMaterials
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);
  const mineralMaps = getSharedProceduralMaps('cast', 0.78, 0.94, 1.9, 2, 2);

  const terrainTop = new THREE.MeshStandardMaterial({
    color: '#718465',
    roughness: 0.9,
    metalness: 0.0,
  });

  const terrainSide = new THREE.MeshStandardMaterial({
    color: '#303A48',
    roughness: mineralMaps ? 1.0 : 0.88,
    roughnessMap: mineralMaps?.roughnessMap ?? null,
    normalMap: mineralMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.28, 0.28),
    metalness: 0.06,
  });

  const pathway = new THREE.MeshStandardMaterial({
    color: '#525861',
    roughness: mineralMaps ? 1.0 : 0.86,
    roughnessMap: mineralMaps?.roughnessMap ?? null,
    normalMap: mineralMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.24, 0.24),
    metalness: 0.04,
  });

  const turbineIvory = new THREE.MeshStandardMaterial({
    color: '#E4E7EA',
    roughness: 0.44,
    metalness: 0.08,
  });

  const turbineSteel = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.brushedAluminum,
    roughness: alumMaps ? 1.0 : 0.28,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
    metalness: 0.9,
  });

  const solarCell = new THREE.MeshPhysicalMaterial({
    color: '#FFFFFF',
    map: solarMap,
    roughness: 0.2,
    metalness: 0.44,
    clearcoat: 0.46,
    clearcoatRoughness: 0.18,
  });

  const solarFrame = new THREE.MeshStandardMaterial({
    color: '#A8AFB8',
    roughness: alumMaps ? 1.0 : 0.3,
    roughnessMap: alumMaps?.roughnessMap ?? null,
    normalMap: alumMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.2, 0.2),
    metalness: 0.86,
  });

  const solarSheen = new THREE.MeshStandardMaterial({
    color: '#F5C879',
    emissive: new THREE.Color('#F5C879'),
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const cabinetBody = new THREE.MeshStandardMaterial({
    color: '#DCE1E6',
    roughness: 0.48,
    metalness: 0.22,
  });

  const cabinetDark = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.graphite,
    roughness: graphiteMaps ? 1.0 : 0.56,
    roughnessMap: graphiteMaps?.roughnessMap ?? null,
    normalMap: graphiteMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.22, 0.22),
    metalness: 0.34,
  });

  const copperBus = new THREE.MeshStandardMaterial({
    color: ILLUSTRATION_PALETTE.copper,
    roughness: copperMaps ? 1.0 : 0.3,
    roughnessMap: copperMaps?.roughnessMap ?? null,
    normalMap: copperMaps?.normalMap ?? null,
    normalScale: new THREE.Vector2(0.18, 0.18),
    metalness: 0.84,
  });

  const buildingIvory = new THREE.MeshStandardMaterial({
    color: '#E7E2D6',
    roughness: 0.68,
    metalness: 0.08,
  });

  const buildingRoof = new THREE.MeshStandardMaterial({
    color: '#2B333E',
    roughness: 0.64,
    metalness: 0.24,
  });

  const windowLit = new THREE.MeshStandardMaterial({
    color: '#324256',
    emissive: new THREE.Color('#F5CE86'),
    emissiveIntensity: 0,
    roughness: 0.2,
    metalness: 0.5,
  });

  const lampGlow = new THREE.MeshStandardMaterial({
    color: '#5A554A',
    emissive: new THREE.Color('#F5CE86'),
    emissiveIntensity: 0,
    roughness: 0.25,
    metalness: 0.1,
  });

  const evLed = new THREE.MeshStandardMaterial({
    color: '#3D2F21',
    emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
    emissiveIntensity: 0,
    roughness: 0.25,
    metalness: 0.1,
  });

  const converterLed = evLed.clone();

  const batteryCells = [0, 1, 2, 3].map(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3B4854',
        emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
        emissiveIntensity: 0,
        roughness: 0.32,
        metalness: 0.25,
      }),
  );

  const all: THREE.Material[] = [
    terrainTop, terrainSide, pathway, turbineIvory, turbineSteel,
    solarCell, solarFrame, solarSheen, cabinetBody, cabinetDark,
    copperBus, buildingIvory, buildingRoof, windowLit, lampGlow,
    evLed, converterLed, ...batteryCells,
  ];

  return {
    textures: {
      solarMap,
      dispose: () => solarMap.dispose(),
    },
    materials: {
      terrainTop, terrainSide, pathway, turbineIvory, turbineSteel,
      solarCell, solarFrame, solarSheen, cabinetBody, cabinetDark,
      copperBus, buildingIvory, buildingRoof, windowLit, lampGlow,
      evLed, converterLed, batteryCells,
      dispose: () => {
        all.forEach((m) => m.dispose());
      },
    },
  };
}
