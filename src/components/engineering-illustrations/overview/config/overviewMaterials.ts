import * as THREE from 'three';
import { getSharedProceduralMaps } from '../../shared/proceduralTextures';

/**
 * Shared PBR material registry for IA-15 Connected Engineering Ecosystem.
 * Calibrated to exact physically based metallic/dielectric ranges with
 * selective MeshPhysicalMaterial clearcoat only on hero satin finishes
 * and a lightweight 256×160 procedural solar wafer CanvasTexture.
 */
export interface OverviewMaterials {
  platformTop: THREE.MeshStandardMaterial;
  platformMid: THREE.MeshStandardMaterial;
  platformSide: THREE.MeshStandardMaterial;
  platformTrim: THREE.MeshStandardMaterial;
  channelDark: THREE.MeshStandardMaterial;
  ivoryMatte: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  graphiteDark: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  orangeAccent: THREE.MeshStandardMaterial;
  orangePainted: THREE.MeshPhysicalMaterial;
  orangePulse: THREE.MeshBasicMaterial;
  pcbNavy: THREE.MeshStandardMaterial;
  pcbGreen: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  terrainGreen: THREE.MeshStandardMaterial;
  waterSlate: THREE.MeshStandardMaterial;
  biotechTeal: THREE.MeshPhysicalMaterial;
  biotechBlue: THREE.MeshStandardMaterial;
  biotechCoral: THREE.MeshStandardMaterial;
  solarBlue: THREE.MeshPhysicalMaterial;
  solarGlint: THREE.MeshBasicMaterial;
  signalRing: THREE.MeshBasicMaterial;
  windowGlow: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createMiniSolarTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#284B73';
    ctx.fillRect(0, 0, c.width, c.height);
    // Crisp photovoltaic wafer cell grid + fine silver busbars
    ctx.strokeStyle = 'rgba(218, 232, 248, 0.56)';
    ctx.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) {
      const x = (i / 4) * c.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, c.height);
      ctx.stroke();
    }
    for (let j = 1; j < 2; j++) {
      const y = (j / 2) * c.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(247, 244, 236, 0.22)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const x = ((i + 0.5) / 4) * c.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, c.height);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createOverviewMaterials(): OverviewMaterials {
  const list: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    list.push(m);
    return m;
  };
  const solarTex = createMiniSolarTexture();
  // VR-12/VR-16: reuse globally cached 128x128 NoColorSpace maps from SharedMaterials
  const alumMaps = getSharedProceduralMaps('brushed', 0.28, 0.44, 1.45, 2, 2);
  const trimMaps = getSharedProceduralMaps('brushed', 0.18, 0.32, 0.95, 2, 2);
  const graphiteMaps = getSharedProceduralMaps('cast', 0.48, 0.68, 1.5, 2, 2);
  const graphiteDarkMaps = getSharedProceduralMaps('cast', 0.56, 0.76, 1.65, 2, 2);
  const copperMaps = getSharedProceduralMaps('micro', 0.24, 0.38, 0.9, 2, 2);
  const mineralMaps = getSharedProceduralMaps('cast', 0.78, 0.94, 1.9, 2, 2);

  const platformTop = reg(
    new THREE.MeshStandardMaterial({
      color: '#2A3648',
      roughness: graphiteDarkMaps ? 1.0 : 0.72,
      roughnessMap: graphiteDarkMaps?.roughnessMap ?? null,
      normalMap: graphiteDarkMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.16, 0.16),
      metalness: 0.12,
    }),
  );

  // Recessed intermediate technical layer between upper deck & lower chassis
  const platformMid = reg(
    new THREE.MeshStandardMaterial({
      color: '#46566C',
      roughness: graphiteMaps ? 1.0 : 0.44,
      roughnessMap: graphiteMaps?.roughnessMap ?? null,
      normalMap: graphiteMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.22, 0.22),
      metalness: 0.72,
    }),
  );

  const platformSide = reg(
    new THREE.MeshStandardMaterial({
      color: '#1C2636',
      roughness: 0.76,
      metalness: 0.18,
    }),
  );

  const platformTrim = reg(
    new THREE.MeshStandardMaterial({
      color: '#B7C1CD',
      roughness: 0.34,
      metalness: 0.88,
    }),
  );

  const channelDark = reg(
    new THREE.MeshStandardMaterial({
      color: '#141D2B',
      roughness: 0.88,
      metalness: 0.06,
    }),
  );

  const ivoryMatte = reg(
    new THREE.MeshStandardMaterial({
      color: '#E4E7EA',
      roughness: 0.52,
      metalness: 0.06,
    }),
  );

  const graphite = reg(
    new THREE.MeshStandardMaterial({
      color: '#303A48',
      roughness: graphiteMaps ? 1.0 : 0.52,
      roughnessMap: graphiteMaps?.roughnessMap ?? null,
      normalMap: graphiteMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.26, 0.26),
      metalness: 0.36,
    }),
  );

  const graphiteDark = reg(
    new THREE.MeshStandardMaterial({
      color: '#1E2531',
      roughness: graphiteDarkMaps ? 1.0 : 0.62,
      roughnessMap: graphiteDarkMaps?.roughnessMap ?? null,
      normalMap: graphiteDarkMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.28, 0.28),
      metalness: 0.28,
    }),
  );

  const steel = reg(
    new THREE.MeshStandardMaterial({
      color: '#7D8999',
      roughness: trimMaps ? 1.0 : 0.26,
      roughnessMap: trimMaps?.roughnessMap ?? null,
      normalMap: trimMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.18, 0.18),
      metalness: 0.92,
    }),
  );

  const aluminum = reg(
    new THREE.MeshStandardMaterial({
      color: '#B7C1CD',
      roughness: alumMaps ? 1.0 : 0.3,
      roughnessMap: alumMaps?.roughnessMap ?? null,
      normalMap: alumMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.22, 0.22),
      metalness: 0.9,
    }),
  );

  const copper = reg(
    new THREE.MeshStandardMaterial({
      color: '#BC8052',
      roughness: copperMaps ? 1.0 : 0.3,
      roughnessMap: copperMaps?.roughnessMap ?? null,
      normalMap: copperMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.18, 0.18),
      metalness: 0.88,
    }),
  );

  const orangeAccent = reg(
    new THREE.MeshStandardMaterial({
      color: '#FF8500',
      emissive: '#FF8500',
      emissiveIntensity: 0.2,
      roughness: 0.38,
      metalness: 0.08,
    }),
  );

  // Selective clearcoat satin paint ONLY on hero industrial robot body
  const orangePainted = reg(
    new THREE.MeshPhysicalMaterial({
      color: '#FF8500',
      roughness: 0.38,
      metalness: 0.06,
      clearcoat: 0.38,
      clearcoatRoughness: 0.28,
    }),
  );

  const orangePulse = reg(
    new THREE.MeshBasicMaterial({
      color: '#FFA03B',
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  );

  const pcbNavy = reg(
    new THREE.MeshStandardMaterial({
      color: '#1F304A',
      roughness: 0.54,
      metalness: 0.1,
    }),
  );

  const pcbGreen = reg(
    new THREE.MeshStandardMaterial({
      color: '#2A5246',
      roughness: 0.54,
      metalness: 0.1,
    }),
  );

  const concrete = reg(
    new THREE.MeshStandardMaterial({
      color: '#C4C5C1',
      roughness: mineralMaps ? 1.0 : 0.84,
      roughnessMap: mineralMaps?.roughnessMap ?? null,
      normalMap: mineralMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.32, 0.32),
      metalness: 0.0,
    }),
  );

  const concreteDark = reg(
    new THREE.MeshStandardMaterial({
      color: '#8E928E',
      roughness: mineralMaps ? 1.0 : 0.88,
      roughnessMap: mineralMaps?.roughnessMap ?? null,
      normalMap: mineralMaps?.normalMap ?? null,
      normalScale: new THREE.Vector2(0.36, 0.36),
      metalness: 0.0,
    }),
  );

  const terrainGreen = reg(
    new THREE.MeshStandardMaterial({
      color: '#718465',
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const waterSlate = reg(
    new THREE.MeshStandardMaterial({
      color: '#3D6080',
      roughness: 0.22,
      metalness: 0.3,
    }),
  );

  // Selective satin scientific polymer clearcoat on DNA helix backbone
  const biotechTeal = reg(
    new THREE.MeshPhysicalMaterial({
      color: '#448D87',
      emissive: '#1D4C47',
      emissiveIntensity: 0.16,
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.34,
      clearcoatRoughness: 0.26,
    }),
  );

  const biotechBlue = reg(
    new THREE.MeshStandardMaterial({
      color: '#5C82A8',
      roughness: 0.42,
      metalness: 0.0,
    }),
  );

  const biotechCoral = reg(
    new THREE.MeshStandardMaterial({
      color: '#CC7862',
      roughness: 0.44,
      metalness: 0.0,
    }),
  );

  // Selective clearcoat glass finish on photovoltaic solar panel surface
  const solarBlue = reg(
    new THREE.MeshPhysicalMaterial({
      color: solarTex ? '#FFFFFF' : '#284B73',
      map: solarTex ?? undefined,
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 0.48,
      clearcoatRoughness: 0.18,
    }),
  );

  const solarGlint = reg(
    new THREE.MeshBasicMaterial({
      color: '#F5C879',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const signalRing = reg(
    new THREE.MeshBasicMaterial({
      color: '#FFA03B',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const windowGlow = reg(
    new THREE.MeshStandardMaterial({
      color: '#E5DCC9',
      emissive: '#F5C879',
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.08,
    }),
  );

  return {
    platformTop,
    platformMid,
    platformSide,
    platformTrim,
    channelDark,
    ivoryMatte,
    graphite,
    graphiteDark,
    steel,
    aluminum,
    copper,
    orangeAccent,
    orangePainted,
    orangePulse,
    pcbNavy,
    pcbGreen,
    concrete,
    concreteDark,
    terrainGreen,
    waterSlate,
    biotechTeal,
    biotechBlue,
    biotechCoral,
    solarBlue,
    solarGlint,
    signalRing,
    windowGlow,
    dispose: () => {
      list.forEach((m) => m.dispose());
      solarTex?.dispose();
    },
  };
}
