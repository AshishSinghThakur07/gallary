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
