import type { RenderingQualityTier } from '../types/entrance.types';
import type { BoothConfig, Vec3 } from '../types/scene.types';
import { EXHIBIT_ATTACHMENTS } from '../utils/stallGeometry';

export type ExhibitThemeId =
  | 'robotics'
  | 'renewable-energy'
  | 'space-satellite'
  | 'electronics'
  | 'smart-infrastructure'
  | 'computing';

/**
 * Illustrative visual themes for the entrance animation (not official event
 * programme categories). Aligned 1:1 with Booths A–F.
 */
export const BOOTH_EXHIBIT_THEMES: Readonly<Record<BoothConfig['id'], ExhibitThemeId>> = {
  'booth-a': 'robotics',
  'booth-b': 'renewable-energy',
  'booth-c': 'space-satellite',
  'booth-d': 'electronics',
  'booth-e': 'smart-infrastructure',
  'booth-f': 'computing',
} as const;

export interface RoboticPlacementTarget {
  readonly id: 'target-sensor-module' | 'target-cpu-module';
  readonly boothId: BoothConfig['id'];
  readonly label: string;
  readonly pickupWorldPos: Vec3;
  readonly targetWorldPos: Vec3;
  readonly dimensions: readonly [width: number, height: number, depth: number];
  readonly gripOffsetY: number;
  readonly rotationY: number;
}

const boothA = EXHIBIT_ATTACHMENTS['booth-a'];
const boothD = EXHIBIT_ATTACHMENTS['booth-d'];

/**
 * Precomputed robotic pickup/drop coordinates exported for AN-08 robotic arm
 * assembly. Zero double-animation: AN-07 reserves final mount positions while
 * AN-08 animates their placement.
 */
export const ROBOTIC_PLACEMENT_TARGETS: readonly RoboticPlacementTarget[] = [
  {
    id: 'target-sensor-module',
    boothId: 'booth-a',
    label: 'Robot Sensor Housing',
    pickupWorldPos: [boothA.mainExhibitWorldPos[0] + 0.9, boothA.surfaceY + 0.14, boothA.mainExhibitWorldPos[2] + 0.85],
    targetWorldPos: [boothA.mainExhibitWorldPos[0], boothA.surfaceY + 0.62, boothA.mainExhibitWorldPos[2] + 0.04],
    dimensions: [0.22, 0.12, 0.18],
    gripOffsetY: 0.06,
    rotationY: boothA.rotationY,
  },
  {
    id: 'target-cpu-module',
    boothId: 'booth-d',
    label: 'Processor Package',
    pickupWorldPos: [boothD.mainExhibitWorldPos[0] + 0.82, boothD.surfaceY + 0.1, boothD.mainExhibitWorldPos[2] - 0.88],
    targetWorldPos: [boothD.mainExhibitWorldPos[0], boothD.surfaceY + 0.12, boothD.mainExhibitWorldPos[2]],
    dimensions: [0.24, 0.055, 0.24],
    gripOffsetY: 0.03,
    rotationY: boothD.rotationY,
  },
] as const;

export const EXHIBIT_CONFIG = {
  /** Stage duration in seconds (global entrance window 1.80–2.50s). */
  stageDurationSec: 0.7,
  devSlowTimeScale: 0.22,
  /** Uniform model scale preset per exhibit theme (fits strictly inside maxObjectSize). */
  scaleByTheme: {
    robotics: 0.82,
    'renewable-energy': 0.84,
    'space-satellite': 0.76,
    electronics: 0.88,
    'smart-infrastructure': 0.72,
    computing: 0.82,
  } satisfies Record<ExhibitThemeId, number>,
  /** Relative overlapping GSAP timeline windows (local 0.00–0.70s). */
  windows: {
    bases: { start: 0.0, duration: 0.18, stagger: 0.025 },
    primary: { start: 0.08, duration: 0.24, stagger: 0.03 },
    deploy: { start: 0.18, duration: 0.27, stagger: 0.03 },
    secondary: { start: 0.3, duration: 0.28 },
    indicators: { start: 0.5, duration: 0.2 },
  },
} as const;

export interface ExhibitQualityDetail {
  readonly showFineDetails: boolean;
  readonly showTracesAndLinks: boolean;
  readonly showSecondaryMotion: boolean;
  readonly castShadows: boolean;
  readonly receiveShadows: boolean;
}

export const EXHIBIT_QUALITY_DETAILS: Readonly<
  Record<RenderingQualityTier, ExhibitQualityDetail>
> = {
  HIGH: {
    showFineDetails: true,
    showTracesAndLinks: true,
    showSecondaryMotion: true,
    castShadows: true,
    receiveShadows: true,
  },
  BALANCED: {
    showFineDetails: true,
    showTracesAndLinks: true,
    showSecondaryMotion: true,
    castShadows: false,
    receiveShadows: true,
  },
  LOW: {
    showFineDetails: false,
    showTracesAndLinks: false,
    showSecondaryMotion: false,
    castShadows: false,
    receiveShadows: false,
  },
  SVG: {
    showFineDetails: false,
    showTracesAndLinks: false,
    showSecondaryMotion: false,
    castShadows: false,
    receiveShadows: false,
  },
  STATIC: {
    showFineDetails: false,
    showTracesAndLinks: false,
    showSecondaryMotion: false,
    castShadows: false,
    receiveShadows: false,
  },
} as const;
