import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CAMERA_PRESETS, SCENE_DIMENSIONS } from '../config/sceneConfig';
import { computeIsometricOrthoZoom } from '../utils/renderingUtils';
import { getExhibitionBounds } from '../utils/sceneBounds';
import type { CameraPresetId } from '../types/scene.types';

export interface SceneCameraProps {
  /** Active camera preset from AN-02 sceneConfig.ts (defaults to establishing isometric view). */
  presetId?: CameraPresetId;
  /** Development-only interactive OrbitControls (strictly disabled in production). */
  enableDevControls?: boolean;
  /** Uses tight container-based fit with zero fullscreen wordmark reserve (embedded cards). */
  embeddedFit?: boolean;
  /** Optional readiness callback fired once camera transform is configured. */
  onCameraReady?: () => void;
}

/**
 * Responsive isometric orthographic camera framing the exhibition platform
 * bounds across ultrawide desktop, laptop, tablet, and narrow mobile viewports.
 *
 * Uses elevated [+X, +Y, +Z] three-quarter positioning for an architectural
 * scale-model aesthetic. Final camera choreography belongs to AN-11.
 */
export function SceneCamera({
  presetId = 'establishing',
  enableDevControls = false,
  embeddedFit = false,
  onCameraReady,
}: SceneCameraProps) {
  const { get, size, invalidate } = useThree();
  const initializedRef = useRef(false);
  const onReadyRef = useRef(onCameraReady);

  useEffect(() => {
    onReadyRef.current = onCameraReady;
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[presetId];
    const cam = get().camera;
    cam.position.set(preset.position[0], preset.position[1], preset.position[2]);
    cam.lookAt(
      preset.target[0],
      embeddedFit ? preset.target[1] - 0.18 : preset.target[1],
      preset.target[2],
    );
    cam.near = -20;
    cam.far = preset.far;

    if ('isOrthographicCamera' in cam && cam.isOrthographicCamera) {
      if (embeddedFit) {
        const box = getExhibitionBounds().completed;
        const projectedW = (box.width * 0.7 + box.depth * 0.7) * 0.94;
        const projectedH = (box.width * 0.34 + box.depth * 0.34 + box.height * 0.95) * 0.98;
        const safeW = Math.max(1, size.width) * 0.95;
        const safeH = Math.max(1, size.height) * 0.92;
        const zoom = Math.max(10, Math.min(115, Math.min(safeW / projectedW, safeH / projectedH)));
        cam.zoom = Number(zoom.toFixed(2));
      } else {
        const { zoom } = computeIsometricOrthoZoom(
          size.width,
          size.height,
          SCENE_DIMENSIONS,
        );
        cam.zoom = zoom * (preset.orthoScale ?? 1);
      }
    }

    cam.updateProjectionMatrix();
    invalidate();

    if (!initializedRef.current) {
      initializedRef.current = true;
      onReadyRef.current?.();
    }
  }, [get, size.width, size.height, presetId, embeddedFit, invalidate]);

  if (import.meta.env.DEV && enableDevControls) {
    return (
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minZoom={14}
        maxZoom={110}
        maxPolarAngle={Math.PI * 0.48}
        onChange={() => invalidate()}
      />
    );
  }

  return null;
}
