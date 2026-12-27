import { ENTRANCE_COLOR_TOKENS } from '../config/materialTokens';
import { SCENE_DIMENSIONS } from '../config/sceneConfig';

export interface SceneGroundProps {
  /** Whether the matte ground plane receives shadows under the active quality profile. */
  receiveShadow?: boolean;
}

/**
 * Foundational matte environment ground plane anchoring the future raised
 * exhibition platform (constructed later in AN-05).
 */
export function SceneGround({ receiveShadow = true }: SceneGroundProps) {
  return (
    <group name="GroundGroup">
      <mesh
        name="EnvironmentGroundPlane"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, SCENE_DIMENSIONS.groundPlaneY - 0.004, 0]}
        receiveShadow={receiveShadow}
      >
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial
          color={ENTRANCE_COLOR_TOKENS.sceneBackground}
          roughness={0.96}
          metalness={0.02}
        />
      </mesh>

      {/* Subtle architectural plinth-zone mat distinguishing the world center */}
      <mesh
        name="EnvironmentCenterMat"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, SCENE_DIMENSIONS.groundPlaneY - 0.002, 0]}
        receiveShadow={receiveShadow}
      >
        <planeGeometry
          args={[
            SCENE_DIMENSIONS.platformWidth + 4.4,
            SCENE_DIMENSIONS.platformDepth + 4.4,
          ]}
        />
        <meshStandardMaterial
          color={ENTRANCE_COLOR_TOKENS.exhibitionBase}
          roughness={0.92}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}
