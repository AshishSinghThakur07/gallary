import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface StudioReflectionsProps {
  tier: RenderingQualityTier;
}

/**
 * Refined procedural studio softbox reflections & grounded plinth contact shadows.
 * Zero external HDRI downloads — calibrated so matte ivory retains detail while
 * anodized metal & clearcoat orange catch crisp architectural bevel highlights.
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
        environmentIntensity={isHigh ? 0.56 : 0.44}
      >
        {/* Broad overhead softbox diffuser */}
        <Lightformer
          form="rect"
          intensity={1.75}
          color="#F7F5F0"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 12, 1]}
        />
        {/* Warm side key strip shaping brushed aluminum & beveled ivory */}
        <Lightformer
          form="rect"
          intensity={1.45}
          color="#FFF0DA"
          position={[11, 6, 9]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[8, 4, 1]}
        />
        {/* Cool architectural rim strip separating dark navy structures from slate backdrop */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#C9DAF2"
          position={[-10, 5.5, -9]}
          rotation={[0, (Math.PI * 3) / 4, 0]}
          scale={[11, 4.5, 1]}
        />
      </Environment>

      {/* Soft grounded ambient contact shadow anchored tightly under plinth & workstation */}
      <ContactShadows
        position={[0, 0.008, 0]}
        opacity={isHigh ? 0.48 : 0.34}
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