import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';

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
    float elev = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    float horizonBand = exp(-pow((dir.y - 0.14) * 3.0, 2.0));
    float centerFocus = pow(max(0.0, dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(-0.18, 0.0, -0.98)))), 2.0);
    float verticalFalloff = smoothstep(0.06, 0.9, elev);

    vec3 col = mix(uMidColor, uOuterColor, verticalFalloff);
    col = mix(col, uCenterColor, horizonBand * 0.62);
    col = mix(col, uGlowColor, horizonBand * centerFocus * 0.36);

    float floorBlend = smoothstep(0.02, -0.2, dir.y);
    col = mix(col, uOuterColor, floorBlend * 0.58);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const FLOOR_VERT = /* glsl */ `
  varying vec2 vXZ;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vXZ = wp.xz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FLOOR_FRAG = /* glsl */ `
  varying vec2 vXZ;
  uniform vec3 uInner;
  uniform vec3 uOuter;

  void main() {
    float r = length(vXZ);
    float t = smoothstep(7.5, 30.0, r);
    float fade = 1.0 - smoothstep(24.0, 54.0, r);
    vec3 col = mix(uInner, uOuter, t);
    gl_FragColor = vec4(col, fade * 0.94);
  }
`;

export interface ExhibitionEnvironmentProps {
  profile: ExhibitionQualityProfile;
}

/**
 * Seamless infinite slate-navy photography studio cyclorama and radial-fade
 * floor matching the approved refined V3 preloader visual language.
 * Zero black voids, zero rectangular floor corners, zero particles.
 */
export function ExhibitionEnvironment({ profile }: ExhibitionEnvironmentProps) {
  const { floorEnvironment, platform } = EXHIBITION_SCENE_CONFIG;
  const floorY =
    platform.floorTopY - platform.deckThickness - platform.baseThickness;

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CYCLO_VERT,
        fragmentShader: CYCLO_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uOuterColor: { value: new THREE.Color(EXHIBITION_PALETTE.deepNavy) },
          uMidColor: { value: new THREE.Color(EXHIBITION_PALETTE.slateNavy) },
          uCenterColor: { value: new THREE.Color(EXHIBITION_PALETTE.mutedBlueGrey) },
          uGlowColor: { value: new THREE.Color(EXHIBITION_PALETTE.softSlate) },
        },
      }),
    [],
  );

  const floorMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_VERT,
        fragmentShader: FLOOR_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uInner: { value: new THREE.Color('#2A374E') },
          uOuter: { value: new THREE.Color(EXHIBITION_PALETTE.deepNavy) },
        },
      }),
    [],
  );

  useEffect(() => {
    return () => {
      skyMat.dispose();
      floorMat.dispose();
    };
  }, [skyMat, floorMat]);

  return (
    <group name="InteractiveExhibitionEnvironment">
      <color attach="background" args={[EXHIBITION_PALETTE.deepNavy]} />
      {profile.enableFog && (
        <fog
          attach="fog"
          args={[
            floorEnvironment.fogColor,
            floorEnvironment.fogNear,
            floorEnvironment.fogFar,
          ]}
        />
      )}

      {/* Seamless studio dome */}
      <mesh name="InteractiveCycloramaDome" material={skyMat} renderOrder={-10}>
        <sphereGeometry args={[floorEnvironment.cycloramaRadius, 48, 28]} />
      </mesh>

      {/* Infinite radial gradient studio floor */}
      <mesh
        name="InteractiveStudioFloor"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, floorY - 0.008, platform.centerZ]}
        material={floorMat}
        renderOrder={-2}
      >
        <circleGeometry args={[floorEnvironment.floorRadius, 72]} />
      </mesh>

      {/* Soft transparent floor shadow catcher under entire exhibition plinth */}
      {profile.enableShadows && (
        <mesh
          name="InteractiveShadowCatcher"
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, floorY - 0.002, platform.centerZ]}
          receiveShadow
        >
          <circleGeometry args={[floorEnvironment.shadowCatcherRadius, 64]} />
          <shadowMaterial transparent opacity={0.34} color="#080D18" />
        </mesh>
      )}
    </group>
  );
}
