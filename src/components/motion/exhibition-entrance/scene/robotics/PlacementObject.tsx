import { forwardRef, useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ROBOT_PLACEMENT_CONFIG, ROBOTICS_QUALITY_DETAILS } from '../../config/roboticsConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface PlacementObjectProps {
  tier: RenderingQualityTier;
}

/**
 * Machined semiconductor processor package transferred by the robotic arm:
 * - Fiberglass substrate with gold contact bezel
 * - Chamfered brushed aluminum Integrated Heat Spreader (IHS)
 * - Clean Signature Orange pin-1 orientation corner mark
 */
export const PlacementObject = forwardRef<THREE.Group, PlacementObjectProps>(
  function PlacementObject({ tier }, ref) {
    const detail = ROBOTICS_QUALITY_DETAILS[tier];
    const [w, h, d] = ROBOT_PLACEMENT_CONFIG.objectDimensions;

    const ihsGeo = useMemo(
      () => new RoundedBoxGeometry(w * 0.86, h * 0.56, d * 0.86, 2, 0.008),
      [w, h, d],
    );

    useEffect(() => {
      return () => {
        ihsGeo.dispose();
      };
    }, [ihsGeo]);

    return (
      <group ref={ref} name="RoboticPlacementObject-CPU">
        {/* Lower fiberglass package substrate */}
        <mesh
          position={[0, -h * 0.26, 0]}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[w, h * 0.42, d]} />
          <meshStandardMaterial color="#1D3D35" roughness={0.5} metalness={0.14} />
        </mesh>

        {/* Gold-plated perimeter contact carrier ring */}
        <mesh position={[0, -h * 0.02, 0]}>
          <boxGeometry args={[w * 0.96, h * 0.1, d * 0.96]} />
          <meshStandardMaterial color="#C9A255" roughness={0.28} metalness={0.86} />
        </mesh>

        {/* Chamfered brushed nickel/aluminum Integrated Heat Spreader (IHS) */}
        <mesh
          geometry={ihsGeo}
          position={[0, h * 0.22, 0]}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <meshStandardMaterial color="#B9C1CB" roughness={0.22} metalness={0.9} />
        </mesh>

        {/* Subtle recessed machined top datum recess */}
        <mesh position={[0, h * 0.51, 0]}>
          <boxGeometry args={[w * 0.48, 0.004, d * 0.16]} />
          <meshStandardMaterial color="#243354" roughness={0.45} metalness={0.4} />
        </mesh>

        {/* Restrained Signature Orange pin-1 corner mark */}
        <mesh position={[-w * 0.3, h * 0.515, d * 0.3]}>
          <boxGeometry args={[w * 0.12, 0.006, d * 0.12]} />
          <meshStandardMaterial color="#FF8500" roughness={0.38} metalness={0.12} />
        </mesh>
      </group>
    );
  },
);
