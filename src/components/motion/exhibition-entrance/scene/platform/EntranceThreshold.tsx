import { forwardRef } from 'react';
import type * as THREE from 'three';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface EntranceThresholdProps {
  tier: RenderingQualityTier;
}

/**
 * Layer 04c — Low-profile main entrance landing extending cleanly forward (+Z)
 * from the front edge of the exhibition deck along the central walkway centerline.
 */
export const EntranceThreshold = forwardRef<THREE.Group, EntranceThresholdProps>(
  function EntranceThreshold({ tier }, ref) {
    const detail = PLATFORM_QUALITY_DETAILS[tier];
    const { width, depth, height, orangeStripDepth } = PLATFORM_CONFIG.threshold;
    const hd = SCENE_DIMENSIONS.platformDepth / 2;
    const darkMat = ENTRANCE_MATERIAL_TOKENS.darkIndustrial;
    const ivoryMat = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
    const orangeMat = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;

    return (
      <group ref={ref} name="PlatformEntranceThreshold">
        {/* Main dark industrial landing plinth */}
        <mesh
          name="EntranceLandingBase"
          position={[0, height / 2, hd + depth / 2]}
          castShadow={detail.castFoundationShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial
            color={darkMat.color}
            roughness={darkMat.roughness}
            metalness={darkMat.metalness}
          />
        </mesh>

        {/* Warm Ivory top tread plate */}
        <mesh
          name="EntranceLandingTread"
          position={[0, height + 0.025, hd + depth / 2]}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[width - 0.14, 0.05, depth - 0.08]} />
          <meshStandardMaterial
            color={ivoryMat.color}
            roughness={ivoryMat.roughness}
            metalness={ivoryMat.metalness}
          />
        </mesh>

        {/* Restrained Signature Orange threshold accent bar */}
        <mesh
          name="EntranceOrangeReveal"
          position={[0, height + 0.052, hd + depth - 0.14]}
        >
          <boxGeometry args={[width * 0.56, 0.012, orangeStripDepth]} />
          <meshStandardMaterial
            color={orangeMat.color}
            roughness={orangeMat.roughness}
            metalness={orangeMat.metalness}
            emissive={orangeMat.emissive}
            emissiveIntensity={orangeMat.emissiveIntensity}
          />
        </mesh>
      </group>
    );
  },
);
