import {
  resolveViewportProfileId,
  VIEWPORT_CAMERA_PROFILES,
  type ViewportCameraProfile,
  type ViewportProfileId,
} from '../config/responsiveConfig';
import { getExhibitionBounds } from './sceneBounds';

export interface CameraFitResult {
  readonly zoom: number;
  readonly profile: ViewportCameraProfile;
  readonly profileId: ViewportProfileId;
  readonly effectiveWidthPx: number;
  readonly effectiveHeightPx: number;
  readonly aspect: number;
  readonly targetBiasY: number;
  readonly travelMultiplier: number;
}

/**
 * Aspect- and safe-area-aware orthographic camera fitting derived from
 * precomputed exhibition bounds (platform + booths + gateway + robotic reach).
 *
 * Keeps the complete miniature exhibition recognizable without letting
 * ultrawide screens shrink it excessively or portrait phones clip the edges.
 */
export function fitOrthographicCameraToBounds(
  viewportWidth: number,
  viewportHeight: number,
  useAnimatedEnvelope = false,
): CameraFitResult {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const aspect = safeW / safeH;

  const profileId = resolveViewportProfileId(safeW, safeH);
  const profile = VIEWPORT_CAMERA_PROFILES[profileId];

  const boundsSet = getExhibitionBounds();
  const box = useAnimatedEnvelope ? boundsSet.animatedEnvelope : boundsSet.completed;

  // Projected isometric extents (~42–45° yaw, ~30–34° pitch)
  const projectedWidth = (box.width * 0.72 + box.depth * 0.72) * 1.04;
  const projectedHeight =
    (box.width * 0.36 + box.depth * 0.36 + box.height * 1.08) * 1.18;

  // Account explicitly for upper branding safe zone & bottom skip-control zone
  const verticalUsableFraction = Math.max(
    0.45,
    1 - profile.topSafeReserve - profile.bottomSafeReserve,
  );
  const effectiveWidthPx = safeW * profile.safeMarginFactor;
  const effectiveHeightPx = safeH * Math.min(profile.safeMarginFactor, verticalUsableFraction);

  const zoomX = effectiveWidthPx / projectedWidth;
  const zoomY = effectiveHeightPx / projectedHeight;
  const rawZoom = Math.min(zoomX, zoomY);
  const zoom = Math.max(profile.minZoom, Math.min(profile.maxZoom, rawZoom));

  return {
    zoom: Number(zoom.toFixed(2)),
    profile,
    profileId,
    effectiveWidthPx: Math.round(effectiveWidthPx),
    effectiveHeightPx: Math.round(effectiveHeightPx),
    aspect: Number(aspect.toFixed(3)),
    targetBiasY: profile.targetBiasY,
    travelMultiplier: profile.travelMultiplier,
  };
}
