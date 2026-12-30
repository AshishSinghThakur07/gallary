/**
 * RRGI TECHEXPO — Grand Ceremonial Stage Configuration.
 * Centralized palette, timing constants, 4 hardware quality presets,
 * 3 intensity profiles, 9 presentation routes, and 17 event screen presets.
 * Zero fabricated names, winners, amounts, or dates.
 */

export const CEREMONY_PALETTE = {
  royalBurgundy: '#650F20',
  deepMaroon: '#420A16',
  imperialRed: '#941F30',
  champagneGold: '#D6B36A',
  metallicGold: '#D4AF37',
  highlightGold: '#FFE7A3',
  antiqueGold: '#A67C32',
  royalIvory: '#F6F2E9',
  marbleCream: '#E8E1D4',
  warmWhite: '#FFFCF5',
  charcoal: '#242322',
  obsidian: '#191919',
  silver: '#CFD4D8',
  bronze: '#B07B56',
  greenery: '#5D7054',
} as const;

export const CEREMONY_TIMING = {
  loopDurationSec: 60,
  openingDurationSec: 20,
  finaleDurationSec: 25,
  stairPulseCycleSec: 20,
} as const;

export type QualityPresetId = 'ULTRA' | 'HIGH' | 'BALANCED' | 'SAFE';

export interface QualityPreset {
  id: QualityPresetId;
  label: string;
  dpr: [number, number];
  shadowMapSize: number;
  shadows: boolean;
  reflectorResolution: number;
  enableReflector: boolean;
  particleFactor: number;
  enableVolumetrics: boolean;
  radialSegments: number;
  curtainSegments: [number, number];
}

export const QUALITY_PRESETS: Record<QualityPresetId, QualityPreset> = {
  ULTRA: {
    id: 'ULTRA',
    label: 'Ultra (4K / Discrete GPU)',
    dpr: [1.5, 2],
    shadowMapSize: 2048,
    shadows: true,
    reflectorResolution: 1024,
    enableReflector: true,
    particleFactor: 1.0,
    enableVolumetrics: true,
    radialSegments: 64,
    curtainSegments: [48, 32],
  },
  HIGH: {
    id: 'HIGH',
    label: 'High (1080p Presentation)',
    dpr: [1, 1.5],
    shadowMapSize: 1024,
    shadows: true,
    reflectorResolution: 512,
    enableReflector: true,
    particleFactor: 0.72,
    enableVolumetrics: true,
    radialSegments: 48,
    curtainSegments: [36, 24],
  },
  BALANCED: {
    id: 'BALANCED',
    label: 'Balanced (Integrated GPU)',
    dpr: [1, 1.25],
    shadowMapSize: 512,
    shadows: true,
    reflectorResolution: 256,
    enableReflector: true,
    particleFactor: 0.48,
    enableVolumetrics: true,
    radialSegments: 36,
    curtainSegments: [28, 18],
  },
  SAFE: {
    id: 'SAFE',
    label: 'Safe (720p Maximum Stability)',
    dpr: [0.85, 1],
    shadowMapSize: 512,
    shadows: false,
    reflectorResolution: 0,
    enableReflector: false,
    particleFactor: 0.28,
    enableVolumetrics: false,
    radialSegments: 24,
    curtainSegments: [20, 14],
  },
};

export const QUALITY_ORDER: QualityPresetId[] = ['ULTRA', 'HIGH', 'BALANCED', 'SAFE'];

export function detectDefaultQuality(): QualityPresetId {
  if (typeof window === 'undefined') return 'HIGH';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  if (cores <= 2 || mem <= 2) return 'SAFE';
  if (cores <= 4 || mem <= 4) return 'BALANCED';
  return 'HIGH';
}

export type CeremonyIntensity = 'ambient' | 'ceremony' | 'celebration';

export interface IntensityProfile {
  trophySwingDeg: number;
  cameraAmp: number;
  particleOpacity: number;
  confettiEnabled: boolean;
  spotlightSweep: number;
  curtainAmp: number;
  ribbonOpacity: number;
  titleSweep: boolean;
}

export const INTENSITY_PROFILES: Record<CeremonyIntensity, IntensityProfile> = {
  ambient: {
    trophySwingDeg: 4.5,
    cameraAmp: 0,
    particleOpacity: 0.55,
    confettiEnabled: false,
    spotlightSweep: 0.3,
    curtainAmp: 0.55,
    ribbonOpacity: 0.35,
    titleSweep: false,
  },
  ceremony: {
    trophySwingDeg: 11,
    cameraAmp: 1.0,
    particleOpacity: 0.85,
    confettiEnabled: true,
    spotlightSweep: 0.85,
    curtainAmp: 1.0,
    ribbonOpacity: 0.62,
    titleSweep: true,
  },
  celebration: {
    trophySwingDeg: 12,
    cameraAmp: 1.15,
    particleOpacity: 1.0,
    confettiEnabled: true,
    spotlightSweep: 1.25,
    curtainAmp: 1.25,
    ribbonOpacity: 0.85,
    titleSweep: true,
  },
};

export type CeremonyModeId =
  | 'welcome'
  | 'opening'
  | 'inauguration'
  | 'guest'
  | 'awards'
  | 'winners'
  | 'closing'
  | 'thank-you';

export interface CeremonyScreenPreset {
  id: string;
  mode: CeremonyModeId;
  title: string;
  subtitle: string;
  intensity: CeremonyIntensity;
  showLamp?: boolean;
  showEngineeringSculpture?: boolean;
  trophyVariant?: 'gold' | 'silver' | 'bronze' | 'none';
}

export const CEREMONY_SCREENS: CeremonyScreenPreset[] = [
  { id: '01-welcome', mode: 'welcome', title: 'RRGI TECHEXPO', subtitle: 'WELCOME', intensity: 'ambient', trophyVariant: 'gold' },
  { id: '02-opening', mode: 'opening', title: 'RRGI TECHEXPO', subtitle: 'OPENING CEREMONY', intensity: 'ceremony', showEngineeringSculpture: true, trophyVariant: 'gold' },
  { id: '03-lamp', mode: 'inauguration', title: 'RRGI TECHEXPO', subtitle: 'LAMP LIGHTING', intensity: 'ambient', showLamp: true, trophyVariant: 'none' },
  { id: '04-inauguration', mode: 'inauguration', title: 'RRGI TECHEXPO', subtitle: 'INAUGURATION', intensity: 'ceremony', showEngineeringSculpture: true, trophyVariant: 'gold' },
  { id: '05-guest', mode: 'guest', title: 'RRGI TECHEXPO', subtitle: 'GUEST FELICITATION', intensity: 'ambient', trophyVariant: 'gold' },
  { id: '06-presidential', mode: 'guest', title: 'RRGI TECHEXPO', subtitle: 'PRESIDENTIAL ADDRESS', intensity: 'ambient', trophyVariant: 'none' },
  { id: '07-exhibition', mode: 'opening', title: 'RRGI TECHEXPO', subtitle: 'TECH EXHIBITION', intensity: 'ceremony', showEngineeringSculpture: true, trophyVariant: 'none' },
  { id: '08-prize', mode: 'awards', title: 'RRGI TECHEXPO', subtitle: 'PRIZE DISTRIBUTION', intensity: 'ceremony', trophyVariant: 'gold' },
  { id: '09-runner-2', mode: 'winners', title: 'RRGI TECHEXPO', subtitle: 'SECOND RUNNER-UP', intensity: 'ceremony', trophyVariant: 'bronze' },
  { id: '10-runner-1', mode: 'winners', title: 'RRGI TECHEXPO', subtitle: 'FIRST RUNNER-UP', intensity: 'ceremony', trophyVariant: 'silver' },
  { id: '11-winner', mode: 'winners', title: 'RRGI TECHEXPO', subtitle: 'WINNER', intensity: 'celebration', trophyVariant: 'gold' },
  { id: '12-certificates', mode: 'awards', title: 'RRGI TECHEXPO', subtitle: 'CERTIFICATE DISTRIBUTION', intensity: 'ambient', trophyVariant: 'gold' },
  { id: '13-special', mode: 'awards', title: 'RRGI TECHEXPO', subtitle: 'SPECIAL RECOGNITION', intensity: 'ceremony', trophyVariant: 'gold' },
  { id: '14-partners', mode: 'welcome', title: 'RRGI TECHEXPO', subtitle: 'OUR PARTNERS', intensity: 'ambient', trophyVariant: 'gold' },
  { id: '15-closing', mode: 'closing', title: 'RRGI TECHEXPO', subtitle: 'AWARDS & CLOSING CEREMONY', intensity: 'ceremony', trophyVariant: 'gold' },
  { id: '16-vote', mode: 'thank-you', title: 'RRGI TECHEXPO', subtitle: 'VOTE OF THANKS', intensity: 'ambient', trophyVariant: 'gold' },
  { id: '17-thank-you', mode: 'thank-you', title: 'THANK YOU', subtitle: 'RRGI TECHEXPO', intensity: 'ambient', trophyVariant: 'gold' },
];

export const ROUTE_TO_SCREEN: Record<CeremonyModeId, string> = {
  welcome: '01-welcome',
  opening: '02-opening',
  inauguration: '04-inauguration',
  guest: '05-guest',
  awards: '08-prize',
  winners: '11-winner',
  closing: '15-closing',
  'thank-you': '17-thank-you',
};

export const SHORTCUT_TO_MODE: Record<string, CeremonyModeId> = {
  '1': 'welcome',
  '2': 'opening',
  '3': 'inauguration',
  '4': 'guest',
  '5': 'awards',
  '6': 'winners',
  '7': 'closing',
  '8': 'thank-you',
};

export interface CeremonyContentState {
  eventTitle: string;
  subtitle: string;
  guestName: string;
  guestDesignation: string;
  winnerName: string;
  teamName: string;
  collegeName: string;
  prizeCategory: string;
  prizeAmount: string;
}

export const DEFAULT_CEREMONY_CONTENT: CeremonyContentState = {
  eventTitle: 'RRGI TECHEXPO',
  subtitle: 'AWARDS & CLOSING CEREMONY',
  guestName: '',
  guestDesignation: '',
  winnerName: '',
  teamName: '',
  collegeName: '',
  prizeCategory: '',
  prizeAmount: '',
};

/** Exact normalized periodic phase `t ∈ [0, 1)` for a 60s seamless loop. */
export function periodicPhase(elapsedSec: number, durationSec: number = CEREMONY_TIMING.loopDurationSec): number {
  const m = elapsedSec % durationSec;
  return (m < 0 ? m + durationSec : m) / durationSec;
}

export const CEREMONY_SYNC_CHANNEL = 'rrgi-techexpo-ceremony-sync';
