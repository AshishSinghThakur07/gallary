import { forwardRef } from 'react';
import type * as THREE from 'three';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface CentralWalkwayProps {
  tier: RenderingQualityTier;
}

/**
 * Layer 04a — Physical central circulation aisle aligned exactly with AN-04.
 * Uses a calm Warm Ivory Subtle surface with thin recessed side reveal strips
 * so the walkway guides the eye without introducing a loud neon/orange carpet.
 */
export const CentralWalkway = forwardRef<THREE.Group, CentralWalkwayProps>(
  function CentralWalkway({ tier }, ref) {
    const detail = PLATFORM_QUALITY_DETAILS[tier];
    const { floorTop, walkwayThickness } = PLATFORM_CONFIG.elevations;
    const width = SCENE_DIMENSIONS.platformWidth - 0.18;
    const depth = SCENE_DIMENSIONS.mainAisleWidth - 0.08;
    const yCenter = floorTop + walkwayThickness / 2;

    return (
      <group ref={ref} name="PlatformCentralWalkway">
        <mesh
          name="WalkwaySurface"
          position={[0, yCenter, 0]}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[width, walkwayThickness, depth]} />
          <meshStandardMaterial
            color={ENTRANCE_COLOR_TOKENS.exhibitPedestal}
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>

        {/* Minimal thin hairline guide strips flanking the central aisle */}
        <mesh
          name="WalkwayRailNorth"
          position={[0, yCenter + walkwayThickness * 0.6, -depth / 2 + 0.04]}
        >
          <boxGeometry args={[width - 0.3, 0.004, 0.035]} />
          <meshStandardMaterial
            color={ENTRANCE_COLOR_TOKENS.ruleTone}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
        <mesh
          name="WalkwayRailSouth"
          position={[0, yCenter + walkwayThickness * 0.6, depth / 2 - 0.04]}
        >
          <boxGeometry args={[width - 0.3, 0.004, 0.035]} />
          <meshStandardMaterial
            color={ENTRANCE_COLOR_TOKENS.ruleTone}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      </group>
    );
  },
);
