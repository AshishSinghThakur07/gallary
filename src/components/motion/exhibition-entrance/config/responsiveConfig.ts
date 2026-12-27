import type { RenderingQualityTier } from '../types/entrance.types';

export type ViewportProfileId =
  | 'ultrawide'
  | 'desktop'
  | 'laptop'
  | 'tablet-landscape'
  | 'tablet-portrait'
  | 'mobile-landscape'
  | 'mobile-portrait';

export interface ViewportCameraProfile {
  readonly id: ViewportProfileId;
  readonly label: string;
  /** Fraction of the viewport reserved for the projected exhibition bounds. */
  readonly safeMarginFactor: number;
  /** Additional camera travel damping applied atop quality-tier scaling. */
  readonly travelMultiplier: number;
  /** Shifts camera look-at Y upward/downward to protect top branding safe area. */
  readonly targetBiasY: number;
  /** Upper zoom ceiling so ultrawide monitors keep refined negative space. */
  readonly maxZoom: number;
  /** Lower zoom floor so compact 320px displays keep silhouettes legible. */
  readonly minZoom: number;
  /** Bottom reserve factor for future skip control safe zone (0–0.2). */
  readonly bottomSafeReserve: number;
  /** Top reserve factor for official RRGI EXHIBITION 2026 wordmark (0–0.3). */
  readonly topSafeReserve: number;
}

/**
 * Representative AN-14 verification viewports (test presets, not hard CSS rules).
 */
export const RESPONSIVE_TEST_VIEWPORTS: ReadonlyArray<{
  readonly id: string;
  readonly label: string;
  readonly width: number;
  readonly height: number;
}> = [
  { id: 'ultrawide', label: '2560×1080', width: 2560, height: 1080 },
  { id: 'desktop', label: '1920×1080', width: 1920, height: 1080 },
  { id: 'laptop', label: '1440×900', width: 1440, height: 900 },
  { id: 'laptop-compact', label: '1366×768', width: 1366, height: 768 },
  { id: 'tablet-land', label: '1024×768', width: 1024, height: 768 },
  { id: 'tablet-port', label: '768×1024', width: 768, height: 1024 },
  { id: 'mobile-lg', label: '430×932', width: 430, height: 932 },
  { id: 'mobile-std', label: '390×844', width: 390, height: 844 },
  { id: 'mobile-sm', label: '360×800', width: 360, height: 800 },
  { id: 'mobile-xs', label: '320×640', width: 320, height: 640 },
  { id: 'mobile-land', label: '844×390', width: 844, height: 390 },
] as const;

/**
 * Aspect- and orientation-aware orthographic framing profiles keeping ONE
 * coherent exhibition world balanced across every viewport class.
 */
export const VIEWPORT_CAMERA_PROFILES: Readonly<
  Record<ViewportProfileId, ViewportCameraProfile>
> = {
  ultrawide: {
    id: 'ultrawide',
    label: 'Ultrawide Desktop',
    safeMarginFactor: 0.72,
    travelMultiplier: 1.0,
    targetBiasY: 0.12,
    maxZoom: 82,
    minZoom: 28,
    topSafeReserve: 0.18,
    bottomSafeReserve: 0.08,
  },
  desktop: {
    id: 'desktop',
    label: 'Desktop',
    safeMarginFactor: 0.74,
    travelMultiplier: 1.0,
    targetBiasY: 0.12,
    maxZoom: 78,
    minZoom: 26,
    topSafeReserve: 0.18,
    bottomSafeReserve: 0.08,
  },
  laptop: {
    id: 'laptop',
    label: 'Laptop / Short Height',
    safeMarginFactor: 0.73,
    travelMultiplier: 0.92,
    targetBiasY: 0.16,
    maxZoom: 68,
    minZoom: 24,
    topSafeReserve: 0.2,
    bottomSafeReserve: 0.09,
  },
  'tablet-landscape': {
    id: 'tablet-landscape',
    label: 'Tablet Landscape',
    safeMarginFactor: 0.76,
    travelMultiplier: 0.85,
    targetBiasY: 0.18,
    maxZoom: 60,
    minZoom: 22,
    topSafeReserve: 0.2,
    bottomSafeReserve: 0.09,
  },
  'tablet-portrait': {
    id: 'tablet-portrait',
    label: 'Tablet Portrait',
    safeMarginFactor: 0.82,
    travelMultiplier: 0.7,
    targetBiasY: 0.28,
    maxZoom: 58,
    minZoom: 20,
    topSafeReserve: 0.22,
    bottomSafeReserve: 0.11,
  },
  'mobile-landscape': {
    id: 'mobile-landscape',
    label: 'Mobile Landscape',
    safeMarginFactor: 0.68,
    travelMultiplier: 0.55,
    targetBiasY: 0.12,
    maxZoom: 44,
    minZoom: 16,
    topSafeReserve: 0.24,
    bottomSafeReserve: 0.12,
  },
  'mobile-portrait': {
    id: 'mobile-portrait',
    label: 'Mobile Portrait',
    safeMarginFactor: 0.86,
    travelMultiplier: 0.48,
    targetBiasY: 0.36,
    maxZoom: 42,
    minZoom: 16,
    topSafeReserve: 0.24,
    bottomSafeReserve: 0.13,
  },
} as const;

/**
 * Provisional mobile-safe DPR caps (clamped rather than blindly trusting 3×–4×
 * native phone displays, keeping silhouettes crisp without exhausting GPU fill).
 */
export const ADAPTIVE_DPR_RANGES: Readonly<
  Record<RenderingQualityTier, readonly [min: number, max: number]>
> = {
  HIGH: [1.0, 1.75],
  BALANCED: [1.0, 1.5],
  LOW: [0.75, 1.0],
  SVG: [1.0, 1.0],
  STATIC: [1.0, 1.0],
} as const;

/**
 * Classifies arbitrary container dimensions into the matching responsive
 * exhibition profile (handles both live window and isolated preview frames).
 */
export function resolveViewportProfileId(
  width: number,
  height: number,
): ViewportProfileId {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const aspect = safeW / safeH;

  if (safeH <= 500 && aspect >= 1.3) return 'mobile-landscape';
  if (safeW < 600 && aspect <= 1.05) return 'mobile-portrait';
  if (safeW < 1024 && aspect < 1.05) return 'tablet-portrait';
  if (safeW < 1100 && aspect >= 1.05) return 'tablet-landscape';
  if (safeW >= 2000 || aspect >= 2.15) return 'ultrawide';
  if (safeW < 1460 || safeH <= 790) return 'laptop';
  return 'desktop';
}

/**
 * Computes clamped DPR inside the tier's safe mobile/desktop range.
 */
export function resolveAdaptiveDpr(
  tier: RenderingQualityTier,
  devicePixelRatio?: number,
): number {
  const [minDpr, maxDpr] = ADAPTIVE_DPR_RANGES[tier];
  const raw =
    typeof devicePixelRatio === 'number' && Number.isFinite(devicePixelRatio)
      ? devicePixelRatio
      : typeof window !== 'undefined'
        ? window.devicePixelRatio || 1
        : 1;
  return Number(Math.max(minDpr, Math.min(maxDpr, raw)).toFixed(2));
}
