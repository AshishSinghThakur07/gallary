import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { ROBOTICS_LAYOUT } from './roboticsConfig';
import type { RoboticsMaterialSet } from './roboticsMaterials';

export interface IndustrialRobotArmProps {
  materials: RoboticsMaterialSet;
  joint01Ref: React.RefObject<THREE.Group | null>;
  joint02Ref: React.RefObject<THREE.Group | null>;
  joint03Ref: React.RefObject<THREE.Group | null>;
  forearmRollRef: React.RefObject<THREE.Group | null>;
  wristPitchRef: React.RefObject<THREE.Group | null>;
  toolRollRef: React.RefObject<THREE.Group | null>;
  gripperLeftRef: React.RefObject<THREE.Group | null>;
  gripperRightRef: React.RefObject<THREE.Group | null>;
  tcpAnchorRef: React.RefObject<THREE.Group | null>;
  castShadow: boolean;
}

/**
 * Six-axis industrial articulated robotic arm using exact hierarchical joints:
 *   RoboticBase -> Joint01 (yaw) -> Joint02 (shoulder pitch) -> UpperArm
 *     -> Joint03 (elbow pitch) -> Forearm -> ForearmRoll (Axis 4)
 *     -> WristPitch (Axis 5) -> ToolRoll (Axis 6) -> EndEffector
 *     -> GripperLeft / GripperRight + TCP anchor
 */
export function IndustrialRobotArm({
  materials,
  joint01Ref,
  joint02Ref,
  joint03Ref,
  forearmRollRef,
  wristPitchRef,
  toolRollRef,
  gripperLeftRef,
  gripperRightRef,
  tcpAnchorRef,
  castShadow,
}: IndustrialRobotArmProps) {
  const { robot } = ROBOTICS_LAYOUT;

  const upperHousingGeom = useMemo(
    () => new RoundedBoxGeometry(0.19, robot.upperLen * 0.84, 0.21, 3, 0.028),
    [robot.upperLen],
  );
  const foreHousingGeom = useMemo(
    () => new RoundedBoxGeometry(0.145, robot.foreLen * 0.8, 0.16, 3, 0.024),
    [robot.foreLen],
  );

  // Subtle curved umbilical cable conduit along upper arm
  const upperCableGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.08, 0.09),
      new THREE.Vector3(-0.16, 0.36, 0.13),
      new THREE.Vector3(-0.14, 0.68, 0.11),
      new THREE.Vector3(-0.08, 0.9, 0.08),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.014, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      upperHousingGeom.dispose();
      foreHousingGeom.dispose();
      upperCableGeom.dispose();
    };
  }, [upperHousingGeom, foreHousingGeom, upperCableGeom]);

  return (
    <group
      name="RoboticBase"
      position={[robot.basePos[0], robot.basePos[1], robot.basePos[2]]}
    >
      {/* Heavy bolted industrial mounting base */}
      <mesh
        material={materials.housingGraphite}
        position={[0, 0.025, 0]}
        castShadow={castShadow}
        receiveShadow
      >
        <boxGeometry args={[0.62, 0.05, 0.62]} />
      </mesh>
      <mesh
        material={materials.housingDark}
        position={[0, 0.062, 0]}
        castShadow={castShadow}
        receiveShadow
      >
        <cylinderGeometry args={[0.25, 0.28, 0.055, 28]} />
      </mesh>
      {/* Subtle orange initialization ring around base collar */}
      <mesh
        material={materials.baseLed}
        position={[0, 0.093, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.238, 0.0085, 8, 36]} />
      </mesh>

      {/* === AXIS 1: Base Yaw Turret === */}
      <group ref={joint01Ref} name="Joint01_BaseYaw" position={[0, 0.09, 0]}>
        {/* Lower turret cylinder */}
        <mesh
          material={materials.housingGraphite}
          position={[0, 0.1, 0]}
          castShadow={castShadow}
          receiveShadow
        >
          <cylinderGeometry args={[0.2, 0.235, 0.2, 24]} />
        </mesh>
        {/* Dual shoulder yoke cheeks framing Joint 02 servo barrel */}
        <mesh
          material={materials.armOrange}
          position={[0, 0.26, -0.145]}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={[0.24, 0.26, 0.09]} />
        </mesh>
        <mesh
          material={materials.armOrange}
          position={[0, 0.26, 0.145]}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={[0.24, 0.26, 0.09]} />
        </mesh>
        {/* Rear servo drive motor drum */}
        <mesh
          material={materials.housingDark}
          position={[-0.2, 0.34, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow={castShadow}
        >
          <cylinderGeometry args={[0.075, 0.075, 0.14, 18]} />
        </mesh>

        {/* === AXIS 2: Shoulder Pitch (world y = 0.09 + 0.355 = 0.445) === */}
        <group
          ref={joint02Ref}
          name="Joint02_ShoulderPitch"
          position={[0, robot.shoulderPivotY - 0.09, 0]}
        >
          {/* Shoulder precision pivot axle & caps */}
          <mesh
            material={materials.aluminum}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow={castShadow}
          >
            <cylinderGeometry args={[0.105, 0.105, 0.4, 24]} />
          </mesh>
          <mesh
            material={materials.steel}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.058, 0.058, 0.42, 16]} />
          </mesh>

          {/* === UPPER ARM (length L1 = 0.96 along +Y) === */}
          <group name="UpperArm">
            <mesh
              geometry={upperHousingGeom}
              material={materials.armOrange}
              position={[0, robot.upperLen * 0.5, 0]}
              castShadow={castShadow}
              receiveShadow
            />
            {/* Brushed graphite inner structural spine */}
            <mesh
              material={materials.housingGraphite}
              position={[0.088, robot.upperLen * 0.5, 0]}
            >
              <boxGeometry args={[0.036, robot.upperLen * 0.68, 0.12]} />
            </mesh>
            {/* Precision machined elbow mounting clevis */}
            <mesh
              material={materials.aluminum}
              position={[0, robot.upperLen - 0.06, 0]}
            >
              <boxGeometry args={[0.16, 0.14, 0.24]} />
            </mesh>
            {/* Routed flexible umbilical cable conduit */}
            <mesh geometry={upperCableGeom} material={materials.cableRubber} />
          </group>

          {/* === AXIS 3: Elbow Pitch === */}
          <group
            ref={joint03Ref}
            name="Joint03_ElbowPitch"
            position={[0, robot.upperLen, 0]}
          >
            {/* Elbow dual-bearing servo drum */}
            <mesh
              material={materials.housingGraphite}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow={castShadow}
            >
              <cylinderGeometry args={[0.095, 0.095, 0.29, 24]} />
            </mesh>
            <mesh material={materials.aluminum} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.31, 16]} />
            </mesh>

            {/* === FOREARM (length L2 = 0.88 along +Y) === */}
            <group name="Forearm">
              <mesh
                geometry={foreHousingGeom}
                material={materials.housingGraphite}
                position={[0, robot.foreLen * 0.44, 0]}
                castShadow={castShadow}
                receiveShadow
              />
              {/* Matte orange industrial forearm cowl */}
              <mesh
                material={materials.armOrange}
                position={[-0.03, robot.foreLen * 0.46, 0]}
                castShadow={castShadow}
              >
                <boxGeometry args={[0.11, robot.foreLen * 0.62, 0.172]} />
              </mesh>
              {/* Side cable clamp ring */}
              <mesh material={materials.steel} position={[0, robot.foreLen * 0.64, 0]}>
                <boxGeometry args={[0.165, 0.035, 0.185]} />
              </mesh>

              {/* === AXIS 4: Forearm Roll === */}
              <group
                ref={forearmRollRef}
                name="Joint04_ForearmRoll"
                position={[0, robot.foreLen * 0.82, 0]}
              >
                <mesh
                  material={materials.aluminum}
                  position={[0, robot.foreLen * 0.09, 0]}
                  castShadow={castShadow}
                >
                  <cylinderGeometry args={[0.06, 0.068, robot.foreLen * 0.18, 20]} />
                </mesh>

                {/* === AXIS 5: Wrist Pitch (keeps tool flange vertical downward) === */}
                <group
                  ref={wristPitchRef}
                  name="Joint05_WristPitch"
                  position={[0, robot.foreLen * 0.18, 0]}
                >
                  {/* Wrist pitch bearing cylinder */}
                  <mesh
                    material={materials.housingDark}
                    rotation={[Math.PI / 2, 0, 0]}
                    castShadow={castShadow}
                  >
                    <cylinderGeometry args={[0.056, 0.056, 0.15, 20]} />
                  </mesh>

                  {/* === AXIS 6: Tool Flange Roll + Parallel Gripper === */}
                  <group
                    ref={toolRollRef}
                    name="Joint06_ToolRoll"
                    position={[0, 0.055, 0]}
                  >
                    {/* Precision steel ISO mounting flange */}
                    <mesh material={materials.steel} position={[0, 0.015, 0]}>
                      <cylinderGeometry args={[0.062, 0.066, 0.03, 20]} />
                    </mesh>

                    {/* End-effector pneumatic/servo gripper body */}
                    <mesh
                      material={materials.housingGraphite}
                      position={[0, 0.065, 0]}
                      castShadow={castShadow}
                    >
                      <boxGeometry args={[0.11, 0.08, 0.28]} />
                    </mesh>
                    {/* Linear steel guide rail */}
                    <mesh material={materials.aluminum} position={[0, 0.11, 0]}>
                      <boxGeometry args={[0.062, 0.02, 0.29]} />
                    </mesh>

                    {/* Left parallel gripper finger (slides along -Z) */}
                    <group
                      ref={gripperLeftRef}
                      name="GripperLeft"
                      position={[0, robot.gripperDrop - 0.055, -robot.gripperOpenSpread]}
                    >
                      {/* Mounting carriage */}
                      <mesh material={materials.steel} position={[0, -0.075, 0]}>
                        <boxGeometry args={[0.054, 0.04, 0.03]} />
                      </mesh>
                      {/* Precision machined finger blade */}
                      <mesh
                        material={materials.aluminum}
                        position={[0, -0.015, 0]}
                        castShadow={castShadow}
                      >
                        <boxGeometry args={[0.048, 0.13, robot.fingerThickness]} />
                      </mesh>
                      {/* Dark elastomer inner grip pad flush at +fingerThickness/2 */}
                      <mesh material={materials.cableRubber} position={[0, 0, robot.fingerThickness * 0.44]}>
                        <boxGeometry args={[0.042, 0.075, 0.005]} />
                      </mesh>
                    </group>

                    {/* Right parallel gripper finger (slides along +Z) */}
                    <group
                      ref={gripperRightRef}
                      name="GripperRight"
                      position={[0, robot.gripperDrop - 0.055, robot.gripperOpenSpread]}
                    >
                      <mesh material={materials.steel} position={[0, -0.075, 0]}>
                        <boxGeometry args={[0.054, 0.04, 0.03]} />
                      </mesh>
                      <mesh
                        material={materials.aluminum}
                        position={[0, -0.015, 0]}
                        castShadow={castShadow}
                      >
                        <boxGeometry args={[0.048, 0.13, robot.fingerThickness]} />
                      </mesh>
                      <mesh material={materials.cableRubber} position={[0, 0, -robot.fingerThickness * 0.44]}>
                        <boxGeometry args={[0.042, 0.075, 0.005]} />
                      </mesh>
                    </group>

                    {/* Authoritative Tool Center Point (TCP) world-transform anchor (right-side-up +Y) */}
                    <group
                      ref={tcpAnchorRef}
                      name="ToolCenterPoint"
                      position={[0, robot.gripperDrop - 0.055, 0]}
                      rotation={[Math.PI, 0, 0]}
                    />
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
