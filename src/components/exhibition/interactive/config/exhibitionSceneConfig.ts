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
