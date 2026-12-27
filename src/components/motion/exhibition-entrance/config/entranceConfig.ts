import { MENU_EDITORIAL_META, SITE_BRAND } from '@/config/navigation';
import { ENTRANCE_SESSION_KEY } from '@/lib/motion';
import type {
  EntranceConfig,
  QualityProfile,
  RenderingQualityTier,
  StageTiming,
} from '../types/entrance.types';

/**
 * Approved 7-stage Cinematic Isometric Exhibition Assembly schedule (0.0–4.0s).
 * Maximum normal target only — skippable and bypassed under reduced motion.
 */
export const ENTRANCE_STAGES: readonly StageTiming[] = [
  { id: 'blueprint', label: 'Engineering Blueprint', start: 0.0, end: 0.5, duration: 0.5 },
  { id: 'platform', label: 'Exhibition Platform', start: 0.5, end: 1.0, duration: 0.5 },
  { id: 'assembly', label: 'Exhibition Stall Assembly', start: 1.0, end: 1.8, duration: 0.8 },
  { id: 'exhibits', label: 'Scientific Model Assembly', start: 1.8, end: 2.5, duration: 0.7 },
  { id: 'lighting', label: 'Cinematic Lighting', start: 2.5, end: 3.0, duration: 0.5 },
  { id: 'branding', label: 'Event Branding', start: 3.0, end: 3.5, duration: 0.5 },
  { id: 'transition', label: 'Homepage Reveal', start: 3.5, end: 4.0, duration: 0.5 },
] as const;

export const QUALITY_PROFILES: Readonly<Record<RenderingQualityTier, QualityProfile>> = {
  HIGH: {
    tier: 'HIGH',
    useWebGL: true,
    maxDpr: 1.75,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    geometryDetail: 'full',
    decorativeDetails: true,
    antialias: true,
    durationScale: 1.0,
  },
  BALANCED: {
    tier: 'BALANCED',
    useWebGL: true,
    maxDpr: 1.5,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    geometryDetail: 'simplified',
    decorativeDetails: true,
    antialias: true,
    durationScale: 0.85,
  },
  LOW: {
    tier: 'LOW',
    useWebGL: true,
    maxDpr: 1.0,
    shadowsEnabled: false,
    shadowMapSize: 0,
    geometryDetail: 'minimal',
    decorativeDetails: false,
    antialias: false,
    durationScale: 0.72,
  },
  SVG: {
    tier: 'SVG',
    useWebGL: false,
    maxDpr: 1,
    shadowsEnabled: false,
    shadowMapSize: 0,
    geometryDetail: 'none',
    decorativeDetails: false,
    antialias: false,
    durationScale: 0.65,
  },
  STATIC: {
    tier: 'STATIC',
    useWebGL: false,
    maxDpr: 1,
    shadowsEnabled: false,
    shadowMapSize: 0,
    geometryDetail: 'none',
    decorativeDetails: false,
    antialias: false,
    durationScale: 0,
  },
} as const;

/**
 * Provisional centralized configuration for the future exhibition entrance.
 * Note: Reuses SITE_BRAND.fullName and MENU_EDITORIAL_META.statement verbatim
 * without inventing an unauthorized tagline.
 */
export const ENTRANCE_CONFIG: EntranceConfig = {
  branding: {
    eventName: SITE_BRAND.fullName,
    shortName: SITE_BRAND.shortName,
    tagline: MENU_EDITORIAL_META.statement,
    editionLabel: SITE_BRAND.edition,
    year: '2026',
  },
  targetDurationSec: 4.0,
  maxDurationSec: 5.0,
  initTimeoutMs: 1200,
  fontReadyTimeoutMs: 450,
  skipEnabled: true,
  skipKey: 'Escape',
  /** Reuses existing session key from src/lib/motion.ts until rollout flips to v2. */
  sessionKey: ENTRANCE_SESSION_KEY,
  playOncePerSession: true,
  /** Provisional default: play only on homepage `/` so deep links remain instant. */
  eligibleRoutes: ['/'],
  bypassOnReducedMotion: true,
  defaultFallbackTier: 'SVG',
  stages: ENTRANCE_STAGES,
  qualityProfiles: QUALITY_PROFILES,
  debug: {
    enabled: Boolean(import.meta.env.DEV) && false,
    showAxes: false,
    showGrid: false,
    showCameraHelper: false,
    showLightHelpers: false,
    showObjectBounds: false,
    inspectStage: null,
  },
} as const;
