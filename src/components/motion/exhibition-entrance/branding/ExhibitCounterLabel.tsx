import { useMemo } from 'react';
import { exhibitionBranding } from './ExhibitionBranding';
import { PhysicalSignageText } from './PhysicalSignageText';
import { drawExhibitPlateTexture } from './signageTextures';

export interface ExhibitCounterLabelProps {
  /** Cache-safe unique key. */
  cacheKey: string;
  stallId: string;
  title: string;
  width: number;
  height?: number;
  position: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  compact?: boolean;
  name?: string;
}

/**
 * Mounted brushed-navy exhibition identification plate affixed flush to the
 * front face of pedestals, display counters, and the robotic pickup station.
 */
export function ExhibitCounterLabel({
  cacheKey,
  stallId,
  title,
  width,
  height = 0.14,
  position,
  rotation = [0, 0, 0],
  compact = false,
  name,
}: ExhibitCounterLabelProps) {
  const draw = useMemo(
    () => drawExhibitPlateTexture(stallId, title, compact),
    [stallId, title, compact],
  );

  return (
    <group
      name={name ?? `ExhibitCounterLabel-${stallId}`}
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      <mesh receiveShadow>
        <boxGeometry args={[width + 0.016, height + 0.016, 0.014]} />
        <meshStandardMaterial
          color={exhibitionBranding.palette.charcoal}
          roughness={0.48}
          metalness={0.42}
        />
      </mesh>
      <PhysicalSignageText
        cacheKey={cacheKey}
        width={width}
        height={height}
        resolution={[768, 192]}
        draw={draw}
        position={[0, 0, 0.009]}
        roughness={0.62}
        metalness={0.08}
        polygonOffset
      />
    </group>
  );
}
