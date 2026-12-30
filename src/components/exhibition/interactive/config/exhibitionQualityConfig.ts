import type { ExhibitionQualityTier } from '../types/exhibition.types';

export interface ExhibitionQualityProfile {
  readonly tier: ExhibitionQualityTier;
  readonly dpr: readonly [number, number];
  readonly enableShadows: boolean;
  readonly shadowMapSize: 512 | 1024 | 2048;
  readonly enableContactShadows: boolean;
  readonly contactShadowRes: 256 | 512;
  readonly envResolution: 64 | 128 | 256;
  readonly envIntensity: number;
  readonly useBevels: boolean;
  readonly anisotropy: 4 | 8 | 16;
  readonly enableFog: boolean;
  readonly enableLocalAccents: boolean;
}

export const EXHIBITION_QUALITY_PROFILES: Readonly<
  Record<ExhibitionQualityTier, ExhibitionQualityProfile>
> = {
  HIGH: {
    tier: 'HIGH',
    dpr: [1, 2],
    enableShadows: true,
    shadowMapSize: 2048,
    enableContactShadows: true,
    contactShadowRes: 512,
    envResolution: 256,
    envIntensity: 0.56,
    useBevels: true,
    anisotropy: 16,
    enableFog: true,
    enableLocalAccents: true,
  },
  BALANCED: {
    tier: 'BALANCED',
    dpr: [1, 1.5],
    enableShadows: true,
    shadowMapSize: 1024,
    enableContactShadows: true,
    contactShadowRes: 256,
    envResolution: 128,
    envIntensity: 0.48,
    useBevels: true,
    anisotropy: 8,
    enableFog: true,
    enableLocalAccents: true,
  },
  LOW: {
    tier: 'LOW',
    dpr: [1, 1.2],
    enableShadows: false,
    shadowMapSize: 512,
    enableContactShadows: false,
    contactShadowRes: 256,
    envResolution: 64,
    envIntensity: 0.36,
    useBevels: false,
    anisotropy: 4,
    enableFog: false,
    enableLocalAccents: false,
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
    useBevels: false,
    anisotropy: 4,
    enableFog: false,
    enableLocalAccents: false,
  },
} as const;

// Reuse one capability check across scenes instead of allocating a new context on every scroll.
let webglAvailable: boolean | undefined;

export function hasWebGLSupport(): boolean {
  if (webglAvailable !== undefined) return webglAvailable;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    webglAvailable = Boolean(gl);
    return webglAvailable;
  } catch {
    return false;
  }
}

export function detectExhibitionQualityTier(
  prefersReducedMotion: boolean,
): ExhibitionQualityTier {
  if (prefersReducedMotion || !hasWebGLSupport()) return 'FALLBACK';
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
