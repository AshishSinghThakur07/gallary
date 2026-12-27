import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import {
  ROBOT_DIMENSIONS,
  ROBOT_PLACEMENT_CONFIG,
  ROBOTICS_QUALITY_DETAILS,
} from '../../config/roboticsConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import type { SharedRobotMaterials } from './RoboticAssembly';

export interface RoboticArmRefs {
  baseRotationGroup: THREE.Group | null;
  shoulderPivotGroup: THREE.Group | null;
  elbowPivotGroup: THREE.Group | null;
  wristPivotGroup: THREE.Group | null;
  leftFingerGroup: THREE.Group | null;
  rightFingerGroup: THREE.Group | null;
  gripSocket: THREE.Object3D | null;
  statusIndicator: THREE.Mesh | null;
}

export interface RoboticArmProps {
  tier: RenderingQualityTier;
  materials: SharedRobotMaterials;
  /** Development-only pivot sphere markers. */
  showPivots?: boolean;
  onRefsReady?: (refs: RoboticArmRefs) => void;
}

/**
 * Stylized 5-axis articulated industrial robotic arm with true nested
 * forward-kinematics pivots:
 *   RobotRoot -> BaseRotation -> ShoulderPivot -> UpperArm ->
 *   ElbowPivot -> Forearm -> WristPivot -> GripperRoot -> Left/Right Fingers
 */
export function RoboticArm({
  tier,
  materials,
  showPivots = false,
  onRefsReady,
}: RoboticArmProps) {
  const detail = ROBOTICS_QUALITY_DETAILS[tier];
  const dims = ROBOT_DIMENSIONS;

  const baseRotRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const wristRef = useRef<THREE.Group>(null);
  const leftFingerRef = useRef<THREE.Group>(null);
  const rightFingerRef = useRef<THREE.Group>(null);
  const socketRef = useRef<THREE.Group>(null);
  const indicatorRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    onRefsReady?.({
      baseRotationGroup: baseRotRef.current,
      shoulderPivotGroup: shoulderRef.current,
      elbowPivotGroup: elbowRef.current,
      wristPivotGroup: wristRef.current,
      leftFingerGroup: leftFingerRef.current,
      rightFingerGroup: rightFingerRef.current,
      gripSocket: socketRef.current,
      statusIndicator: indicatorRef.current,
    });
  }, [onRefsReady]);

  const [rx, ry, rz] = ROBOT_PLACEMENT_CONFIG.robotWorldPos;

  return (
    <group name="RobotRoot" position={[rx, ry, rz]}>
      {/* Static dark industrial floor mounting base */}
      <mesh
        name="RobotMountBase"
        position={[0, dims.baseHeight / 2, 0]}
        material={materials.darkIndustrial}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <cylinderGeometry args={[dims.baseRadius * 0.88, dims.baseRadius, dims.baseHeight, 18]} />
      </mesh>

      {/* Axis 1: Rotating lower turret */}
      <group ref={baseRotRef} name="BaseRotation">
        <mesh
          position={[0, dims.baseHeight + 0.09, 0]}
          material={materials.ivory}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <cylinderGeometry args={[dims.baseRadius * 0.68, dims.baseRadius * 0.78, 0.18, 16]} />
        </mesh>

        {/* Axis 2: Shoulder Pivot */}
        <group
          ref={shoulderRef}
          name="ShoulderPivot"
          position={[0, dims.shoulderY, 0]}
        >
          {/* Joint drum */}
          <mesh
            rotation={[0, 0, Math.PI / 2]}
            material={materials.darkIndustrial}
            castShadow={detail.castShadows}
          >
            <cylinderGeometry args={[0.11, 0.11, 0.24, 14]} />
          </mesh>

          {import.meta.env.DEV && showPivots && (
            <mesh material={materials.indicator}>
              <sphereGeometry args={[0.045, 8, 8]} />
            </mesh>
          )}

          {/* Upper arm housing (Signature Orange signature industrial arm) */}
          <mesh
            name="UpperArmSegment"
            position={[0, dims.upperArmLength / 2, 0]}
            material={materials.orange}
            castShadow={detail.castShadows}
            receiveShadow={detail.receiveShadows}
          >
            <boxGeometry args={[dims.armWidth, dims.upperArmLength, dims.armWidth * 1.1]} />
          </mesh>

          {detail.showMechanicalCovers && (
            <mesh
              position={[0, dims.upperArmLength * 0.48, 0]}
              material={materials.ivory}
            >
              <boxGeometry args={[dims.armWidth * 1.18, dims.upperArmLength * 0.32, dims.armWidth * 0.72]} />
            </mesh>
          )}

          {/* Axis 3: Elbow Pivot */}
          <group
            ref={elbowRef}
            name="ElbowPivot"
            position={[0, dims.upperArmLength, 0]}
          >
            <mesh
              rotation={[0, 0, Math.PI / 2]}
              material={materials.brushedMetal}
              castShadow={detail.castShadows}
            >
              <cylinderGeometry args={[0.09, 0.09, 0.2, 14]} />
            </mesh>

            {import.meta.env.DEV && showPivots && (
              <mesh material={materials.indicator}>
                <sphereGeometry args={[0.04, 8, 8]} />
              </mesh>
            )}

            {/* Forearm segment */}
            <mesh
              name="ForearmSegment"
              position={[0, dims.forearmLength / 2, 0]}
              material={materials.ivory}
              castShadow={detail.castShadows}
              receiveShadow={detail.receiveShadows}
            >
              <boxGeometry args={[dims.armWidth * 0.84, dims.forearmLength, dims.armWidth * 0.9]} />
            </mesh>

            {detail.showJointCaps && (
              <mesh
                position={[0, dims.forearmLength * 0.52, 0]}
                material={materials.orange}
              >
                <boxGeometry args={[dims.armWidth * 0.94, dims.forearmLength * 0.16, dims.armWidth * 0.96]} />
              </mesh>
            )}

            {/* Axis 4: Wrist Pivot (maintained pointing straight down by IK poses) */}
            <group
              ref={wristRef}
              name="WristPivot"
              position={[0, dims.forearmLength, 0]}
            >
              <mesh
                rotation={[0, 0, Math.PI / 2]}
                material={materials.darkIndustrial}
              >
                <cylinderGeometry args={[0.068, 0.068, 0.15, 12]} />
              </mesh>

              {/* Gripper Root */}
              <group name="GripperRoot" position={[0, 0.08, 0]}>
                {/* Crossbar rail */}
                <mesh
                  material={materials.brushedMetal}
                  castShadow={detail.castShadows}
                >
                  <boxGeometry args={[0.38, 0.055, 0.1]} />
                </mesh>

                {/* Symmetric Two-Finger Parallel Gripper */}
                <group ref={leftFingerRef} name="LeftFinger" position={[-0.14, 0.09, 0]}>
                  <mesh material={materials.darkIndustrial} castShadow={detail.castShadows}>
                    <boxGeometry args={[0.036, 0.16, 0.072]} />
                  </mesh>
                </group>
                <group ref={rightFingerRef} name="RightFinger" position={[0.14, 0.09, 0]}>
                  <mesh material={materials.darkIndustrial} castShadow={detail.castShadows}>
                    <boxGeometry args={[0.036, 0.16, 0.072]} />
                  </mesh>
                </group>

                {/* Exact world-transform socket tracked by PlacementObject during carry */}
                <group
                  ref={socketRef}
                  name="GripSocket"
                  position={[0, dims.gripperDrop - 0.08, 0]}
                />

                {/* Completion indicator */}
                {detail.showStatusIndicator && (
                  <mesh
                    ref={indicatorRef}
                    position={[0, -0.04, 0.055]}
                    material={materials.indicator}
                    visible={false}
                  >
                    <sphereGeometry args={[0.022, 8, 8]} />
                  </mesh>
                )}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
