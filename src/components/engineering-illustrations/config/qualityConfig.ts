import type { IllustrationQualityTier } from '../types/illustration.types';

export interface IllustrationQualityProfile {
  readonly tier: IllustrationQualityTier;
  readonly dpr: readonly [number, number];
  readonly enableShadows: boolean;
  readonly shadowMapSize: 512 | 1024 | 2048;
  readonly enableContactShadows: boolean;
  readonly contactShadowRes: 256 | 512;
  readonly envResolution: 64 | 128 | 256;
  readonly envIntensity: number;
  readonly useDetailedSmd: boolean;
  readonly useAnisotropy: 4 | 8 | 16;
  readonly showGrid: boolean;
  readonly showFloorReflections: boolean;
  readonly textureScale: 0.5 | 1;
}

export const ILLUSTRATION_QUALITY_PROFILES: Readonly<
  Record<IllustrationQualityTier, IllustrationQualityProfile>
> = {
  HIGH: {
    tier: 'HIGH',
    dpr: [1, 1.5],
    enableShadows: true,
    shadowMapSize: 1024,
    enableContactShadows: true,
    contactShadowRes: 256,
    envResolution: 128,
    envIntensity: 0.82,
    useDetailedSmd: true,
    useAnisotropy: 8,
    showGrid: true,
    showFloorReflections: true,
    textureScale: 1,
  },
  BALANCED: {
    tier: 'BALANCED',
    dpr: [1, 1.25],
    enableShadows: true,
    shadowMapSize: 1024,
    enableContactShadows: true,
    contactShadowRes: 256,
    envResolution: 128,
    envIntensity: 0.7,
    useDetailedSmd: true,
    useAnisotropy: 4,
    showGrid: true,
    showFloorReflections: false,
    textureScale: 1,
  },
  LOW: {
    tier: 'LOW',
    dpr: [0.75, 1.0],
    enableShadows: false,
    shadowMapSize: 512,
    enableContactShadows: false,
    contactShadowRes: 256,
    envResolution: 64,
    envIntensity: 0.52,
    useDetailedSmd: false,
    useAnisotropy: 4,
    showGrid: false,
    showFloorReflections: false,
    textureScale: 0.5,
  },
  FALLBACK: {
    tier: 'FALLBACK',
    dpr: [1, 1],
    enableShadows: false,
    shadowMapSize: 512,
    enableContactShadows: false,
    contactShadowRes: 256,
    envResolution: 64,
    envIntensity: 0,
    useDetailedSmd: false,
    useAnisotropy: 4,
    showGrid: false,
    showFloorReflections: false,
    textureScale: 0.5,
  },
} as const;

export function hasWebGLCapability(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Selects the optimal rendering tier based on hardware capability alone.
 * Reduced motion does NOT force static SVG fallback when WebGL is available —
 * instead, the viewer renders the real 3D scene paused on its completed frame
 * with explicit user play control.
 */
export function detectIllustrationQualityTier(): IllustrationQualityTier {
  if (!hasWebGLCapability()) return 'FALLBACK';
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'BALANCED';
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const isMobile = window.innerWidth < 768;

  if (memory <= 2 || cores <= 2) return 'LOW';
  if (isMobile || memory <= 4 || cores <= 4) return 'BALANCED';
  return 'HIGH';
}
