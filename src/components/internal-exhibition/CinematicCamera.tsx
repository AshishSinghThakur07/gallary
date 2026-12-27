import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface CinematicCameraProps {
  targetPosition: readonly [number, number, number];
  targetLookAt: readonly [number, number, number];
  targetFov?: number;
  /** Gentle smoothing speed (higher = snappier). */
  damp?: number;
}

/**
 * Shared perspective camera controller smoothly gliding between architectural
 * exhibition viewpoints with zero React per-frame state updates.
 */
export function CinematicCamera({
  targetPosition,
  targetLookAt,
  targetFov = 40,
  damp = 3.2,
}: CinematicCameraProps) {
  const { get, size } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...targetPosition));
  const desiredLook = useRef(new THREE.Vector3(...targetLookAt));
  const currentLook = useRef(new THREE.Vector3(...targetLookAt));

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const alpha = 1 - Math.exp(-damp * dt);
    const cam = get().camera;

    const aspect = Math.max(1, size.width) / Math.max(1, size.height);
    const mobileScale = aspect < 0.85 ? 1.38 : 1;

    desiredPos.current.set(
      targetPosition[0] * mobileScale,
      targetPosition[1] * (aspect < 0.85 ? 1.15 : 1),
      targetPosition[2] * mobileScale,
    );
    desiredLook.current.set(
      targetLookAt[0],
      targetLookAt[1],
      targetLookAt[2],
    );

    cam.position.lerp(desiredPos.current, alpha);
    currentLook.current.lerp(desiredLook.current, alpha);
    cam.lookAt(currentLook.current);

    if (cam instanceof THREE.PerspectiveCamera) {
      const fovTarget = aspect < 0.85 ? Math.min(54, targetFov + 6) : targetFov;
      if (Math.abs(cam.fov - fovTarget) > 0.05) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, fovTarget, alpha);
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}
