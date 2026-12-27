import { localToWorld } from '../animation/demoMath';
import { EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import { getExhibitionThemeById } from '../config/exhibitionThemes';
import type { ExhibitionHotspot } from '../config/exhibitionHotspots';
import type { CameraPreset, ExhibitionThemeId, Vec3 } from '../types/exhibition.types';

export interface StallOrbitLimits {
  readonly target: Vec3;
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly minPolarAngle: number;
  readonly maxPolarAngle: number;
}

export function getOverviewCameraPose(): CameraPreset {
  return EXHIBITION_SCENE_CONFIG.overviewCamera;
}

/** Returns meaningful manual-exploration orbit target & limits per stall. */
export function getStallOrbitLimits(themeId: ExhibitionThemeId): StallOrbitLimits {
  const theme = getExhibitionThemeById(themeId);
  const target = localToWorld(
    [0, Math.min(1.05, theme.dimensions.height * 0.5), 0.06],
    theme.transform.position,
    theme.transform.rotation[1],
  );
  return {
    target,
    minDistance: 1.8,
    maxDistance: 13.5,
    minPolarAngle: 0.25,
    maxPolarAngle: Math.PI / 2 - 0.14,
  };
}
