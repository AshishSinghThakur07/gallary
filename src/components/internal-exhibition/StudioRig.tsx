import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { INTERNAL_SCENE_TOKENS } from './exhibitionVisualTokens';

export interface StudioRigProps {
  background?: string;
  contactShadowScale?: number;
  showContactShadows?: boolean;
}

/**
 * Shared procedural studio lighting rig matching the finalized preloader's
 * ACES Filmic exposure, softbox reflections, warm key, and cool rim lighting.
 * Zero external HDRI downloads.
 */
export function StudioRig({
  background = INTERNAL_SCENE_TOKENS.palette.deepNavy,
  contactShadowScale = 18,
  showContactShadows = true,
}: StudioRigProps) {
  const { lighting, palette } = INTERNAL_SCENE_TOKENS;
  return (
    <group name="InternalStudioRig">
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, 28, 62]} />

      <ambientLight color={palette.warmLight} intensity={lighting.ambientIntensity} />
      <hemisphereLight
        args={[palette.warmLight, palette.deepNavy, lighting.hemiIntensity]}
      />
      <directionalLight
        color={palette.warmLight}
        intensity={lighting.keyIntensity}
        position={lighting.keyPosition}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={2}
        shadow-camera-far={42}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight
        color={palette.coolRim}
        intensity={lighting.rimIntensity}
        position={lighting.rimPosition}
      />

      <Environment resolution={128} frames={1} environmentIntensity={0.68}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color={palette.warmLight}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[16, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#FFF2DF"
          position={[10, 5, 8]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[7, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color={palette.coolRim}
          position={[-9, 5, -8]}
          rotation={[0, (Math.PI * 3) / 4, 0]}
          scale={[9, 3.5, 1]}
        />
      </Environment>

      {showContactShadows && (
        <ContactShadows
          position={[0, 0.006, 0]}
          opacity={0.4}
          scale={contactShadowScale}
          blur={2.1}
          far={5}
          frames={1}
          resolution={256}
          color="#091022"
        />
      )}
    </group>
  );
}
