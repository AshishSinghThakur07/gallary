import gsap from 'gsap';
import type * as THREE from 'three';
import { getResponsiveFov } from '../config/exhibitionCameraConfig';
import type { CameraPreset } from '../types/exhibition.types';

export interface CameraTransitionParams {
  camera: THREE.PerspectiveCamera;
  lookTarget: THREE.Vector3;
  preset: CameraPreset;
  aspect: number;
  immediate?: boolean;
  onComplete?: () => void;
}

/**
 * Runs a single authoritative GSAP transition animating camera position,
 * look-at target, and responsive FOV smoothly without competing rAF loops.
 */
export function createCameraTransitionTween({
  camera,
  lookTarget,
  preset,
  aspect,
  immediate = false,
  onComplete,
}: CameraTransitionParams): gsap.core.Timeline {
  const destFov = getResponsiveFov(preset.fov, aspect);

  if (immediate || preset.transitionDuration <= 0) {
    camera.position.set(preset.position[0], preset.position[1], preset.position[2]);
    lookTarget.set(preset.target[0], preset.target[1], preset.target[2]);
    camera.fov = destFov;
    camera.updateProjectionMatrix();
    camera.lookAt(lookTarget);
    onComplete?.();
    return gsap.timeline();
  }

  const tl = gsap.timeline({
    defaults: { ease: 'power3.inOut' },
    onUpdate: () => {
      camera.lookAt(lookTarget);
    },
