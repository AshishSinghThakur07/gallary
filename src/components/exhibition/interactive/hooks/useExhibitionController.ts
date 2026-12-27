import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { createExhibitionController } from '../controller/exhibitionController';
import { DEFAULT_EXHIBITION_THEME_ID } from '../config/exhibitionThemes';
import type {
  CameraViewMode,
  ExhibitionController,
  ExhibitionSnapshot,
  ExhibitionThemeId,
} from '../types/exhibition.types';

export interface UseExhibitionControllerResult {
  controller: ExhibitionController;
  snapshot: ExhibitionSnapshot;
}

/**
 * Creates an isolated ExhibitionController instance scoped cleanly to one
 * `<InteractiveExhibition />` mount and subscribes via `useSyncExternalStore`
 * (zero per-frame React state updates).
 */
export function useExhibitionController(
  initialThemeId: ExhibitionThemeId = DEFAULT_EXHIBITION_THEME_ID,
  initialViewMode: CameraViewMode = 'overview',
): UseExhibitionControllerResult {
  const controller = useMemo(
    () => createExhibitionController(initialThemeId, initialViewMode),
    [initialThemeId, initialViewMode],
  );

  useEffect(() => {
    return () => {
      controller.destroy();
    };
  }, [controller]);

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );

  return { controller, snapshot };
}
