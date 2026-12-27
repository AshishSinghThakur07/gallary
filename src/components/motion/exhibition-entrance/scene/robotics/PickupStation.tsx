import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { ROBOT_PLACEMENT_CONFIG, ROBOTICS_QUALITY_DETAILS } from '../../config/roboticsConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface PickupStationProps {
  tier: RenderingQualityTier;
}

/**
 * Compact architectural component preparation tray where the semiconductor
 * processor package awaits pickup by the AN-08 robotic arm.
 */
export function PickupStation({ tier }: PickupStationProps) {
  const detail = ROBOTICS_QUALITY_DETAILS[tier];
  const [px, py, pz] = ROBOT_PLACEMENT_CONFIG.pickupStationWorldPos;
  const h = ROBOT_PLACEMENT_CONFIG.pickupTrayHeight;
  const dark = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;
  const ivory = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
  const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;

  return (
    <group name="RoboticPickupStation" position={[px, py, pz]}>
      {/* Grounded dark industrial pedestal */}
      <mesh
        position={[0, h / 2 - 0.025, 0]}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <boxGeometry args={[0.38, h - 0.05, 0.38]} />
        <meshStandardMaterial
          color={dark.color}
          roughness={dark.roughness}
          metalness={dark.metalness}
        />
      </mesh>

      {/* Warm Ivory component tray top */}
      <mesh
        position={[0, h - 0.025, 0]}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <boxGeometry args={[0.46, 0.05, 0.46]} />
        <meshStandardMaterial
          color={ivory.color}
          roughness={ivory.roughness}
          metalness={ivory.metalness}
        />
      </mesh>

      {/* Subtle Signature Orange locating strip */}
      <mesh position={[0, h + 0.002, 0.19]}>
        <boxGeometry args={[0.26, 0.008, 0.024]} />
        <meshStandardMaterial
          color={orange.color}
          roughness={orange.roughness}
          metalness={orange.metalness}
          emissive={orange.emissive}
          emissiveIntensity={orange.emissiveIntensity}
        />
      </mesh>
    </group>
  );
}
