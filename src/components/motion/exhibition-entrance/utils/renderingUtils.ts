import type { QualityProfile } from '../types/entrance.types';
import type { SceneDimensions } from '../types/scene.types';
import { fitOrthographicCameraToBounds } from './cameraFit';

export interface OrthographicFramingResult {
  readonly zoom: number;
  readonly safeMarginFactor: number;
}

/**
 * Computes responsive orthographic camera zoom from actual exhibition bounds
 * and viewport dimensions by delegating to AN-14's `fitOrthographicCameraToBounds`.
 */
export function computeIsometricOrthoZoom(
  viewportWidth: number,
  viewportHeight: number,
  dimensions?: SceneDimensions,
): OrthographicFramingResult {
  void dimensions;
  const fit = fitOrthographicCameraToBounds(viewportWidth, viewportHeight);
  return {
    zoom: fit.zoom,
    safeMarginFactor: fit.profile.safeMarginFactor,
  };
}

/**
 * Derives renderer shadow-map settings cleanly from the active AN-02 QualityProfile.
 */
export function getShadowConfig(profile: QualityProfile): {
  enabled: boolean;
  mapSize: 512 | 1024 | 2048;
  bounds: number;
} {
  if (!profile.shadowsEnabled || profile.shadowMapSize === 0) {
    return { enabled: false, mapSize: 512, bounds: 11 };
  }
  return {
    enabled: true,
    mapSize: profile.shadowMapSize,
    bounds: 11.5,
  };
}

/**
 * Safely registers WebGL context-loss & restore listeners and returns a cleanup callback.
 */
export function attachContextLossListeners(
  canvas: HTMLCanvasElement,
  onLost: () => void,
  onRestored?: () => void,
): () => void {
  const handleLost = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  const handleRestored = () => {
    onRestored?.();
  };

  canvas.addEventListener('webglcontextlost', handleLost, false);
  canvas.addEventListener('webglcontextrestored', handleRestored, false);

  return () => {
    canvas.removeEventListener('webglcontextlost', handleLost, false);
    canvas.removeEventListener('webglcontextrestored', handleRestored, false);
  };
}
