import { forwardRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface ArchitecturalDeckProps {
  tier: RenderingQualityTier;
}

/**
 * Layer 02 — Upper Warm Ivory architectural deck overhanging the dark foundation.
 * Uses restrained beveled ExtrudeGeometry on HIGH quality and BoxGeometry otherwise.
 */
export const ArchitecturalDeck = forwardRef<THREE.Group, ArchitecturalDeckProps>(
  function ArchitecturalDeck({ tier }, ref) {
    const detail = PLATFORM_QUALITY_DETAILS[tier];
    const { deckBottom, deckHeight } = PLATFORM_CONFIG.elevations;
    const width = SCENE_DIMENSIONS.platformWidth;
    const depth = SCENE_DIMENSIONS.platformDepth;
    const ivoryMat = ENTRANCE_MATERIAL_TOKENS.premiumIvory;

    const deckGeo = useMemo(() => {
      if (!detail.useBevel) {
        return new THREE.BoxGeometry(width, deckHeight, depth);
      }

      const hw = width / 2;
      const hd = depth / 2;
      const bevel = PLATFORM_CONFIG.bevelSize;
      const shape = new THREE.Shape();
      shape.moveTo(-hw + bevel, -hd + bevel);
      shape.lineTo(hw - bevel, -hd + bevel);
      shape.lineTo(hw - bevel, hd - bevel);
      shape.lineTo(-hw + bevel, hd - bevel);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: Math.max(0.05, deckHeight - bevel * 2),
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
      });
      // Rotate into XZ horizontal plane and center vertically inside deck band
      geo.rotateX(-Math.PI / 2);
      geo.computeBoundingBox();
      if (geo.boundingBox) {
        const midY = (geo.boundingBox.min.y + geo.boundingBox.max.y) / 2;
        geo.translate(0, -midY, 0);
      }
      return geo;
    }, [detail.useBevel, width, depth, deckHeight]);

    useEffect(() => {
      return () => {
        deckGeo.dispose();
      };
    }, [deckGeo]);

    return (
      <group ref={ref} name="PlatformArchitecturalDeck">
        <mesh
          name="ArchitecturalDeckSlab"
          geometry={deckGeo}
          position={[0, deckBottom + deckHeight / 2, 0]}
          castShadow={detail.castFoundationShadows}
          receiveShadow={detail.receiveShadows}
        >
          <meshStandardMaterial
            color={ivoryMat.color}
            roughness={ivoryMat.roughness}
            metalness={ivoryMat.metalness}
          />
        </mesh>
      </group>
    );
  },
);
