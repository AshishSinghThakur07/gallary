import { useMemo } from 'react';
import type { BoothConfig } from '../types/scene.types';
import { exhibitionBranding } from './ExhibitionBranding';
import { PhysicalSignageText } from './PhysicalSignageText';
import { drawStallBackwallTexture } from './signageTextures';

export interface StallBackwallGraphicsProps {
  boothId: BoothConfig['id'];
  row: BoothConfig['row'];
  spanX: number;
  wallHeight: number;
  rearWallFrontZ: number;
}

/**
 * Printed matte-navy architectural exhibition vinyl panel mounted flush inside
 * each stall's Warm Ivory rear wall, carrying the booth code, RRGI identifier,
 * category headline, short manifesto, and category-specific technical schematic.
 */
export function StallBackwallGraphics({
  boothId,
  row,
  spanX,
  wallHeight,
  rearWallFrontZ,
}: StallBackwallGraphicsProps) {
  const spec = exhibitionBranding.stalls[boothId];
  const isRear = row === 'rear';
  const width = spanX * (isRear ? 0.88 : 0.84);
  const height = wallHeight * (isRear ? 0.72 : 0.74);
  const centerY = isRear ? wallHeight * 0.56 : wallHeight * 0.52;

  const draw = useMemo(() => drawStallBackwallTexture(spec), [spec]);

  return (
    <group
      name={`StallBackwallGraphic-${spec.code}`}
      position={[0, centerY, rearWallFrontZ + 0.012]}
    >
      {/* Thin framed architectural vinyl backing board */}
      <mesh receiveShadow>
        <boxGeometry args={[width + 0.032, height + 0.032, 0.018]} />
        <meshStandardMaterial
          color={exhibitionBranding.palette.charcoal}
          roughness={0.62}
          metalness={0.22}
        />
      </mesh>
      <PhysicalSignageText
        cacheKey={`stall-backwall-${boothId}`}
        width={width}
        height={height}
        resolution={isRear ? [1024, 608] : [1280, 352]}
        draw={draw}
        position={[0, 0, 0.011]}
        roughness={0.82}
        metalness={0.04}
        polygonOffset
      />
    </group>
  );
}
