import { EXHIBITION_SCENE_CONFIG } from './exhibitionSceneConfig';
import { getExhibitionThemeById } from './exhibitionThemes';
import type {
  CameraPreset,
  CameraViewMode,
  ExhibitionThemeId,
} from '../types/exhibition.types';

export const CAMERA_MOTION_CONFIG = {
  /** Base damping responsiveness for smooth settle on viewport resize. */
  defaultDamp: 3.4,
  /** Maximum FOV expansion for narrow portrait viewports so stalls never crop. */
  maxPortraitFovBoost: 16,
  /** Standard reference desktop aspect ratio (16:10). */
  referenceAspect: 1.6,
} as const;

export function resolveCameraPreset(
  themeId: ExhibitionThemeId,
  viewMode: CameraViewMode,
): CameraPreset {
  if (viewMode === 'overview') {
    return EXHIBITION_SCENE_CONFIG.overviewCamera;
  }
  const theme = getExhibitionThemeById(themeId);
  return viewMode === 'closeup'
    ? theme.cameraAnchors.closeUp
    : theme.cameraAnchors.primary;
}

/**
 * Adjusts camera FOV gracefully on narrower tablets / portrait smartphones
 * while preserving desktop framing verbatim.
 */
export function getResponsiveFov(baseFov: number, aspect: number): number {
  if (aspect >= 1.25) return baseFov;
  const deficit = Math.max(0, 1.25 - aspect);
  return Math.min(
    baseFov + CAMERA_MOTION_CONFIG.maxPortraitFovBoost,
    baseFov + deficit * 24,
  );
}
