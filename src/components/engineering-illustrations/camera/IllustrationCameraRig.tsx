import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { IllustrationCameraPose } from '../types/illustration.types';

export interface IllustrationCameraRigProps {
  poseRef: { current: IllustrationCameraPose };
}

/**
 * Authoritative single-owner perspective camera controller.
 * Derives exact quaternion orientation directly from the C1-smooth
 * deterministic timeline pose — guaranteeing zero drift across loops,
 * instant accuracy on seek/replay, zero rolling, and zero per-frame GC.
 */
export function IllustrationCameraRig({ poseRef }: IllustrationCameraRigProps) {
  const { get, size } = useThree();

  const posVec = useRef(new THREE.Vector3());
  const targetVec = useRef(new THREE.Vector3());
  const upVec = useRef(new THREE.Vector3(0, 1, 0));
  const lookMat = useRef(new THREE.Matrix4());
  const desiredQuat = useRef(new THREE.Quaternion());
  const lastAspectRef = useRef(0);
  const lastFovRef = useRef(0);

  useFrame(() => {
    const pose = poseRef.current;
    const persp = get().camera as THREE.PerspectiveCamera;

    posVec.current.set(pose.position[0], pose.position[1], pose.position[2]);
    targetVec.current.set(pose.target[0], pose.target[1], pose.target[2]);
    const orbit = persp.userData.orbitDegrees ?? 0;
    if (orbit) {
      posVec.current.sub(targetVec.current)
        .applyAxisAngle(upVec.current, THREE.MathUtils.degToRad(orbit))
        .add(targetVec.current);
    }
    lookMat.current.lookAt(posVec.current, targetVec.current, upVec.current);
    desiredQuat.current.setFromRotationMatrix(lookMat.current);

    persp.position.copy(posVec.current);
    persp.quaternion.copy(desiredQuat.current);

    const aspect = size.width / Math.max(1, size.height);
    if (
      Math.abs(lastFovRef.current - pose.fov) > 0.005 ||
      Math.abs(aspect - lastAspectRef.current) > 0.001
    ) {
      persp.fov = pose.fov;
      persp.aspect = aspect;
      persp.updateProjectionMatrix();
      lastFovRef.current = pose.fov;
      lastAspectRef.current = aspect;
    }
  });

  return null;
}
