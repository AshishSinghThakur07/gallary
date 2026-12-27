import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';
import { evaluateRoboticsDemo, INTERACTIVE_ROBOT } from './roboticsKinematics';

export interface RoboticsStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

/**
 * IE-06 — Robotics & Mechatronics (10.0s deterministic demonstration).
 * Independent articulated 5-axis industrial manipulator with analytical IK,
 * bearing drums, flush parallel-jaw gripper, intake tray, placement jig,
 * and deterministic object attachment (zero preloader coupling).
 */
export function RoboticsStallBay({
  materials,
  accentColor,
  castShadow,
  isActive,
  demoTimeRef,
}: RoboticsStallBayProps) {
  const turretRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const wristRef = useRef<THREE.Group>(null);
  const leftJawRef = useRef<THREE.Mesh>(null);
  const rightJawRef = useRef<THREE.Mesh>(null);
  const payloadRef = useRef<THREE.Group>(null);

  const [bx, by, bz] = INTERACTIVE_ROBOT.baseLocalPos;
  const [ow, oh, od] = INTERACTIVE_ROBOT.objectSize;

  useFrame(() => {
    const t = isActive ? Math.max(0, Math.min(10, demoTimeRef.current)) : 10;
    const pose = evaluateRoboticsDemo(t);

    if (turretRef.current) turretRef.current.rotation.y = pose.baseYaw;
    if (shoulderRef.current) shoulderRef.current.rotation.z = pose.shoulderPitch;
    if (elbowRef.current) elbowRef.current.rotation.z = pose.elbowPitch;
    if (wristRef.current) wristRef.current.rotation.z = pose.wristPitch;

    if (leftJawRef.current) leftJawRef.current.position.z = -pose.gripperSpread;
    if (rightJawRef.current) rightJawRef.current.position.z = pose.gripperSpread;

    if (payloadRef.current) {
      if (pose.attachment === 'at-pickup') {
        payloadRef.current.position.set(...INTERACTIVE_ROBOT.pickupPos);
        payloadRef.current.rotation.y = 0;
      } else if (pose.attachment === 'at-placement') {
        payloadRef.current.position.set(...INTERACTIVE_ROBOT.placementPos);
        payloadRef.current.rotation.y = 0;
      } else {
        payloadRef.current.position.set(...pose.tipWorldLocal);
        payloadRef.current.rotation.y = pose.baseYaw;
      }
    }
  });

  return (
    <group name="RoboticsBayInteractive">
      {/* Compact Industrial Manipulator Assembly */}
      <group position={[bx, by, bz]}>
        {/* Heavy bolted base pedestal */}
        <mesh position={[0, 0.04, 0]} material={materials.charcoal} castShadow={castShadow} receiveShadow>
          <cylinderGeometry args={[0.19, 0.22, 0.08, 24]} />
        </mesh>

        {/* Rotating Turret */}
        <group ref={turretRef} position={[0, 0.08, 0]}>
          <mesh position={[0, 0.075, 0]} material={materials.industrialNavy} castShadow={castShadow}>
            <cylinderGeometry args={[0.125, 0.145, 0.15, 22]} />
          </mesh>
          {/* Rear servo motor housing */}
          <mesh position={[-0.1, 0.12, 0]} material={materials.charcoal}>
            <boxGeometry args={[0.14, 0.1, 0.14]} />
          </mesh>

          {/* Shoulder joint pivot */}
          <group ref={shoulderRef} position={[0, INTERACTIVE_ROBOT.shoulderOffsetY - 0.08, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.charcoal}>
              <cylinderGeometry args={[0.068, 0.068, 0.16, 18]} />
            </mesh>
            {/* Twin-side orange upper arm */}
            <mesh position={[0, INTERACTIVE_ROBOT.upperLen / 2, 0]} material={materials.signatureOrange} castShadow={castShadow}>
              <boxGeometry args={[0.085, INTERACTIVE_ROBOT.upperLen, 0.085]} />
