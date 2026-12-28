import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { evaluateMiniRobot } from '../animation/overviewMotionClock';
import { MINI_ROBOT_LAYOUT } from '../config/overviewLayout';
import type { MiniModelProps } from './MiniProcessor';

/**
 * Element 02 — Robotics & Mechatronics.
 * Lightweight 6-axis industrial arm executing an exact analytical-IK 8.0s
 * round-trip pick-and-place cycle (pickup -> fixture -> return -> rest)
 * with zero workpiece teleportation.
 */
export function MiniRobot({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const yawRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const wristRef = useRef<THREE.Group>(null);
  const jawLRef = useRef<THREE.Mesh>(null);
  const jawRRef = useRef<THREE.Mesh>(null);
  const heldPartRef = useRef<THREE.Mesh>(null);
  const pickupPartRef = useRef<THREE.Mesh>(null);
  const fixturePartRef = useRef<THREE.Mesh>(null);

  const [bx, , bz] = MINI_ROBOT_LAYOUT.baseLocalPos;
  const [wpX, wpY, wpZ] = MINI_ROBOT_LAYOUT.workpieceSize;
  const { upperLen, foreLen, shoulderPivotY, gripperDrop } = MINI_ROBOT_LAYOUT;

  useFrame(() => {
    const s = evaluateMiniRobot(timeRef.current);
    if (yawRef.current) yawRef.current.rotation.y = s.baseYaw;
    if (shoulderRef.current) shoulderRef.current.rotation.z = s.shoulderPitch;
    if (elbowRef.current) elbowRef.current.rotation.z = s.elbowPitch;
    if (wristRef.current) wristRef.current.rotation.z = s.wristPitch;

    if (jawLRef.current) jawLRef.current.position.z = -s.jawSpread;
    if (jawRRef.current) jawRRef.current.position.z = s.jawSpread;

    if (heldPartRef.current) heldPartRef.current.visible = s.partState === 'attached';
    if (pickupPartRef.current) pickupPartRef.current.visible = s.partState === 'at-pickup';
    if (fixturePartRef.current) fixturePartRef.current.visible = s.partState === 'at-fixture';
  });

  return (
    <group
      name="OverviewRobotics"
      position={[position[0], position[1], position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {hovered && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.67, 36]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Compact machined workstation base */}
      <mesh position={[0, 0.018, 0]} material={materials.graphiteDark} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[1.08, 0.036, 0.92]} />
      </mesh>

      {/* Pickup pad A */}
      <mesh
        position={[MINI_ROBOT_LAYOUT.pickupLocal[0], 0.036 * 0.5, MINI_ROBOT_LAYOUT.pickupLocal[2]]}
        material={materials.graphite}
        receiveShadow
      >
        <boxGeometry args={[0.24, 0.036, 0.24]} />
      </mesh>
      {/* Static workpiece at pickup */}
      <mesh
        ref={pickupPartRef}
        position={[
          MINI_ROBOT_LAYOUT.pickupPartCenter[0],
          MINI_ROBOT_LAYOUT.pickupPartCenter[1],
          MINI_ROBOT_LAYOUT.pickupPartCenter[2],
        ]}
        material={materials.aluminum}
        castShadow={enableShadows}
      >
        <boxGeometry args={[wpX, wpY, wpZ]} />
      </mesh>

      {/* Precision fixture pad B */}
      <mesh
        position={[MINI_ROBOT_LAYOUT.fixtureLocal[0], 0.048 * 0.5, MINI_ROBOT_LAYOUT.fixtureLocal[2]]}
        material={materials.graphite}
        receiveShadow
      >
        <boxGeometry args={[0.26, 0.048, 0.26]} />
      </mesh>
      <mesh
        position={[MINI_ROBOT_LAYOUT.fixtureLocal[0], 0.052, MINI_ROBOT_LAYOUT.fixtureLocal[2]]}
        material={materials.orangeAccent}
      >
        <boxGeometry args={[0.14, 0.008, 0.022]} />
      </mesh>
      {/* Static workpiece at fixture */}
      <mesh
        ref={fixturePartRef}
        visible={false}
        position={[
          MINI_ROBOT_LAYOUT.fixturePartCenter[0],
          MINI_ROBOT_LAYOUT.fixturePartCenter[1],
          MINI_ROBOT_LAYOUT.fixturePartCenter[2],
        ]}
        material={materials.aluminum}
        castShadow={enableShadows}
      >
        <boxGeometry args={[wpX, wpY, wpZ]} />
      </mesh>

      {/* Robot base & articulated kinematic chain */}
      <group position={[bx, 0.0, bz]}>
        <mesh position={[0, 0.05, 0]} material={materials.graphiteDark} castShadow={enableShadows}>
          <cylinderGeometry args={[0.16, 0.19, 0.07, 16]} />
        </mesh>

        <group ref={yawRef}>
          {/* Rotating turret */}
          <mesh position={[0, 0.165, 0]} material={materials.ivoryMatte} castShadow={enableShadows}>
            <cylinderGeometry args={[0.115, 0.135, 0.17, 16]} />
          </mesh>
          <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.orangePainted}>
            <cylinderGeometry args={[0.075, 0.075, 0.16, 14]} />
          </mesh>

          {/* Shoulder joint */}
          <group ref={shoulderRef} position={[0, shoulderPivotY, 0]}>
            <mesh position={[0, upperLen * 0.5, 0]} material={materials.orangePainted} castShadow={enableShadows}>
              <boxGeometry args={[0.095, upperLen, 0.095]} />
            </mesh>
            <mesh position={[0, upperLen * 0.5, 0.052]} material={materials.ivoryMatte}>
              <boxGeometry args={[0.028, upperLen * 0.56, 0.012]} />
            </mesh>

            {/* Elbow joint */}
            <group ref={elbowRef} position={[0, upperLen, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.graphiteDark} castShadow={enableShadows}>
                <cylinderGeometry args={[0.068, 0.068, 0.125, 14]} />
              </mesh>
              <mesh position={[0, foreLen * 0.5, 0]} material={materials.steel} castShadow={enableShadows}>
                <boxGeometry args={[0.068, foreLen, 0.068]} />
              </mesh>

              {/* Wrist assembly (held strictly vertical downward) */}
              <group ref={wristRef} position={[0, foreLen, 0]}>
                <mesh position={[0, 0.035, 0]} material={materials.graphiteDark}>
                  <cylinderGeometry args={[0.055, 0.055, 0.07, 12]} />
                </mesh>
                {/* Parallel gripper jaws */}
                <mesh position={[0, 0.085, 0]} material={materials.graphite}>
                  <boxGeometry args={[0.05, 0.025, 0.21]} />
                </mesh>
                <mesh
                  ref={jawLRef}
                  position={[0, gripperDrop, -MINI_ROBOT_LAYOUT.gripperOpenSpread]}
                  material={materials.orangePainted}
                >
                  <boxGeometry args={[0.028, 0.095, 0.018]} />
                </mesh>
                <mesh
                  ref={jawRRef}
                  position={[0, gripperDrop, MINI_ROBOT_LAYOUT.gripperOpenSpread]}
                  material={materials.orangePainted}
                >
                  <boxGeometry args={[0.028, 0.095, 0.018]} />
                </mesh>
                {/* Carried workpiece anchored exactly at TCP */}
                <mesh
                  ref={heldPartRef}
                  visible={false}
                  position={[0, gripperDrop, 0]}
                  material={materials.aluminum}
                  castShadow={enableShadows}
                >
                  <boxGeometry args={[wpX, wpY, wpZ]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
