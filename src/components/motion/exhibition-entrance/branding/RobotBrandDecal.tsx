import { PhysicalSignageText } from './PhysicalSignageText';
import {
  drawRobotArmDecal,
  drawRobotUnitTag,
} from './signageTextures';

export interface RobotArmDecalPairProps {
  /** Exact half-width of the forearm housing along local X. */
  halfWidth: number;
  /** Local vertical offset placing decal below the orange torque band. */
  offsetY: number;
}

/**
 * Dual surface-aligned manufacturer decals (`RRGI / ROBOTICS LAB / AN-08`)
 * mounted cleanly onto both flanks of the industrial robotic forearm so the
 * identity moves seamlessly with every joint articulation from any camera angle.
 */
export function RobotForearmDecals({
  halfWidth,
  offsetY,
}: RobotArmDecalPairProps) {
  return (
    <group name="RobotForearmBrandDecals">
      {/* Right (+X) side decal */}
      <PhysicalSignageText
        cacheKey="robot-arm-decal"
        width={0.092}
        height={0.115}
        resolution={[256, 320]}
        draw={drawRobotArmDecal}
        position={[halfWidth + 0.002, offsetY, 0]}
        rotation={[0, Math.PI / 2, 0]}
        roughness={0.44}
        metalness={0.1}
        transparent
        depthWrite={false}
        polygonOffset
      />
      {/* Left (-X) side decal (oriented right-side up when viewed from -X) */}
      <PhysicalSignageText
        cacheKey="robot-arm-decal"
        width={0.092}
        height={0.115}
        resolution={[256, 320]}
        draw={drawRobotArmDecal}
        position={[-(halfWidth + 0.002), offsetY, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        roughness={0.44}
        metalness={0.1}
        transparent
        depthWrite={false}
        polygonOffset
      />
    </group>
  );
}

export interface RobotTurretTagProps {
  radius: number;
  heightY: number;
}

/**
 * Compact industrial unit plate (`AN-08`) mounted flush & parallel to the
 * tapered robotic base turret collar facing forward (`+Z`).
 */
export function RobotTurretTag({ radius, heightY }: RobotTurretTagProps) {
  return (
    <PhysicalSignageText
      name="RobotTurretUnitTag"
      cacheKey="robot-unit-tag"
      width={0.11}
      height={0.052}
      resolution={[256, 128]}
      draw={drawRobotUnitTag}
      position={[0, heightY, radius + 0.008]}
      rotation={[-0.22, 0, 0]}
      roughness={0.48}
      metalness={0.22}
      polygonOffset
    />
  );
}
