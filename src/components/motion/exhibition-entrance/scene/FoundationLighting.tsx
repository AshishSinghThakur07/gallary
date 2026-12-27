import { LIGHTING_PRESET } from '../config/sceneConfig';
import { getShadowConfig } from '../utils/renderingUtils';
import type { QualityProfile } from '../types/entrance.types';

export interface FoundationLightingProps {
  profile: QualityProfile;
}

/**
 * Restrained foundational lighting rig for the architectural environment:
 * 1. Ambient fill (prevents crushed shadows on navy surfaces)
 * 2. Hemisphere illumination (gentle warm-sky / navy-ground tonal separation)
 * 3. Primary shadow-casting directional light (defines isometric form)
 * 4. Secondary cool rim/fill directional light (crisp silhouette separation)
 *
 * Dynamic spotlights & orange lighting choreography belong to AN-09.
 */
export function FoundationLighting({ profile }: FoundationLightingProps) {
  const shadow = getShadowConfig(profile);

  return (
    <group name="LightingGroup">
      <ambientLight
        color={LIGHTING_PRESET.ambient.color}
        intensity={LIGHTING_PRESET.ambient.intensity}
      />

      <hemisphereLight
        args={[
          LIGHTING_PRESET.hemisphere.skyColor,
          LIGHTING_PRESET.hemisphere.groundColor,
          LIGHTING_PRESET.hemisphere.intensity,
        ]}
      />

      <directionalLight
        color={LIGHTING_PRESET.keyDirectional.color}
        intensity={LIGHTING_PRESET.keyDirectional.intensity}
        position={LIGHTING_PRESET.keyDirectional.position}
        castShadow={shadow.enabled}
        shadow-mapSize={[shadow.mapSize, shadow.mapSize]}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-shadow.bounds}
        shadow-camera-right={shadow.bounds}
        shadow-camera-top={shadow.bounds}
        shadow-camera-bottom={-shadow.bounds}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      <directionalLight
        color={LIGHTING_PRESET.rimDirectional.color}
        intensity={LIGHTING_PRESET.rimDirectional.intensity}
        position={LIGHTING_PRESET.rimDirectional.position}
      />
    </group>
  );
}
