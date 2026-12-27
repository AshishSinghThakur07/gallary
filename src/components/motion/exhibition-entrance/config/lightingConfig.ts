import { ENTRANCE_COLOR_TOKENS } from './materialTokens';
import type { RenderingQualityTier } from '../types/entrance.types';
import type { Vec3 } from '../types/scene.types';

/**
 * Refined lighting intensities comparing quiet construction baseline vs. final
 * activated exhibition state (AN-09). Zero heavy post-processing or bloom.
 */
export const LIGHTING_CONFIG = {
  /** Local stage duration (global entrance slot: 2.50–3.00s). */
  stageDurationSec: 0.5,
  devSlowTimeScale: 0.22,
  /** Renderer exposure tuned to retain ivory detail & prevent orange clipping. */
  toneMappingExposure: 1.02,
  ambient: {
    color: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
    constructionIntensity: 0.24,
    finalIntensity: 0.36,
  },
  hemisphere: {
    skyColor: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
    groundColor: ENTRANCE_COLOR_TOKENS.exhibitionBase,
    constructionIntensity: 0.36,
    finalIntensity: 0.56,
  },
  keyLight: {
    color: '#FFF9F0',
    position: [11.5, 16.5, 10.2] as Vec3,
    constructionIntensity: 1.05,
    finalIntensity: 1.78,
    shadowBounds: 10.5,
    shadowBias: -0.00035,
    shadowNormalBias: 0.028,
  },
  rimLight: {
    color: '#D8E2F0',
    position: [-10.5, 8.8, -9.2] as Vec3,
    constructionIntensity: 0.32,
    finalIntensity: 0.72,
  },
  /** Single restrained local accent light illuminating the entrance gateway & front aisle. */
  gatewayAccentLight: {
    color: ENTRANCE_COLOR_TOKENS.activeIllumination,
    position: [0, 2.35, 5.15] as Vec3,
    distance: 7.2,
    decay: 2,
    constructionIntensity: 0,
    finalIntensity: 1.45,
  },
  /** Single subtle interior warm bounce over central exhibit aisle (HIGH/BALANCED). */
  aisleWarmLight: {
    color: '#FFF1DE',
    position: [0, 3.6, -0.4] as Vec3,
    distance: 11.5,
    decay: 2,
    constructionIntensity: 0,
    finalIntensity: 0.65,
  },
  /** Overlapping relative activation windows (within local 0.00–0.50s). */
  windows: {
    primaryRig: { start: 0.0, duration: 0.16 },
    aisleBounce: { start: 0.06, duration: 0.2 },
    emissiveStrips: { start: 0.14, duration: 0.22 },
    gateway: { start: 0.3, duration: 0.2 },
  },
} as const;

export interface LightingQualityDetail {
  readonly castKeyShadows: boolean;
  readonly shadowMapSize: 512 | 1024 | 2048;
  readonly enableAisleLight: boolean;
  readonly enableGatewayLight: boolean;
  readonly enableBoothStrips: boolean;
}

export const LIGHTING_QUALITY_DETAILS: Readonly<
  Record<RenderingQualityTier, LightingQualityDetail>
> = {
  HIGH: {
    castKeyShadows: true,
    shadowMapSize: 2048,
    enableAisleLight: true,
    enableGatewayLight: true,
    enableBoothStrips: true,
  },
  BALANCED: {
    castKeyShadows: true,
    shadowMapSize: 1024,
    enableAisleLight: false,
    enableGatewayLight: true,
    enableBoothStrips: true,
  },
  LOW: {
    castKeyShadows: false,
    shadowMapSize: 512,
    enableAisleLight: false,
    enableGatewayLight: false,
    enableBoothStrips: false,
  },
  SVG: {
    castKeyShadows: false,
    shadowMapSize: 512,
    enableAisleLight: false,
    enableGatewayLight: false,
    enableBoothStrips: false,
  },
  STATIC: {
    castKeyShadows: false,
    shadowMapSize: 512,
    enableAisleLight: false,
    enableGatewayLight: false,
    enableBoothStrips: false,
  },
} as const;
