import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface SceneEnvironmentProps {
  /** Subtle depth fog softening distant transitions into the studio cyclorama. */
  enableSubtleFog?: boolean;
  /** Omit opaque background color, fog, and cyclorama dome for transparent compositing. */
  transparent?: boolean;
  fogNear?: number;
  fogFar?: number;
}

const CYCLO_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CYCLO_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  uniform vec3 uOuterColor;
  uniform vec3 uMidColor;
  uniform vec3 uCenterColor;
  uniform vec3 uGlowColor;

  void main() {
    vec3 dir = normalize(vWorldPos);
    // Gentle horizon glow band centered softly behind the exhibition
    float elev = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    float horizonBand = exp(-pow((dir.y - 0.14) * 3.1, 2.0));

    // Soft radial studio light directly behind the pavilion axis
    float centerFocus = pow(max(0.0, dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(-0.35, 0.0, -0.93)))), 2.2);
    float verticalFalloff = smoothstep(0.05, 0.88, elev);

    vec3 col = mix(uMidColor, uOuterColor, verticalFalloff);
    col = mix(col, uCenterColor, horizonBand * 0.65);
    col = mix(col, uGlowColor, horizonBand * centerFocus * 0.42);

    // Subtle lower-floor skirt continuity
    float floorBlend = smoothstep(0.02, -0.18, dir.y);
    col = mix(col, uOuterColor, floorBlend * 0.55);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Seamless infinite slate-navy architectural photography studio cyclorama.
 * Pure procedural GLSL gradient dome — zero particles, zero stars, zero grids,
 * zero exposed rectangular boundaries.
 */
export function SceneEnvironment({
  enableSubtleFog = true,
  transparent = false,
  fogNear = 28,
  fogFar = 64,
}: SceneEnvironmentProps) {
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CYCLO_VERT,
        fragmentShader: CYCLO_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uOuterColor: { value: new THREE.Color('#101827') },
          uMidColor: { value: new THREE.Color('#202C40') },
          uCenterColor: { value: new THREE.Color('#39475C') },
          uGlowColor: { value: new THREE.Color('#5A687B') },
        },
      }),
    [],
  );

  useEffect(() => {
    return () => {
      skyMat.dispose();
    };
  }, [skyMat]);

  if (transparent) return null;

  return (
    <group name="EnvironmentGroup">
      <color attach="background" args={['#101827']} />
      {enableSubtleFog && (
        <fog attach="fog" args={['#1B2638', fogNear, fogFar]} />
      )}
      <mesh name="StudioCycloramaDome" material={skyMat} renderOrder={-10}>
        <sphereGeometry args={[72, 48, 28]} />
      </mesh>
    </group>
  );
}
