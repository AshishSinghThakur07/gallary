import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface StudioReflectionsProps {
  tier: RenderingQualityTier;
}

/**
 * Procedural studio softbox reflections & grounded plinth contact shadows.
 * Zero external HDRI downloads — baked once on GPU (`frames={1}`) for crisp
 * machined metal, brushed aluminum, and satin-orange clearcoat highlights.
 */
export function StudioReflections({ tier }: StudioReflectionsProps) {
  if (tier === 'LOW' || tier === 'SVG' || tier === 'STATIC') {
    return null;
  }

  const isHigh = tier === 'HIGH';

  return (
    <group name="StudioReflectionsGroup">
      <Environment
        resolution={isHigh ? 256 : 128}
        frames={1}
        environmentIntensity={isHigh ? 0.78 : 0.62}
      >
        {/* Overhead architectural softbox */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFF9F0"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 12, 1]}
        />
        {/* Warm key strip for crisp aluminum bevels */}
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#FFF2DF"
          position={[11, 6, 9]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[8, 4, 1]}
        />
        {/* Cool architectural rim strip separating robot & booths from Deep Navy */}
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#CFE0FA"
          position={[-10, 5, -9]}
          rotation={[0, (Math.PI * 3) / 4, 0]}
          scale={[10, 4, 1]}
        />
        {/* Subtle warm-orange floor accent bounce */}
        <Lightformer
          form="ring"
          intensity={0.55}
          color="#FF8500"
          position={[0, 2, 7]}
          rotation={[0, 0, 0]}
          scale={5}
        />
      </Environment>

      {/* Soft grounded ambient contact shadow under plinth & workstation */}
      <ContactShadows
        position={[0, 0.008, 0]}
        opacity={isHigh ? 0.44 : 0.32}
        scale={22}
        blur={2.2}
        far={6}
        frames={1}
        resolution={isHigh ? 512 : 256}
        color="#091022"
      />
    </group>
  );
}
