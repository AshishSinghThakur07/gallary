import { ENTRANCE_MATERIAL_TOKENS } from '../config/materialTokens';
import { SCENE_DIMENSIONS } from '../config/sceneConfig';

export interface ValidationObjectsProps {
  /** Cast shadows based on active QualityProfile. */
  castShadow?: boolean;
  /** Receive shadows based on active QualityProfile. */
  receiveShadow?: boolean;
}

/**
 * TEMPORARY DEVELOPMENT-ONLY VALIDATION TRIO.
 * Verifies camera framing, lighting direction, shadow quality, matte materials,
 * and ground alignment before actual exhibition construction begins in AN-05.
 *
 * Strictly gated behind `import.meta.env.DEV` so it never renders in production.
 */
export function ValidationObjects({
  castShadow = true,
  receiveShadow = true,
}: ValidationObjectsProps) {
  if (!import.meta.env.DEV) return null;

  const y = SCENE_DIMENSIONS.groundPlaneY;
  const matte = ENTRANCE_MATERIAL_TOKENS.architecturalMatte;
  const ivory = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
  const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;

  return (
    <group name="DevValidationObjects">
      {/* 1. Matte white architectural block (rear reference mass) */}
      <mesh
        name="ValidationArchitecturalBlock"
        position={[-1.9, y + 0.9, -1.6]}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
      >
        <boxGeometry args={[2.6, 1.8, 1.5]} />
        <meshStandardMaterial
          color={matte.color}
          roughness={matte.roughness}
          metalness={matte.metalness}
        />
      </mesh>

      {/* 2. Warm Ivory display pedestal */}
      <mesh
        name="ValidationIvoryPedestal"
        position={[1.7, y + 0.48, 0.7]}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
      >
        <boxGeometry args={[1.35, 0.96, 1.35]} />
        <meshStandardMaterial
          color={ivory.color}
          roughness={ivory.roughness}
          metalness={ivory.metalness}
        />
      </mesh>

      {/* 3. Signature Orange geometric accent resting flush on the pedestal */}
      <mesh
        name="ValidationOrangeAccent"
        position={[1.7, y + 0.96 + 0.34, 0.7]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
      >
        <boxGeometry args={[0.68, 0.68, 0.68]} />
        <meshStandardMaterial
          color={orange.color}
          roughness={orange.roughness}
          metalness={orange.metalness}
          emissive={orange.emissive}
          emissiveIntensity={orange.emissiveIntensity}
        />
      </mesh>
    </group>
  );
}
