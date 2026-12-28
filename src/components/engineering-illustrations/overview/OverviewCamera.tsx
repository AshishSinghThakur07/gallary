import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { expDampFactor, MOTION_PROFILES } from '../motion/motionProfiles';
import type { IllustrationQualityTier } from '../types/illustration.types';
import { OVERVIEW_CAMERA_POSES } from './config/overviewLayout';

export interface OverviewCameraProps {
  reducedMotion: boolean;
  tier: IllustrationQualityTier;
}

/**
 * Calm near-isometric camera rig for IA-15 floating engineering island.
 * - Zero endless orbit or jarring motion
 * - Dedicated desktop / tablet / mobile framing
 * - Restrained desktop mouse parallax (~1.4 deg horiz / ~0.7 deg vert max),
 *   disabled on touch-only devices, LOW quality tier, and reduced motion.
 */
export function OverviewCamera({ reducedMotion, tier }: OverviewCameraProps) {
  const { get, size, gl } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const smoothedPtrRef = useRef({ x: 0, y: 0 });
  const mountElapsedRef = useRef(0);
  const lookTargetRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const dom = gl.domElement;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion || tier === 'LOW') return;
      const rect = dom.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    dom.addEventListener('pointermove', onMove, { passive: true });
    dom.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerleave', onLeave);
    };
  }, [gl, reducedMotion, tier]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    mountElapsedRef.current = Math.min(1.0, mountElapsedRef.current + dt);

    const w = size.width;
    const pose =
      w < 640
        ? OVERVIEW_CAMERA_POSES.mobile
        : w < 1024
          ? OVERVIEW_CAMERA_POSES.tablet
          : OVERVIEW_CAMERA_POSES.desktop;

    const ease = reducedMotion ? 1 : 1 - Math.pow(1 - Math.min(1, mountElapsedRef.current / 0.6), 3);
    const introZ = (1 - ease) * 0.42;

    const allowParallax = !reducedMotion && tier !== 'LOW' && w >= 1024;
    const tx = allowParallax ? pointerRef.current.x : 0;
    const ty = allowParallax ? pointerRef.current.y : 0;
    const damp = expDampFactor(MOTION_PROFILES['cinematic-camera'].dampingLambda, dt);
    smoothedPtrRef.current.x += (tx - smoothedPtrRef.current.x) * damp;
    smoothedPtrRef.current.y += (ty - smoothedPtrRef.current.y) * damp;

    // At distance ~9.3, +/-0.22 X ≈ +/-1.35 deg, +/-0.12 Y ≈ +/-0.74 deg
    const cam = get().camera as THREE.PerspectiveCamera;
    cam.position.set(
      pose.position[0] + smoothedPtrRef.current.x * 0.22,
      pose.position[1] - smoothedPtrRef.current.y * 0.12,
      pose.position[2] + introZ,
    );
    if (Math.abs(cam.fov - pose.fov) > 0.05) {
      cam.fov = pose.fov;
      cam.updateProjectionMatrix();
    }
    lookTargetRef.current.set(pose.target[0], pose.target[1], pose.target[2]);
    cam.lookAt(lookTargetRef.current);
  });

  return null;
}
