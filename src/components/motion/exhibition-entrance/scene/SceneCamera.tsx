import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CAMERA_PRESETS, SCENE_DIMENSIONS } from '../config/sceneConfig';
import { computeIsometricOrthoZoom } from '../utils/renderingUtils';
import { getExhibitionBounds } from '../utils/sceneBounds';
import { ARCHITECTURAL_EXPERIENCE_CONFIG } from '@/config/architecturalExperience';
import type { CameraPresetId } from '../types/scene.types';

export interface SceneCameraProps {
  /** Active camera preset from AN-02 sceneConfig.ts (defaults to establishing isometric view). */
  presetId?: CameraPresetId;
  /** Development-only interactive OrbitControls (strictly disabled in production). */
  enableDevControls?: boolean;
  /** Uses tight container-based fit with zero fullscreen wordmark reserve (embedded cards). */
  embeddedFit?: boolean;
  /** Enables continuous smooth zoom-in / zoom-out breathing while frameloop runs. */
  embeddedZoomPulse?: boolean;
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
  embeddedZoomPulse = false,
  onCameraReady,
}: SceneCameraProps) {
  const { get, size, invalidate } = useThree();
  const initializedRef = useRef(false);
  const onReadyRef = useRef(onCameraReady);
  const baseZoomRef = useRef(42);
  const baseTargetRef = useRef({ x: 0, y: 0, z: 0 });
  const pulsePhaseRef = useRef(0);

  useEffect(() => {
    onReadyRef.current = onCameraReady;
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[presetId];
    const cam = get().camera;
    const targetY = embeddedFit ? preset.target[1] - 0.18 : preset.target[1];
    baseTargetRef.current = { x: preset.target[0], y: targetY, z: preset.target[2] };
    cam.position.set(preset.position[0], preset.position[1], preset.position[2]);
    cam.lookAt(preset.target[0], targetY, preset.target[2]);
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
        baseZoomRef.current = Number(zoom.toFixed(2));
        cam.zoom = embeddedZoomPulse
          ? Number((baseZoomRef.current * ARCHITECTURAL_EXPERIENCE_CONFIG.zoomPulse.minScale).toFixed(2))
          : baseZoomRef.current;
      } else {
        const { zoom } = computeIsometricOrthoZoom(
          size.width,
          size.height,
          SCENE_DIMENSIONS,
        );
        baseZoomRef.current = zoom * (preset.orthoScale ?? 1);
        cam.zoom = baseZoomRef.current;
      }
    }

    cam.updateProjectionMatrix();
    invalidate();

    if (!initializedRef.current) {
      initializedRef.current = true;
      onReadyRef.current?.();
    }
  }, [get, size.width, size.height, presetId, embeddedFit, embeddedZoomPulse, invalidate]);

  useFrame((_, delta) => {
    if (!embeddedZoomPulse || !embeddedFit) return;
    const cam = get().camera;
    if (!('isOrthographicCamera' in cam) || !cam.isOrthographicCamera) return;

    const { minScale, maxScale, periodSec } = ARCHITECTURAL_EXPERIENCE_CONFIG.zoomPulse;
    const dt = Math.min(delta, 0.05);
    pulsePhaseRef.current = (pulsePhaseRef.current + (dt * Math.PI * 2) / periodSec) % (Math.PI * 2);

    const t = 0.5 - 0.5 * Math.cos(pulsePhaseRef.current);
    const scale = minScale + (maxScale - minScale) * t;
    cam.zoom = baseZoomRef.current * scale;
    const tgt = baseTargetRef.current;
    cam.lookAt(tgt.x, tgt.y + 0.14 * t, tgt.z);
    cam.updateProjectionMatrix();
  });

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
