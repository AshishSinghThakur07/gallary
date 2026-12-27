import { useEffect, useMemo } from 'react';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type { ExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';
import type { ExhibitionTheme } from '../types/exhibition.types';
import {
  createCanvasTexture,
  drawCounterPlate,
  drawFloorZoneCode,
  drawStallBackwall,
  drawStallFascia,
} from './signageCanvas';

export interface StallSignageProps {
  theme: ExhibitionTheme;
  profile: ExhibitionQualityProfile;
  materials: ExhibitionMaterialLibrary;
  isActive: boolean;
}

/**
 * Physical world-space signage suite attached directly to each ExhibitionStall:
 *   - Branded overhead header fascia (`ZONE XX` + exact discipline name)
 *   - Rear wall architectural panel graphic
 *   - Display counter front plate
 *   - Flush floor zone marker outside the counter edge
 */
export function StallSignage({
  theme,
  profile,
  materials,
  isActive,
}: StallSignageProps) {
  const { width, depth, height, counterWidth, counterHeight, counterDepth } =
    theme.dimensions;
  const hd = depth / 2;
  const fasciaHeight = theme.signage.fasciaLines.length > 1 ? 0.42 : 0.34;
  const fasciaWidth = width - 0.14;

  const textures = useMemo(() => {
    const aniso = profile.anisotropy;
    return {
      fascia: createCanvasTexture(
        1536,
        theme.signage.fasciaLines.length > 1 ? 256 : 192,
        (ctx, w, h) => drawStallFascia(ctx, w, h, theme.signage, theme.accentColor),
        aniso,
      ),
      backwall: createCanvasTexture(
        1024,
        640,
        (ctx, w, h) => drawStallBackwall(ctx, w, h, theme.signage, theme.accentColor),
        Math.min(8, aniso),
      ),
      counter: createCanvasTexture(
        768,
        192,
        (ctx, w, h) =>
          drawCounterPlate(ctx, w, h, theme.signage.counterLabel, theme.accentColor),
        Math.min(8, aniso),
      ),
      floor: createCanvasTexture(
        256,
        256,
        (ctx, w, h) => drawFloorZoneCode(ctx, w, h, theme.code, theme.accentColor),
        4,
      ),
    };
  }, [theme.signage, theme.accentColor, theme.code, profile.anisotropy]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  return (
    <group name={`StallSignage-${theme.code}`}>
      {/* Overhead physical fascia sign */}
      <group position={[0, height + fasciaHeight / 2 + 0.04, hd - 0.04]}>
        <mesh
          material={materials.navyFrame}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[fasciaWidth, fasciaHeight, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.043]}>
          <planeGeometry args={[fasciaWidth - 0.04, fasciaHeight - 0.04]} />
          <meshStandardMaterial
            map={textures.fascia}
            roughness={0.6}
            metalness={0.08}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
        {/* Subtle top active edge strip (clean industrial indicator, never neon bloom) */}
        <mesh position={[0, fasciaHeight / 2 + 0.012, 0.008]}>
          <boxGeometry args={[isActive ? fasciaWidth * 0.92 : fasciaWidth * 0.28, 0.022, 0.036]} />
          <meshStandardMaterial
            color={isActive ? '#FF8500' : theme.accentColor}
            roughness={0.36}
            metalness={0.14}
          />
        </mesh>
      </group>

      {/* Rear wall technical architectural panel */}
      <mesh position={[0, height * 0.56 + 0.08, -hd + 0.11]}>
        <planeGeometry args={[width * 0.86, height * 0.72]} />
        <meshStandardMaterial
          map={textures.backwall}
          roughness={0.82}
          metalness={0.02}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Branded front counter identification plate */}
      <mesh position={[0, counterHeight * 0.54 + 0.08, 0.08 + counterDepth / 2 + 0.006]}>
        <planeGeometry args={[counterWidth * 0.86, counterHeight * 0.42]} />
        <meshStandardMaterial
          map={textures.counter}
          roughness={0.64}
          metalness={0.08}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Non-overlapping floor zone marker on the apron directly in front of the stall */}
      <mesh
        position={[0, 0.018, hd + 0.46]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[0.56, 0.56]} />
        <meshStandardMaterial
          map={textures.floor}
          transparent
          opacity={isActive ? 0.96 : 0.72}
          roughness={0.85}
          metalness={0.04}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
    </group>
  );
}
