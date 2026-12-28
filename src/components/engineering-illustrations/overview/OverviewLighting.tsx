import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { IllustrationQualityProfile } from '../config/qualityConfig';

export interface OverviewLightingProps {
  profile: IllustrationQualityProfile;
  shadowFloorY?: number;
}

/**
 * IA-15 Cinematic Studio Lighting for the Floating Engineering Island:
 * - Soft golden upper-left key light (max 1 shadow-casting light, 0 on LOW)
 * - Cool navy environmental fill recovering graphite/cutaway detail
 * - Subtle rear separation rim carving silhouettes from #0D1422 studio
 * - Warm #F5C879 accent reflection baked once into lightweight env map
 */
export function OverviewLighting({
  profile,
  shadowFloorY = -0.44,
}: OverviewLightingProps) {
  return (
    <group name="OverviewStudioLighting">
      <ambientLight color="#D4E1F4" intensity={0.4} />
      <hemisphereLight args={['#F5ECD9', '#1A2840', 0.8]} />

      {/* Primary golden upper-left key light */}
      <directionalLight
        color="#FFE9C8"
        intensity={2.55}
        position={[-4.8, 8.2, 5.4]}
        castShadow={profile.enableShadows}
        shadow-mapSize={[
          Math.min(profile.shadowMapSize, 1024),
          Math.min(profile.shadowMapSize, 1024),
        ]}
        shadow-camera-near={2.0}
        shadow-camera-far={22}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={3.8}
        shadow-camera-bottom={-3.8}
        shadow-bias={-0.00035}
        shadow-normalBias={0.02}
      />

      {/* Cool navy environmental fill */}
      <directionalLight color="#BBD2F0" intensity={1.12} position={[5.8, 4.2, 3.6]} />

      {/* Subtle rear separation rim */}
      <directionalLight color="#DCE8FA" intensity={1.32} position={[2.2, 4.8, -6.2]} />

      {/* Baked-once studio reflections (skipped on LOW tier) */}
      {profile.tier !== 'LOW' && (
        <Environment
          resolution={Math.min(profile.envResolution, 128) as 64 | 128}
          frames={1}
          environmentIntensity={profile.envIntensity * 0.94}
        >
          <Lightformer
            form="rect"
            intensity={2.45}
            color="#FAF0DC"
            position={[-5, 8, 4]}
            rotation={[Math.PI / 3, -Math.PI / 6, 0]}
            scale={[10, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.85}
            color="#CFE0F7"
            position={[6, 4, -5]}
            rotation={[0, (Math.PI * 3) / 4, 0]}
            scale={[10, 4.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.82}
            color="#F5C879"
            position={[-6.2, 2.0, -1.6]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5.5, 1.8, 1]}
          />
        </Environment>
      )}

      {/* Soft grounded shadow beneath the floating architectural island */}
      {profile.enableContactShadows && (
        <ContactShadows
          position={[0, shadowFloorY + 0.005, 0]}
          opacity={0.46}
          scale={10.8}
          blur={2.4}
          far={3.0}
          frames={1}
          resolution={256}
          color="#05080F"
        />
      )}
    </group>
  );
}
