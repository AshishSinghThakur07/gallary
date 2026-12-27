import type { RenderingQualityTier } from '../types/entrance.types';

/**
 * Shared configuration for the AN-04 Engineering Blueprint stage (0.00–0.50s).
 * All sub-stages overlap smoothly so construction reads as one continuous
 * drafting action rather than rigid step-by-step pauses.
 */
export const BLUEPRINT_CONFIG = {
  /** Total stage duration in seconds (matches AN-02 ENTRANCE_STAGES.blueprint). */
  stageDurationSec: 0.5,
  /** Slow inspection playback scale used strictly inside the dev preview. */
  devSlowTimeScale: 0.22,
  /** Stacked millimeter-scale Y offsets above groundPlaneY to prevent z-fighting. */
  elevations: {
    minorGrid: 0.006,
    majorGrid: 0.008,
    walkway: 0.012,
    booths: 0.016,
    markers: 0.018,
    perimeter: 0.022,
    drawingHead: 0.065,
  },
  /** Entrance opening gap centered along the front (+Z) perimeter wall. */
  entranceOpeningWidth: 2.8,
  /** Crisp drafting opacity hierarchy against Deep Navy (#101B35). */
  opacity: {
    minorGrid: 0.18,
    majorGrid: 0.36,
    perimeterActive: 1.0,
    perimeterSettled: 0.72,
    boothActive: 0.92,
    boothSettled: 0.52,
    walkwayActive: 0.86,
    walkwaySettled: 0.46,
    markersActive: 0.9,
    markersSettled: 0.48,
    /** Target baseline during AN-05 platform fade-out handoff. */
    handoffFade: 0.16,
  },
  /** Internal overlapping sub-stage windows in seconds (within 0.00–0.50s). */
  windows: {
    grid: { start: 0.0, duration: 0.08 },
    perimeter: { start: 0.05, duration: 0.19 },
    booths: { start: 0.14, duration: 0.24, stagger: 0.028 },
    walkway: { start: 0.23, duration: 0.17 },
    markers: { start: 0.3, duration: 0.15 },
    settle: { start: 0.42, duration: 0.08 },
  },
  /** Small plotter drawing-head radius in world units. */
  drawingHeadRadius: 0.16,
  /** Inner exhibit placement inset inside each booth footprint. */
  boothInnerInset: 0.26,
  /** Corner bracket arm length in world units. */
  markerBracketLength: 0.45,
} as const;

export interface BlueprintQualityDetail {
  readonly showMinorGrid: boolean;
  readonly showMajorGrid: boolean;
  readonly minorDivisionsPerMajor: number;
  readonly showBoothInnerInsets: boolean;
  readonly showWalkwayTicks: boolean;
  readonly showMarkers: boolean;
  readonly showDrawingHead: boolean;
}

export const BLUEPRINT_QUALITY_DETAILS: Readonly<
  Record<RenderingQualityTier, BlueprintQualityDetail>
> = {
  HIGH: {
    showMinorGrid: true,
    showMajorGrid: true,
    minorDivisionsPerMajor: 2,
    showBoothInnerInsets: true,
    showWalkwayTicks: true,
    showMarkers: true,
    showDrawingHead: true,
  },
  BALANCED: {
    showMinorGrid: true,
    showMajorGrid: true,
    minorDivisionsPerMajor: 1,
    showBoothInnerInsets: true,
    showWalkwayTicks: false,
    showMarkers: true,
    showDrawingHead: true,
  },
  LOW: {
    showMinorGrid: false,
    showMajorGrid: true,
    minorDivisionsPerMajor: 1,
    showBoothInnerInsets: false,
    showWalkwayTicks: false,
    showMarkers: false,
    showDrawingHead: true,
  },
  SVG: {
    showMinorGrid: false,
    showMajorGrid: false,
    minorDivisionsPerMajor: 1,
    showBoothInnerInsets: false,
    showWalkwayTicks: false,
    showMarkers: false,
    showDrawingHead: false,
  },
  STATIC: {
    showMinorGrid: false,
    showMajorGrid: false,
    minorDivisionsPerMajor: 1,
    showBoothInnerInsets: false,
    showWalkwayTicks: false,
    showMarkers: false,
    showDrawingHead: false,
  },
} as const;
