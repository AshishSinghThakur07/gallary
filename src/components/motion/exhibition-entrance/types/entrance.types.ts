/**
 * Strongly typed contracts for the RRGI EXHIBITION 2026 entrance lifecycle,
 * configuration, quality profiles, capabilities, and debug controls.
 */

export type EntranceState =
  | 'IDLE'
  | 'INITIALISING'
  | 'READY'
  | 'ASSEMBLING'
  | 'BRANDING'
  | 'TRANSITIONING'
  | 'COMPLETED'
  | 'SKIPPED'
  | 'FALLBACK';

export type EntranceTerminalState = 'COMPLETED' | 'SKIPPED' | 'FALLBACK';

export type EntranceCompletionReason =
  | 'sequence-finished'
  | 'user-skip-button'
  | 'user-skip-keyboard'
  | 'already-seen-session'
  | 'ineligible-route'
  | 'reduced-motion'
  | 'timeout'
  | 'unmounted';

export type EntranceFallbackReason =
  | 'none'
  | 'reduced-motion'
  | 'webgl-unavailable'
  | 'webgl-context-lost'
  | 'init-timeout'
  | 'render-error'
  | 'low-capability-device'
  | 'asset-load-failed';

export type RenderingQualityTier =
  | 'HIGH'
  | 'BALANCED'
  | 'LOW'
  | 'SVG'
  | 'STATIC';

export type EntranceStageId =
  | 'blueprint'
  | 'platform'
  | 'assembly'
  | 'exhibits'
  | 'lighting'
  | 'branding'
  | 'transition';

export interface StageTiming {
  readonly id: EntranceStageId;
  readonly label: string;
  /** Start offset in seconds from timeline origin. */
  readonly start: number;
  /** End offset in seconds from timeline origin. */
  readonly end: number;
  /** Computed duration (end - start) in seconds. */
  readonly duration: number;
}

export interface QualityProfile {
  readonly tier: RenderingQualityTier;
  readonly useWebGL: boolean;
  readonly maxDpr: number;
  readonly shadowsEnabled: boolean;
  readonly shadowMapSize: 0 | 512 | 1024 | 2048;
  readonly geometryDetail: 'full' | 'simplified' | 'minimal' | 'none';
  readonly decorativeDetails: boolean;
  readonly antialias: boolean;
  readonly durationScale: number;
}

export interface DeviceCapabilityResult {
  readonly tier: RenderingQualityTier;
  readonly webglSupported: boolean;
  readonly webglVersion: 0 | 1 | 2;
  readonly reducedMotion: boolean;
  readonly hardwareConcurrency: number | null;
  readonly deviceMemoryGb: number | null;
  readonly isTouchViewport: boolean;
  readonly fallbackReason: EntranceFallbackReason;
}

export interface EntranceBrandingConfig {
  readonly eventName: string;
  readonly shortName: string;
  readonly tagline: string;
  readonly editionLabel: string;
  readonly year: string;
}

export interface EntranceDebugConfig {
  readonly enabled: boolean;
  readonly showAxes: boolean;
  readonly showGrid: boolean;
  readonly showCameraHelper: boolean;
  readonly showLightHelpers: boolean;
  readonly showObjectBounds: boolean;
  readonly inspectStage: EntranceStageId | null;
}

export interface EntranceConfig {
  readonly branding: EntranceBrandingConfig;
  readonly targetDurationSec: number;
  readonly maxDurationSec: number;
  readonly initTimeoutMs: number;
  readonly fontReadyTimeoutMs: number;
  readonly skipEnabled: boolean;
  readonly skipKey: 'Escape';
  readonly sessionKey: string;
  readonly playOncePerSession: boolean;
  /** Routes eligible for automatic first-visit playback ('/' recommended for deep links). */
  readonly eligibleRoutes: readonly string[];
  /** When true, bypasses entrance immediately under prefers-reduced-motion. */
  readonly bypassOnReducedMotion: boolean;
  /** Fallback tier selected when WebGL cannot initialize or fails. */
  readonly defaultFallbackTier: Extract<RenderingQualityTier, 'SVG' | 'STATIC'>;
  readonly stages: readonly StageTiming[];
  readonly qualityProfiles: Readonly<Record<RenderingQualityTier, QualityProfile>>;
  readonly debug: EntranceDebugConfig;
}
