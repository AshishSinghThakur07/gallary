import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';

export interface ExhibitionLightingProps {
  profile: ExhibitionQualityProfile;
}

/**
 * Calibrated soft architectural lighting setup inspired by the approved V3
 * preloader: balanced warm key, cool separation rim, restrained hemisphere/ambient,
 * procedural Lightformer softbox reflections, and tight plinth contact shadows.
 * Zero external HDRI downloads and minimal light count.
 */
export function ExhibitionLighting({ profile }: ExhibitionLightingProps) {
  const floorY =
    EXHIBITION_SCENE_CONFIG.platform.floorTopY -
    EXHIBITION_SCENE_CONFIG.platform.deckThickness -
    EXHIBITION_SCENE_CONFIG.platform.baseThickness;

  return (
    <group name="InteractiveExhibitionLighting">
      <ambientLight color="#D8E0EC" intensity={0.28} />
      <hemisphereLight args={['#EEF2F8', '#1B273A', 0.48]} />

      {/* Primary warm studio key light */}
      <directionalLight
        color={EXHIBITION_PALETTE.warmLight}
        intensity={1.92}
        position={[11.5, 16.0, 12.2]}
        castShadow={profile.enableShadows}
        shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
        shadow-camera-near={2}
        shadow-camera-far={44}
        shadow-camera-left={-11.5}
        shadow-camera-right={11.5}
        shadow-camera-top={11.5}
        shadow-camera-bottom={-11.5}
        shadow-bias={-0.00035}
        shadow-normalBias={0.028}
      />

      {/* Cool rear-left separation rim */}
      <directionalLight
        color={EXHIBITION_PALETTE.coolRim}
        intensity={0.94}
        position={[-11.0, 9.2, -10.5]}
      />

      {/* Restrained entrance gate accent & plaza warmth (HIGH / BALANCED only) */}
      {profile.enableLocalAccents && (
        <>
          <pointLight
            color={EXHIBITION_PALETTE.signatureOrange}
            intensity={0.95}
            distance={8.0}
            decay={2}
            position={[0, 2.5, 5.75]}
          />
          <pointLight
            color="#FFF0DA"
            intensity={0.75}
            distance={15.0}
            decay={2}
            position={[0, 4.2, -0.4]}
          />
        </>
      )}

      {/* Procedural softbox reflections (zero network requests) */}
      <Environment
        resolution={profile.envResolution}
        frames={1}
        environmentIntensity={profile.envIntensity}
      >
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#F7F5F0"
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[20, 14, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.45}
          color="#FFF0DA"
          position={[12, 6, 10]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[9, 4.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#C9DAF2"
          position={[-11, 6, -10]}
          rotation={[0, (Math.PI * 3) / 4, 0]}
          scale={[11, 4.6, 1]}
        />
      </Environment>

      {/* Plinth grounding contact shadows */}
      {profile.enableContactShadows && (
        <ContactShadows
          position={[0, floorY + 0.008, EXHIBITION_SCENE_CONFIG.platform.centerZ]}
          opacity={0.42}
          scale={24}
          blur={2.3}
          far={6}
          frames={1}
          resolution={profile.contactShadowRes}
          color="#070C17"
        />
      )}
    </group>
  );
}
