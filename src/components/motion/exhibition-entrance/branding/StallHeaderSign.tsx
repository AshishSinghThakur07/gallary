import { useMemo } from 'react';
import type { BoothConfig } from '../types/scene.types';
import type { RenderingQualityTier } from '../types/entrance.types';
import { exhibitionBranding } from './ExhibitionBranding';
import { PhysicalSignageText } from './PhysicalSignageText';
import { drawStallHeaderTexture } from './signageTextures';

export interface StallHeaderSignProps {
  boothId: BoothConfig['id'];
  row: BoothConfig['row'];
  spanX: number;
  frameY: number;
  frontZ: number;
  rearZ: number;
  tier: RenderingQualityTier;
}

/**
 * Physical framed exhibition stall header mounted atop each booth's overhead
 * structural beam.
 *
 * Front-row booths (D, E, F) face inward (`rotationY = Math.PI`), so they also
 * mount a matched outward-facing twin on the rear beam so the establishing wide
 * shot reads every booth department cleanly right-side up.
 */
export function StallHeaderSign({
  boothId,
  row,
  spanX,
  frameY,
  frontZ,
  rearZ,
  tier,
}: StallHeaderSignProps) {
  const spec = exhibitionBranding.stalls[boothId];
  const isFrontRow = row === 'front';
  const signW = spanX * (isFrontRow ? 0.84 : 0.88);
  const signH = isFrontRow ? 0.28 : 0.34;
  const signD = 0.044;
  const centerY = frameY + signH / 2 + 0.025;
  const castShadows = tier !== 'LOW';

  const draw = useMemo(() => drawStallHeaderTexture(spec), [spec]);

  return (
    <group name={`StallHeaderAssembly-${spec.code}`}>
      {/* Primary aisle-facing stall header */}
      <group position={[0, centerY, frontZ + 0.008]}>
        <mesh castShadow={castShadows} receiveShadow>
          <boxGeometry args={[signW + 0.036, signH + 0.032, signD]} />
          <meshStandardMaterial
            color={exhibitionBranding.palette.navy}
            roughness={0.58}
            metalness={0.28}
          />
        </mesh>
        {/* Dual vertical mounting cleats anchoring the header onto the beam */}
        {[-signW * 0.34, signW * 0.34].map((bx, idx) => (
          <mesh key={idx} position={[bx, -signH / 2 - 0.025, 0]}>
            <boxGeometry args={[0.04, 0.045, 0.036]} />
            <meshStandardMaterial
              color={exhibitionBranding.palette.charcoal}
              roughness={0.48}
              metalness={0.5}
            />
          </mesh>
        ))}
        <PhysicalSignageText
          name={`StallHeaderFront-${spec.code}`}
          cacheKey={`stall-header-${boothId}`}
          width={signW}
          height={signH}
          resolution={[1280, 192]}
          draw={draw}
          position={[0, 0, signD / 2 + 0.002]}
          roughness={0.7}
          metalness={0.04}
          polygonOffset
        />
      </group>

      {/* Outward-facing twin on front-row booths so establishing shot reads cleanly */}
      {isFrontRow && (
        <group
          position={[0, centerY, rearZ - 0.008]}
          rotation={[0, Math.PI, 0]}
        >
          <mesh castShadow={castShadows} receiveShadow>
            <boxGeometry args={[signW + 0.036, signH + 0.032, signD]} />
            <meshStandardMaterial
              color={exhibitionBranding.palette.navy}
              roughness={0.58}
              metalness={0.28}
            />
          </mesh>
          {[-signW * 0.34, signW * 0.34].map((bx, idx) => (
            <mesh key={`rear-cleat-${idx}`} position={[bx, -signH / 2 - 0.025, 0]}>
              <boxGeometry args={[0.04, 0.045, 0.036]} />
              <meshStandardMaterial
                color={exhibitionBranding.palette.charcoal}
                roughness={0.48}
                metalness={0.5}
              />
            </mesh>
          ))}
          <PhysicalSignageText
            name={`StallHeaderOutward-${spec.code}`}
            cacheKey={`stall-header-${boothId}`}
            width={signW}
            height={signH}
            resolution={[1280, 192]}
            draw={draw}
            position={[0, 0, signD / 2 + 0.002]}
            roughness={0.7}
            metalness={0.04}
            polygonOffset
          />
        </group>
      )}
    </group>
  );
}
