import type { RenderingQualityTier } from '../types/entrance.types';
import type { BoothConfig } from '../types/scene.types';

export type BoothVariantId = 'open-pavilion' | 'engineering-studio' | 'discovery-booth';
export type PedestalKind = 'standard' | 'low-platform' | 'elevated' | 'long-bench';

export interface StallVariantSpec {
  readonly id: BoothVariantId;
  readonly label: string;
  readonly pillarSize: number;
  readonly wallThickness: number;
  readonly hasSideFin: boolean;
  readonly hasOverheadFrame: boolean;
  readonly beamThickness: number;
  readonly hasCanopy: boolean;
  readonly canopySlatCount: number;
  readonly hasCounter: boolean;
  readonly counterSize: readonly [width: number, height: number, depth: number];
  readonly pedestalKind: PedestalKind;
  readonly pedestalSize: readonly [width: number, height: number, depth: number];
  readonly hasDisplayPanel: boolean;
}

/**
 * Shared architectural stall specifications and timing windows for AN-06.
 * Global entrance slot: 1.00–1.80s (local duration: 0.80s).
 */
export const STALL_CONFIG = {
  stageDurationSec: 0.8,
  devSlowTimeScale: 0.22,
  /** Front row booths stay deliberately lower so isometric camera reads rear row cleanly. */
  heightByRow: {
    rear: 1.88,
    front: 1.18,
  },
  /** Entrance gateway framing the front threshold & central walkway opening. */
  gateway: {
    spanWidth: 3.16,
    columnWidth: 0.16,
    columnDepth: 0.18,
    clearanceHeight: 2.15,
    beamHeight: 0.14,
    zOffsetFromPlatformEdge: 0.24,
  },
  /** Restrained Signature Orange trim dimensions. */
  accentThickness: 0.032,
  /** Starting animation travel offsets (world units). */
  offsets: {
    wallSlideY: -0.35,
    frameDropY: 0.48,
    canopyDropY: 0.36,
    furnitureDropY: 0.26,
    gatewayDropY: 0.42,
  },
  /** Overlapping GSAP construction timeline windows (local 0.00–0.80s). */
  windows: {
    pillars: { start: 0.0, duration: 0.23, stagger: 0.025 },
    walls: { start: 0.1, duration: 0.25, stagger: 0.028 },
    frames: { start: 0.23, duration: 0.25, stagger: 0.028 },
    canopies: { start: 0.3, duration: 0.23, stagger: 0.028 },
    furniture: { start: 0.38, duration: 0.25, stagger: 0.026 },
    gateway: { start: 0.45, duration: 0.27 },
    accents: { start: 0.62, duration: 0.18 },
  },
} as const;

export const STALL_VARIANTS: Readonly<Record<BoothVariantId, StallVariantSpec>> = {
  'open-pavilion': {
    id: 'open-pavilion',
    label: 'Open Technology Pavilion',
    pillarSize: 0.085,
    wallThickness: 0.075,
    hasSideFin: false,
    hasOverheadFrame: true,
    beamThickness: 0.075,
    hasCanopy: false,
    canopySlatCount: 0,
    hasCounter: false,
    counterSize: [0, 0, 0],
    pedestalKind: 'elevated',
    pedestalSize: [0.84, 0.72, 0.72],
    hasDisplayPanel: true,
  },
  'engineering-studio': {
    id: 'engineering-studio',
    label: 'Engineering Display Studio',
    pillarSize: 0.09,
    wallThickness: 0.08,
    hasSideFin: true,
    hasOverheadFrame: true,
    beamThickness: 0.07,
    hasCanopy: false,
    canopySlatCount: 0,
    hasCounter: true,
    counterSize: [0.86, 0.48, 0.38],
    pedestalKind: 'low-platform',
    pedestalSize: [1.06, 0.38, 0.78],
    hasDisplayPanel: true,
  },
  'discovery-booth': {
    id: 'discovery-booth',
    label: 'Science Discovery Booth',
    pillarSize: 0.08,
    wallThickness: 0.07,
    hasSideFin: false,
    hasOverheadFrame: true,
    beamThickness: 0.068,
    hasCanopy: true,
    canopySlatCount: 4,
    hasCounter: false,
    counterSize: [0, 0, 0],
    pedestalKind: 'standard',
    pedestalSize: [0.88, 0.56, 0.68],
    hasDisplayPanel: true,
  },
} as const;

/** Architectural variant assigned to each booth A–F (spatial planning only). */
export const BOOTH_VARIANT_MAP: Readonly<Record<BoothConfig['id'], BoothVariantId>> = {
  'booth-a': 'engineering-studio',
  'booth-b': 'open-pavilion',
  'booth-c': 'discovery-booth',
  'booth-d': 'discovery-booth',
  'booth-e': 'open-pavilion',
  'booth-f': 'engineering-studio',
} as const;

export interface StallQualityDetail {
  readonly showSideFins: boolean;
  readonly showCanopySlats: boolean;
  readonly showCounters: boolean;
  readonly showDisplayPanels: boolean;
  readonly showAccents: boolean;
  readonly castShadows: boolean;
  readonly receiveShadows: boolean;
}

export const STALL_QUALITY_DETAILS: Readonly<
  Record<RenderingQualityTier, StallQualityDetail>
> = {
  HIGH: {
    showSideFins: true,
    showCanopySlats: true,
    showCounters: true,
    showDisplayPanels: true,
    showAccents: true,
    castShadows: true,
    receiveShadows: true,
  },
  BALANCED: {
    showSideFins: true,
    showCanopySlats: true,
    showCounters: true,
    showDisplayPanels: true,
    showAccents: true,
    castShadows: true,
    receiveShadows: true,
  },
  LOW: {
    showSideFins: false,
    showCanopySlats: false,
    showCounters: false,
    showDisplayPanels: false,
    showAccents: true,
    castShadows: false,
    receiveShadows: false,
  },
  SVG: {
    showSideFins: false,
    showCanopySlats: false,
    showCounters: false,
    showDisplayPanels: false,
    showAccents: false,
    castShadows: false,
    receiveShadows: false,
  },
  STATIC: {
    showSideFins: false,
    showCanopySlats: false,
    showCounters: false,
    showDisplayPanels: false,
    showAccents: false,
    castShadows: false,
    receiveShadows: false,
  },
} as const;
