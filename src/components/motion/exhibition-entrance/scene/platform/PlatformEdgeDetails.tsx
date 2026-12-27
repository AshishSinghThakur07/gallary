import { forwardRef } from 'react';
import type * as THREE from 'three';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface PlatformEdgeDetailsProps {
  tier: RenderingQualityTier;
}

/**
 * Layer 05 — Restrained Signature Orange architectural fascia inlays mounted
 * flush against selected front/right deck reveals (never full neon outlines).
 */
export const PlatformEdgeDetails = forwardRef<THREE.Group, PlatformEdgeDetailsProps>(
  function PlatformEdgeDetails({ tier }, ref) {
    const detail = PLATFORM_QUALITY_DETAILS[tier];
    if (!detail.showEdgeInlays) {
      return <group ref={ref} name="PlatformEdgeDetails" />;
    }

    const { deckBottom, deckHeight } = PLATFORM_CONFIG.elevations;
    const { inlayHeight, inlayDepth } = PLATFORM_CONFIG;
    const hw = SCENE_DIMENSIONS.platformWidth / 2;
    const hd = SCENE_DIMENSIONS.platformDepth / 2;
    const y = deckBottom + deckHeight * 0.36;
    const orangeMat = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;
    const sideSpan = SCENE_DIMENSIONS.platformWidth * 0.24;

    return (
      <group ref={ref} name="PlatformEdgeDetails">
        {/* Front left & right recessed accent strips flanking the entrance opening */}
        <mesh
          name="EdgeInlayFrontLeft"
          position={[-hw + sideSpan / 2 + 0.65, y, hd + inlayDepth / 2]}
        >
          <boxGeometry args={[sideSpan, inlayHeight, inlayDepth]} />
          <meshStandardMaterial
            color={orangeMat.color}
            roughness={orangeMat.roughness}
            metalness={orangeMat.metalness}
            emissive={orangeMat.emissive}
            emissiveIntensity={orangeMat.emissiveIntensity}
          />
        </mesh>

        <mesh
          name="EdgeInlayFrontRight"
          position={[hw - sideSpan / 2 - 0.65, y, hd + inlayDepth / 2]}
        >
          <boxGeometry args={[sideSpan, inlayHeight, inlayDepth]} />
          <meshStandardMaterial
            color={orangeMat.color}
            roughness={orangeMat.roughness}
            metalness={orangeMat.metalness}
            emissive={orangeMat.emissive}
            emissiveIntensity={orangeMat.emissiveIntensity}
          />
        </mesh>

        {/* Right (+X) isometric hero fascia accent bar */}
        <mesh
          name="EdgeInlayRight"
          position={[hw + inlayDepth / 2, y, 0]}
        >
          <boxGeometry args={[inlayDepth, inlayHeight, SCENE_DIMENSIONS.platformDepth * 0.28]} />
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
