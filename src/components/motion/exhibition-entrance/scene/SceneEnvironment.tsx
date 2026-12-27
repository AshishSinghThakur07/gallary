import { ENTRANCE_COLOR_TOKENS } from '../config/materialTokens';

export interface SceneEnvironmentProps {
  /** Subtle background depth fog (configurable; off keeps architectural edges crispest). */
  enableSubtleFog?: boolean;
  fogNear?: number;
  fogFar?: number;
}

/**
 * Branded Deep Navy architectural atmosphere for the isometric exhibition.
 * Intentionally restrained: no stars, particles, neon grids, or busy backdrops.
 */
export function SceneEnvironment({
  enableSubtleFog = true,
  fogNear = 34,
  fogFar = 74,
}: SceneEnvironmentProps) {
  return (
    <group name="EnvironmentGroup">
      <color attach="background" args={[ENTRANCE_COLOR_TOKENS.sceneBackground]} />
      {enableSubtleFog && (
        <fog attach="fog" args={[ENTRANCE_COLOR_TOKENS.sceneBackground, fogNear, fogFar]} />
      )}
    </group>
  );
}
