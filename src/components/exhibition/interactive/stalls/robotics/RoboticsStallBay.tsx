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
            </mesh>
            {/* Bearing detail cap */}
            <mesh position={[0, 0, 0.086]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedAluminium}>
              <cylinderGeometry args={[0.04, 0.04, 0.016, 16]} />
            </mesh>

            {/* Elbow pivot */}
            <group ref={elbowRef} position={[0, INTERACTIVE_ROBOT.upperLen, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.charcoal}>
                <cylinderGeometry args={[0.056, 0.056, 0.13, 18]} />
              </mesh>
              <mesh position={[0, INTERACTIVE_ROBOT.foreLen / 2, 0]} material={materials.ivoryPanel} castShadow={castShadow}>
                <boxGeometry args={[0.068, INTERACTIVE_ROBOT.foreLen, 0.068]} />
              </mesh>

              {/* Wrist pitch assembly */}
              <group ref={wristRef} position={[0, INTERACTIVE_ROBOT.foreLen, 0]}>
                <mesh position={[0, 0.04, 0]} material={materials.brushedAluminium}>
                  <boxGeometry args={[0.078, 0.06, 0.095]} />
                </mesh>
                {/* Parallel-jaw gripper bar */}
                <mesh position={[0, 0.085, 0]} material={materials.charcoal}>
                  <boxGeometry args={[0.045, 0.03, 0.24]} />
                </mesh>
                {/* Left / Right clamp jaws moving strictly along local Z */}
                <mesh ref={leftJawRef} position={[0, 0.14, -INTERACTIVE_ROBOT.gripperOpenSpread]} material={materials.brushedAluminium}>
                  <boxGeometry args={[0.036, 0.095, INTERACTIVE_ROBOT.fingerWidth]} />
                </mesh>
                <mesh ref={rightJawRef} position={[0, 0.14, INTERACTIVE_ROBOT.gripperOpenSpread]} material={materials.brushedAluminium}>
                  <boxGeometry args={[0.036, 0.095, INTERACTIVE_ROBOT.fingerWidth]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Intake Pickup Tray */}
      <group position={[INTERACTIVE_ROBOT.pickupPos[0], 0.77, INTERACTIVE_ROBOT.pickupPos[2]]}>
        <mesh position={[0, 0.02, 0]} material={materials.navyFrame} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.24, 0.04, 0.24]} />
        </mesh>
        <mesh position={[0, 0.042, 0]} material={materials.brushedAluminium}>
          <boxGeometry args={[0.16, 0.008, 0.16]} />
        </mesh>
      </group>

      {/* Precision Placement Fixture Jig */}
      <group position={[INTERACTIVE_ROBOT.placementPos[0], 0.77, INTERACTIVE_ROBOT.placementPos[2]]}>
        <mesh position={[0, 0.025, 0]} material={materials.industrialNavy} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.24, 0.05, 0.24]} />
        </mesh>
        <mesh position={[0, 0.053, 0]}>
          <boxGeometry args={[0.15, 0.006, 0.15]} />
          <meshStandardMaterial color={accentColor} roughness={0.42} metalness={0.14} />
        </mesh>
      </group>

      {/* Carried Precision Module (deterministic transform — zero teleporting) */}
      <group ref={payloadRef} position={[...INTERACTIVE_ROBOT.pickupPos]}>
        <mesh castShadow={castShadow}>
          <boxGeometry args={[ow, oh, od]} />
          <meshStandardMaterial color="#1E2B40" roughness={0.42} metalness={0.34} />
        </mesh>
        <mesh position={[0, oh / 2 + 0.004, 0]} material={materials.brushedAluminium}>
          <boxGeometry args={[ow * 0.76, 0.008, od * 0.76]} />
        </mesh>
        <mesh position={[0, oh / 2 + 0.009, 0]}>
          <boxGeometry args={[ow * 0.26, 0.004, od * 0.26]} />
          <meshStandardMaterial color={accentColor} roughness={0.36} />
        </mesh>
      </group>

      {/* Side compact conveyor bay pedestal */}
      <group position={[1.05, 0.08, -0.22]}>
        <mesh position={[0, 0.34, 0]} material={materials.navyFrame} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.56, 0.68, 0.44]} />
        </mesh>
        <mesh position={[0, 0.71, 0]} material={materials.charcoal}>
          <boxGeometry args={[0.5, 0.06, 0.28]} />
        </mesh>
        {[-0.18, 0, 0.18].map((rx) => (
          <mesh key={rx} position={[rx, 0.71, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.025, 0.025, 0.3, 12]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
