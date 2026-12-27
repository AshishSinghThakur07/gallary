import { SCENE_DIMENSIONS } from './sceneConfig';
import type { RenderingQualityTier } from '../types/entrance.types';

/**
 * Shared architectural dimensions & layer elevations for the AN-05 raised
 * exhibition platform (world units aligned strictly with SCENE_DIMENSIONS).
 *
 * Cross-section (total finished height = 0.48 = SCENE_DIMENSIONS.platformThickness):
 *   y = 0.00 .. 0.24  Structural Foundation Base (dark industrial plinth)
 *   y = 0.24 .. 0.26  Recessed shadow seam gap
 *   y = 0.26 .. 0.44  Architectural Deck (Warm Ivory matte slab)
 *   y = 0.44 .. 0.48  Finished Modular Flooring Panels
 *   y = 0.48 .. 0.488 Central Walkway architectural inlay
 *   y = 0.48 .. 0.52  Booth Foundation Pads (A–F)
 */
export const PLATFORM_CONFIG = {
  /** Stage duration in seconds (global entrance window 0.50–1.00s). */
  stageDurationSec: 0.5,
  /** Slow inspection multiplier for the dev-only preview. */
  devSlowTimeScale: 0.22,
  /** Exact Y elevations used by AN-05 platform and downstream AN-06/07/08. */
  elevations: {
    groundY: SCENE_DIMENSIONS.groundPlaneY,
    foundationBottom: 0.0,
    foundationHeight: 0.24,
    shadowGap: 0.02,
    deckBottom: 0.26,
    deckHeight: 0.18,
    floorBottom: 0.44,
    floorHeight: 0.04,
    /** Finished main floor surface elevation (0.48). */
    floorTop: SCENE_DIMENSIONS.platformThickness,
    walkwayThickness: 0.008,
    boothPadThickness: 0.04,
    /** Top elevation of Booth A–F pads where AN-06 walls & stalls mount. */
    boothFloorTop: SCENE_DIMENSIONS.platformThickness + 0.04,
  },
  /** Recessed foundation inset creates crisp architectural reveal shadow. */
  foundationInset: 0.22,
  /** Restraint architectural bevel for HIGH quality profile. */
  bevelSize: 0.035,
  /** Recessed seam width between the 4 main flooring quadrants. */
  floorSeamGap: 0.09,
  /** Main entrance landing dimensions extending forward (+Z) from platform edge. */
  threshold: {
    width: 3.5,
    depth: 0.92,
    height: 0.2,
    orangeStripDepth: 0.08,
  },
  /** Starting vertical travel offsets for precision assembly animation. */
  offsets: {
    foundationStartY: -0.28,
    deckLiftY: 0.34,
    floorPanelLiftY: 0.22,
    boothPadLiftY: 0.16,
    thresholdSlideZ: 0.42,
    inlayScaleStart: 0.001,
  },
  /** Relative overlapping GSAP timeline windows (within 0.00–0.50s). */
  windows: {
    foundation: { start: 0.0, duration: 0.18 },
    deck: { start: 0.08, duration: 0.2 },
    floor: { start: 0.16, duration: 0.24, stagger: 0.03 },
    booths: { start: 0.25, duration: 0.18, stagger: 0.02 },
    threshold: { start: 0.3, duration: 0.16 },
    details: { start: 0.38, duration: 0.12 },
  },
  /** Restrained Signature Orange side fascia inlay thickness. */
  inlayHeight: 0.032,
  inlayDepth: 0.022,
} as const;

export interface PlatformQualityDetail {
  readonly useBevel: boolean;
  readonly showShadowSeam: boolean;
  readonly showFloorSeams: boolean;
  readonly showEdgeInlays: boolean;
  readonly showBoothTrim: boolean;
  readonly castFoundationShadows: boolean;
  readonly castBoothShadows: boolean;
  readonly receiveShadows: boolean;
}

export const PLATFORM_QUALITY_DETAILS: Readonly<
  Record<RenderingQualityTier, PlatformQualityDetail>
> = {
  HIGH: {
    useBevel: true,
    showShadowSeam: true,
    showFloorSeams: true,
    showEdgeInlays: true,
    showBoothTrim: true,
    castFoundationShadows: true,
    castBoothShadows: true,
    receiveShadows: true,
  },
  BALANCED: {
    useBevel: false,
    showShadowSeam: true,
    showFloorSeams: true,
    showEdgeInlays: true,
    showBoothTrim: false,
    castFoundationShadows: true,
    castBoothShadows: false,
    receiveShadows: true,
  },
  LOW: {
    useBevel: false,
    showShadowSeam: false,
    showFloorSeams: false,
    showEdgeInlays: true,
    showBoothTrim: false,
    castFoundationShadows: false,
    castBoothShadows: false,
    receiveShadows: false,
  },
  SVG: {
    useBevel: false,
    showShadowSeam: false,
    showFloorSeams: false,
    showEdgeInlays: false,
    showBoothTrim: false,
    castFoundationShadows: false,
    castBoothShadows: false,
    receiveShadows: false,
  },
  STATIC: {
    useBevel: false,
    showShadowSeam: false,
    showFloorSeams: false,
    showEdgeInlays: false,
    showBoothTrim: false,
    castFoundationShadows: false,
    castBoothShadows: false,
    receiveShadows: false,
  },
} as const;
