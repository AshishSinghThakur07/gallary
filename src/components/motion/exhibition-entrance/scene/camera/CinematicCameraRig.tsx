import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createCameraTimeline,
  type CameraAnimationController,
} from '../../animation/cameraTimeline';
import { CAMERA_SHOTS, type CameraShotId } from '../../config/cameraPaths';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { fitOrthographicCameraToBounds } from '../../utils/cameraFit';
import { computeIsometricOrthoZoom } from '../../utils/renderingUtils';

export interface CameraHandoffHandle {
  timeline: gsap.core.Timeline;
  reset: () => void;
  applyShot: (shotId: CameraShotId) => void;
  refreshFraming: () => void;
  completeImmediately: () => void;
}

export interface CinematicCameraRigProps {
  tier: RenderingQualityTier;
  /** Development-only visualization of camera path and target nodes. */
  showPathHelper?: boolean;
  onControllerReady?: (handle: CameraHandoffHandle) => void;
}

/**
 * Headless AN-11/AN-14 camera rig integrating responsive bounds-fitted
 * orthographic framing with MasterEntranceTimeline `cameraSlot`.
 * Updates framing smoothly on resize/orientation without restarting playback.
 */
export function CinematicCameraRig({
  tier,
  showPathHelper = false,
  onControllerReady,
}: CinematicCameraRigProps) {
  const { get, size, invalidate } = useThree();
  const sizeRef = useRef(size);
  const controllerRef = useRef<CameraAnimationController | null>(null);
  const onReadyRef = useRef(onControllerReady);

  useEffect(() => {
    sizeRef.current = size;
    onReadyRef.current = onControllerReady;
  });

  useEffect(() => {
    const isCompactViewport = sizeRef.current.width < 640;
    const controller = createCameraTimeline({
      getCamera: () => get().camera,
      getBaseZoom: () =>
        computeIsometricOrthoZoom(
          sizeRef.current.width,
          sizeRef.current.height,
          SCENE_DIMENSIONS,
        ).zoom,
      getFit: () =>
        fitOrthographicCameraToBounds(
          sizeRef.current.width,
          sizeRef.current.height,
        ),
      tier,
      isCompactViewport,
      invalidate,
    });
    controllerRef.current = controller;

    onReadyRef.current?.({
      timeline: controller.timeline,
      reset: () => controller.reset(),
      applyShot: (shotId) => controller.applyShot(shotId),
      refreshFraming: () => controller.refreshFraming(),
      completeImmediately: () => controller.completeImmediately(),
    });

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [get, tier, invalidate]);

  // Preserve current animation progress while adapting camera zoom/bias on resize
  useEffect(() => {
    controllerRef.current?.refreshFraming();
  }, [size.width, size.height]);

  // Dev-only camera path line + shot nodes
  const pathHelpers = useMemo(() => {
    const pts = CAMERA_SHOTS.map(
      (s) => new THREE.Vector3(s.position[0], s.position[1], s.position[2]),
    );
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#FF8500',
      transparent: true,
      opacity: 0.75,
    });
    const lineObj = new THREE.Line(lineGeo, lineMat);
    return { lineGeo, lineMat, lineObj, pts };
  }, []);

  useEffect(() => {
    return () => {
      pathHelpers.lineGeo.dispose();
      pathHelpers.lineMat.dispose();
    };
  }, [pathHelpers]);

  if (!import.meta.env.DEV || !showPathHelper) return null;

  return (
    <group name="DevCameraPathHelpers">
      <primitive object={pathHelpers.lineObj} />
      {pathHelpers.pts.map((pt, idx) => (
        <mesh key={idx} position={[pt.x, pt.y, pt.z]}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshBasicMaterial color="#C93632" />
        </mesh>
      ))}
    </group>
  );
}
