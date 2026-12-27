import { forwardRef } from 'react';
import type * as THREE from 'three';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { ROBOT_PLACEMENT_CONFIG, ROBOTICS_QUALITY_DETAILS } from '../../config/roboticsConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface PlacementObjectProps {
  tier: RenderingQualityTier;
}

/**
 * The semiconductor processor package transferred by the AN-08 robotic arm
 * from PickupStation directly into Booth D's central PCB socket.
 */
export const PlacementObject = forwardRef<THREE.Group, PlacementObjectProps>(
  function PlacementObject({ tier }, ref) {
    const detail = ROBOTICS_QUALITY_DETAILS[tier];
    const [w, h, d] = ROBOT_PLACEMENT_CONFIG.objectDimensions;
    const dark = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;
    const metal = ENTRANCE_MATERIAL_TOKENS.brushedMetal;
    const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;

    return (
      <group ref={ref} name="RoboticPlacementObject-CPU">
        {/* Metallic contact carrier frame */}
        <mesh
          position={[0, -h * 0.22, 0]}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[w, h * 0.45, d]} />
          <meshStandardMaterial
            color={metal.color}
            roughness={metal.roughness}
            metalness={metal.metalness}
          />
        </mesh>

        {/* Dark semiconductor die package */}
        <mesh
          position={[0, h * 0.14, 0]}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[w * 0.84, h * 0.62, d * 0.84]} />
          <meshStandardMaterial
            color={dark.color}
            roughness={dark.roughness}
            metalness={dark.metalness}
          />
        </mesh>

        {/* Crisp Signature Orange center index cap */}
        <mesh position={[0, h * 0.48, 0]}>
          <boxGeometry args={[w * 0.34, h * 0.14, d * 0.34]} />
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
  },
);
