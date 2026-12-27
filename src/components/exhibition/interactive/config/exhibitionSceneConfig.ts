import type { CameraPreset, ExhibitionQualityTier, Vec3 } from '../types/exhibition.types';

export const EXHIBITION_BRAND = {
  eventName: 'RRGI EXHIBITION 2026',
  institution: 'RRGI',
  year: '2026',
  eyebrow: 'EXHIBITION THEMES',
  heading: {
    line1: 'Seven Disciplines.',
    line2Emphasis: 'One',
    line2Rest: ' Future.',
  },
  description:
    'Explore seven engineering disciplines through interactive demonstrations, innovative prototypes and immersive technology showcases.',
} as const;

export const EXHIBITION_PALETTE = {
  deepNavy: '#101827',
  brandNavy: '#101B35',
  slateNavy: '#202C40',
  mutedBlueGrey: '#465366',
  softSlate: '#697586',
  navyPlate: '#1A2847',
  industrialNavy: '#243354',
  charcoal: '#171D28',
  warmIvory: '#F0ECE2',
  ivorySurface: '#F7F4EC',
  ivorySubtle: '#E8E3D7',
  signatureOrange: '#FF8500',
  editorialRed: '#C93632',
  brushedAluminium: '#A4AEBA',
  stainlessSteel: '#C5CDD6',
  concrete: '#8F96A0',
  labWhite: '#EDEFF2',
  pcbEmerald: '#183D32',
  warmLight: '#FFF5E6',
  coolRim: '#C9DAF2',
  // Restrained discipline indicator accents (never neon)
  accentComputing: '#4D7EA8',
  accentRobotics: '#FF8500',
  accentMechanical: '#95A2B0',
  accentElectronics: '#3C7DA8',
  accentCivil: '#A6835B',
  accentBiotech: '#2D8C85',
  accentSustainability: '#4A8B5C',
} as const;

/**
 * Connected seven-stall architectural hall dimensions & master layout.
 * Rear row (01, 02, 03) sits at z = -3.45 facing +Z.
 * Lateral row (07, 04) frames the central walkway at x = ±5.85, z = -0.1.
 * Front flanking pair (06, 05) opens outward beside the Main Entrance Gate.
 * All stalls sit flush on top of the architectural plinth (y = 0).
 */
export const EXHIBITION_SCENE_CONFIG = {
  platform: {
    width: 15.8,
    depth: 12.2,
    deckThickness: 0.34,
    baseThickness: 0.24,
    baseMargin: 0.42,
    centerZ: 0.35,
    floorTopY: 0,
  },
  walkway: {
    mainWidth: 2.8,
    mainStartZ: 5.55,
    mainEndZ: -2.0,
    crossWidth: 10.6,
    crossDepth: 2.1,
    crossZ: -0.65,
    elevation: 0.014,
  },
  entranceGate: {
    position: [0, 0, 5.45] as Vec3,
    spanWidth: 3.16,
    columnWidth: 0.18,
    columnDepth: 0.2,
    clearanceHeight: 2.24,
    fasciaHeight: 0.44,
    fasciaDepth: 0.24,
  },
  stallHeights: {
    rear: 2.18,
    lateral: 2.02,
    front: 1.88,
  },
  floorEnvironment: {
    cycloramaRadius: 72,
    floorRadius: 58,
    shadowCatcherRadius: 30,
    fogColor: '#1C283B',
    fogNear: 30,
    fogFar: 68,
  },
  overviewCamera: {
    position: [0.0, 8.8, 16.2] as Vec3,
    target: [0.0, 0.95, 0.0] as Vec3,
    fov: 44,
    transitionDuration: 1.2,
  } satisfies CameraPreset,
  cameraBounds: {
    minDistance: 2.4,
    maxDistance: 22.0,
    minY: 0.75,
    maxY: 14.0,
  },
  fontFamilies: {
    display:
      '"Space Grotesk Variable", "Space Grotesk", "Manrope Variable", system-ui, sans-serif',
    body: '"Manrope Variable", "Manrope", system-ui, sans-serif',
  },
} as const;

export const QUALITY_TIER_ORDER: readonly ExhibitionQualityTier[] = [
  'HIGH',
  'BALANCED',
  'LOW',
  'FALLBACK',
] as const;
