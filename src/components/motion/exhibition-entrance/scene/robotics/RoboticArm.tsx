import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  RobotForearmDecals,
  RobotTurretTag,
} from '../../branding/RobotBrandDecal';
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
  /** Development-only joint pivot markers. */
  showPivots?: boolean;
  onRefsReady?: (refs: RoboticArmRefs) => void;
}

const BOLT_ANGLES = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);

/**
 * Industrial 5-axis articulated robotic manipulator with rounded cast housings,
 * servo motor enclosures, machined bearing rings, mounting bolts, routed cable
 * conduit, and rubber-padded parallel gripper jaws.
 *
 * Hierarchy preserves exact IK pivot contract:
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

  // Pre-build rounded industrial housings & conduit tube once (disposed cleanly on unmount)
  const geos = useMemo(() => {
    const upperHousing = new RoundedBoxGeometry(
      dims.armWidth * 1.12,
      dims.upperArmLength * 0.94,
      dims.armWidth * 1.28,
      3,
      0.028,
    );
    const upperCover = new RoundedBoxGeometry(
      dims.armWidth * 1.24,
      dims.upperArmLength * 0.42,
      dims.armWidth * 0.86,
      3,
      0.022,
    );
    const forearmHousing = new RoundedBoxGeometry(
      dims.armWidth * 0.92,
      dims.forearmLength * 0.92,
      dims.armWidth * 1.02,
      3,
      0.024,
    );
    const gripperBar = new RoundedBoxGeometry(0.42, 0.068, 0.115, 2, 0.014);
    const fingerJaw = new RoundedBoxGeometry(
      dims.fingerWidth,
      dims.fingerHeight,
      dims.fingerDepth,
      2,
      0.006,
    );

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.082, 0.08, -0.05),
      new THREE.Vector3(0.095, dims.upperArmLength * 0.34, -0.105),
      new THREE.Vector3(0.088, dims.upperArmLength * 0.68, -0.098),
      new THREE.Vector3(0.072, dims.upperArmLength - 0.05, -0.06),
    ]);
    const conduit = new THREE.TubeGeometry(cableCurve, 18, 0.014, 8, false);

    return { upperHousing, upperCover, forearmHousing, gripperBar, fingerJaw, conduit };
  }, [dims]);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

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
  const openSpread = ROBOT_PLACEMENT_CONFIG.gripperOpenSpread;
  const padXOffset = dims.fingerWidth / 2 - dims.padThickness / 2;

  return (
    <group name="RobotRoot" position={[rx, ry, rz]}>
      {/* Static machined floor anchor plate + mounting flange */}
      <mesh
        name="RobotAnchorFlange"
        position={[0, 0.022, 0]}
        material={materials.charcoal}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <cylinderGeometry args={[dims.baseRadius * 1.18, dims.baseRadius * 1.24, 0.044, 28]} />
      </mesh>

      {/* Recessed flange mounting bolts */}
      {detail.showFasteners &&
        BOLT_ANGLES.map((angle, idx) => (
          <mesh
            key={idx}
            position={[
              Math.cos(angle) * dims.baseRadius * 1.04,
              0.048,
              Math.sin(angle) * dims.baseRadius * 1.04,
            ]}
            material={materials.brushedMetal}
          >
            <cylinderGeometry args={[0.014, 0.014, 0.014, 6]} />
          </mesh>
        ))}

      {/* Heavy industrial cylindrical pedestal */}
      <mesh
        name="RobotMountBase"
        position={[0, dims.baseHeight / 2 + 0.036, 0]}
        material={materials.darkIndustrial}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <cylinderGeometry args={[dims.baseRadius * 0.86, dims.baseRadius * 0.96, dims.baseHeight, 24]} />
      </mesh>

      {/* Axis 1: Rotating lower turret */}
      <group ref={baseRotRef} name="BaseRotation">
        {/* Anodized slewing bearing ring */}
        <mesh
          position={[0, dims.baseHeight + 0.045, 0]}
          material={materials.brushedMetal}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <cylinderGeometry args={[dims.baseRadius * 0.8, dims.baseRadius * 0.84, 0.036, 24]} />
        </mesh>

        {/* Sculpted ivory turret yoke */}
        <mesh
          position={[0, dims.baseHeight + 0.14, 0]}
          material={materials.ivory}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <cylinderGeometry args={[dims.baseRadius * 0.62, dims.baseRadius * 0.74, 0.16, 24]} />
        </mesh>

        {/* Signature Orange base collar ring */}
        <mesh
          position={[0, dims.baseHeight + 0.08, 0]}
          material={materials.orange}
        >
          <cylinderGeometry args={[dims.baseRadius * 0.76, dims.baseRadius * 0.77, 0.022, 24]} />
        </mesh>

        {/* Compact industrial turret unit tag (AN-08) */}
        <RobotTurretTag
          radius={dims.baseRadius * 0.7}
          heightY={dims.baseHeight + 0.145}
        />

        {/* Axis 2: Shoulder Pivot */}
        <group
          ref={shoulderRef}
          name="ShoulderPivot"
          position={[0, dims.shoulderY, 0]}
        >
          {/* Main shoulder drum + side servo motor housing */}
          <mesh
            rotation={[0, 0, Math.PI / 2]}
            material={materials.charcoal}
            castShadow={detail.castShadows}
          >
            <cylinderGeometry args={[0.125, 0.125, 0.27, 20]} />
          </mesh>
          <mesh
            position={[-0.175, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.darkIndustrial}
            castShadow={detail.castShadows}
          >
            <cylinderGeometry args={[0.088, 0.095, 0.12, 18]} />
          </mesh>
          <mesh
            position={[0.145, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.brushedMetal}
          >
            <cylinderGeometry args={[0.096, 0.096, 0.024, 18]} />
          </mesh>

          {import.meta.env.DEV && showPivots && (
            <mesh material={materials.indicator}>
              <sphereGeometry args={[0.045, 8, 8]} />
            </mesh>
          )}

          {/* Rounded cast industrial upper arm (Signature Orange satin coat) */}
          <mesh
            name="UpperArmSegment"
            geometry={geos.upperHousing}
            position={[0, dims.upperArmLength / 2, 0]}
            material={materials.orange}
            castShadow={detail.castShadows}
            receiveShadow={detail.receiveShadows}
          />

          {/* Protective ivory access shell & recessed seam */}
          {detail.showMechanicalCovers && (
            <mesh
              geometry={geos.upperCover}
              position={[0, dims.upperArmLength * 0.46, 0.014]}
              material={materials.ivory}
              castShadow={detail.castShadows}
            />
          )}

          {/* Flexible routed industrial cable conduit */}
          {detail.showConduits && (
            <mesh geometry={geos.conduit} material={materials.rubber} />
          )}

          {/* Axis 3: Elbow Pivot */}
          <group
            ref={elbowRef}
            name="ElbowPivot"
            position={[0, dims.upperArmLength, 0]}
          >
            <mesh
              rotation={[0, 0, Math.PI / 2]}
              material={materials.charcoal}
              castShadow={detail.castShadows}
            >
              <cylinderGeometry args={[0.102, 0.102, 0.23, 20]} />
            </mesh>
            {/* Machined aluminum bearing flange rings */}
            <mesh
              position={[0.118, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.brushedMetal}
            >
              <cylinderGeometry args={[0.088, 0.088, 0.018, 18]} />
            </mesh>
            <mesh
              position={[-0.142, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.darkIndustrial}
            >
              <cylinderGeometry args={[0.072, 0.076, 0.075, 16]} />
            </mesh>

            {import.meta.env.DEV && showPivots && (
              <mesh material={materials.indicator}>
                <sphereGeometry args={[0.04, 8, 8]} />
              </mesh>
            )}

            {/* Rounded Warm Ivory forearm casting */}
            <mesh
              name="ForearmSegment"
              geometry={geos.forearmHousing}
              position={[0, dims.forearmLength / 2, 0]}
              material={materials.ivory}
              castShadow={detail.castShadows}
              receiveShadow={detail.receiveShadows}
            />

            {/* Industrial Signature Orange torque band */}
            {detail.showJointCaps && (
              <mesh
                position={[0, dims.forearmLength * 0.56, 0]}
                material={materials.orange}
              >
                <boxGeometry args={[dims.armWidth * 0.98, 0.13, dims.armWidth * 1.08]} />
              </mesh>
            )}

            {/* Manufacturer-style RRGI / ROBOTICS LAB / AN-08 decals on both forearm flanks */}
            <RobotForearmDecals
              halfWidth={(dims.armWidth * 0.92) / 2}
              offsetY={dims.forearmLength * 0.28}
            />

            {/* Axis 4: Wrist Pivot (maintained pointing straight down by IK poses) */}
            <group
              ref={wristRef}
              name="WristPivot"
              position={[0, dims.forearmLength, 0]}
            >
              <mesh
                rotation={[0, 0, Math.PI / 2]}
                material={materials.charcoal}
              >
                <cylinderGeometry args={[0.074, 0.074, 0.165, 18]} />
              </mesh>
              <mesh
                position={[0, 0.048, 0]}
                material={materials.brushedMetal}
              >
                <cylinderGeometry args={[0.068, 0.072, 0.036, 18]} />
              </mesh>

              {/* Gripper Root */}
              <group name="GripperRoot" position={[0, 0.08, 0]}>
                {/* Anodized machined crossbar carriage */}
                <mesh
                  geometry={geos.gripperBar}
                  material={materials.brushedMetal}
                  castShadow={detail.castShadows}
                  receiveShadow={detail.receiveShadows}
                />
                {/* Dual linear guide rails */}
                <mesh
                  position={[0, -0.008, 0.059]}
                  rotation={[0, 0, Math.PI / 2]}
                  material={materials.charcoal}
                >
                  <cylinderGeometry args={[0.008, 0.008, 0.38, 8]} />
                </mesh>

                {/* Symmetric Two-Finger Parallel Gripper — initialized strictly from config */}
                <group
                  ref={leftFingerRef}
                  name="LeftFinger"
                  position={[-openSpread, 0.099, 0]}
                >
                  <mesh
                    geometry={geos.fingerJaw}
                    material={materials.darkIndustrial}
                    castShadow={detail.castShadows}
                    receiveShadow={detail.receiveShadows}
                  />
                  {/* Matte rubber inner contact pad (flush with CPU edge at spread = 0.119) */}
                  <mesh
                    position={[padXOffset, 0.04, 0]}
                    material={materials.rubber}
                  >
                    <boxGeometry args={[dims.padThickness, 0.082, dims.fingerDepth * 0.88]} />
                  </mesh>
                </group>

                <group
                  ref={rightFingerRef}
                  name="RightFinger"
                  position={[openSpread, 0.099, 0]}
                >
                  <mesh
                    geometry={geos.fingerJaw}
                    material={materials.darkIndustrial}
                    castShadow={detail.castShadows}
                    receiveShadow={detail.receiveShadows}
                  />
                  {/* Matte rubber inner contact pad */}
                  <mesh
                    position={[-padXOffset, 0.04, 0]}
                    material={materials.rubber}
                  >
                    <boxGeometry args={[dims.padThickness, 0.082, dims.fingerDepth * 0.88]} />
                  </mesh>
                </group>

                {/* Exact world-transform socket tracked by PlacementObject during carry */}
                <group
                  ref={socketRef}
                  name="GripSocket"
                  position={[0, dims.gripperDrop - 0.08, 0]}
                />

                {/* Restrained completion LED indicator */}
                {detail.showStatusIndicator && (
                  <mesh
                    ref={indicatorRef}
                    position={[0, -0.044, 0.062]}
                    material={materials.indicator}
                    visible={false}
                  >
                    <sphereGeometry args={[0.02, 10, 10]} />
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
