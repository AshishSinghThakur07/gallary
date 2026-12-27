import { forwardRef } from 'react';
import type * as THREE from 'three';
import { ENTRANCE_COLOR_TOKENS, ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface FoundationBaseProps {
  tier: RenderingQualityTier;
}

/**
 * Layer 01 — Lower structural foundation plinth (dark industrial matte).
 * Recessed slightly beneath the architectural deck to form a crisp reveal shadow.
 */
export const FoundationBase = forwardRef<THREE.Group, FoundationBaseProps>(
  function FoundationBase({ tier }, ref) {
    const detail = PLATFORM_QUALITY_DETAILS[tier];
    const inset = PLATFORM_CONFIG.foundationInset;
    const width = SCENE_DIMENSIONS.platformWidth - inset * 2;
    const depth = SCENE_DIMENSIONS.platformDepth - inset * 2;
    const { foundationBottom, foundationHeight, shadowGap } = PLATFORM_CONFIG.elevations;
    const darkMat = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;

    return (
      <group ref={ref} name="PlatformFoundationBase">
        <mesh
          name="StructuralFoundationSlab"
          position={[0, foundationBottom + foundationHeight / 2, 0]}
          castShadow={detail.castFoundationShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[width, foundationHeight, depth]} />
          <meshStandardMaterial
            color={darkMat.color}
            roughness={darkMat.roughness}
            metalness={darkMat.metalness}
          />
        </mesh>

        {/* Crisp dark shadow-gap collar supporting the upper Warm Ivory deck */}
        {detail.showShadowSeam && (
          <mesh
            name="FoundationShadowSeam"
            position={[0, foundationBottom + foundationHeight + shadowGap / 2, 0]}
          >
            <boxGeometry args={[width - 0.16, shadowGap, depth - 0.16]} />
            <meshStandardMaterial
              color={ENTRANCE_COLOR_TOKENS.sceneBackground}
              roughness={0.95}
              metalness={0.02}
            />
          </mesh>
        )}
      </group>
    );
  },
);
