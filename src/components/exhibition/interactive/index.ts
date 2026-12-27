export { InteractiveExhibition } from './InteractiveExhibition';
export { EXHIBITION_THEMES, EXHIBITION_THEME_MAP, getExhibitionThemeById } from './config/exhibitionThemes';
export { EXHIBITION_SCENE_CONFIG, EXHIBITION_BRAND, EXHIBITION_PALETTE } from './config/exhibitionSceneConfig';
export { createExhibitionController } from './controller/exhibitionController';
export type {
  CameraPreset,
  CameraViewMode,
  ExhibitionController,
  ExhibitionLifecycleState,
  ExhibitionQualityTier,
  ExhibitionSnapshot,
  ExhibitionTheme,
  ExhibitionThemeId,
} from './types/exhibition.types';
