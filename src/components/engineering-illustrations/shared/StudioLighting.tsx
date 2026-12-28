import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { IllustrationQualityProfile } from '../config/qualityConfig';

export interface StudioLightingProps {
  profile: IllustrationQualityProfile;
  floorY?: number;
}

/**
 * Calibrated product-photography studio lighting:
 * - Soft upper-left warm key light revealing bevels & brushed metal
 * - Controlled cool fill light preserving dark graphite readability
 * - Subtle rear separation rim tracing aluminum edges & neural depth
 * - Procedural Lightformer softbox reflections (zero external HDRI fetches)
 */
export function StudioLighting({
  profile,
  floorY = -0.105,
}: StudioLightingProps) {
  return (
    <group name="IllustrationStudioLighting">
      <ambientLight color="#D4E1F4" intensity={0.38} />
      <hemisphereLight args={['#F5ECD9', '#1A2840', 0.78]} />

      {/* Soft upper-left golden key light (IA-15 warm-vs-cool cinema contrast) */}
      <directionalLight
        color="#FFE9C8"
        intensity={2.6}
        position={[-4.8, 7.8, 5.2]}
        castShadow={profile.enableShadows}
        shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
        shadow-camera-near={1.5}
        shadow-camera-far={20}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-4.2}
        shadow-bias={-0.0003}
        shadow-normalBias={0.018}
      />

      {/* Cool navy environmental fill recovering dark graphite/metal detail */}
      <directionalLight color="#BBD2F0" intensity={1.12} position={[5.6, 3.8, 3.4]} />

      {/* Crisp rear-right rim carving architectural silhouettes */}
      <directionalLight color="#DCE8FA" intensity={1.52} position={[3.2, 4.4, -5.8]} />

      {/* Procedural softbox reflections */}
      <Environment
        resolution={profile.envResolution}
        frames={1}
        environmentIntensity={profile.envIntensity}
      >
        <Lightformer
          form="rect"
          intensity={2.45}
          color="#FAF6EF"
          position={[-5, 8, 4]}
          rotation={[Math.PI / 3, -Math.PI / 6, 0]}
          scale={[10, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#DCE8F8"
          position={[6, 4, -5]}
          rotation={[0, (Math.PI * 3) / 4, 0]}
          scale={[10, 4.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#E5ECF5"
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.78}
          color="#F5C879"
          position={[-6, 2.2, -1.5]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 1.8, 1]}
        />
      </Environment>

      {/* Soft grounding contact shadows beneath the PCB footprint */}
      {profile.enableContactShadows && (
        <ContactShadows
          position={[0, floorY + 0.004, 0]}
          opacity={0.48}
          scale={8.2}
          blur={2.1}
          far={2.6}
          frames={1}
          resolution={profile.contactShadowRes}
          color="#060A13"
        />
      )}
    </group>
  );
}
