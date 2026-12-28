import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../config/illustrationConfig';
import type { IllustrationQualityProfile } from '../config/qualityConfig';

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
  uniform vec3 uOuter;
  uniform vec3 uMid;
  uniform vec3 uHorizon;

  void main() {
    vec3 dir = normalize(vWorldPos);
    // Soft directional upper-left studio falloff transitioning #101827 -> #172238 -> #24344B
    float elev = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    float band = exp(-pow((dir.y - 0.10) * 2.8, 2.0));
    float keyBias = pow(max(0.0, dot(normalize(vec3(dir.x, dir.y * 0.4, dir.z)), normalize(vec3(-0.35, 0.22, -0.90)))), 1.8);

    vec3 col = mix(uMid, uOuter, smoothstep(0.08, 0.88, elev));
    col = mix(col, uHorizon, band * 0.68);
    // Subtle warm-golden upper-left atmospheric lift contrasting cool navy perimeter
    col = mix(col, mix(uHorizon, vec3(0.42, 0.43, 0.48), 0.35), keyBias * band * 0.34);

    float lower = smoothstep(0.04, -0.28, dir.y);
    col = mix(col, uOuter, lower * 0.52);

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
  uniform float uShowGrid;

  void main() {
    float r = length(vXZ);
    float grad = smoothstep(1.8, 12.0, r);
    float alpha = 1.0 - smoothstep(8.0, 22.0, r);
    vec3 col = mix(uInner, uOuter, grad);

    if (uShowGrid > 0.5) {
      // IA-15: barely perceptible reference ticks so floating hardware dominates cleanly
      vec2 grid = abs(fract(vXZ / 0.65 - 0.5) - 0.5) / fwidth(vXZ / 0.65);
      float fineLine = 1.0 - min(min(grid.x, grid.y), 1.0);
      vec2 majorGrid = abs(fract(vXZ / 2.6 - 0.5) - 0.5) / fwidth(vXZ / 2.6);
      float majorLine = 1.0 - min(min(majorGrid.x, majorGrid.y), 1.0);
      float gridFade = (1.0 - smoothstep(2.2, 7.6, r));
      col += vec3(0.46, 0.56, 0.69) * (fineLine * 0.015 + majorLine * 0.03) * gridFade;
    }

    gl_FragColor = vec4(col, alpha * 0.96);
  }
`;

export interface StudioEnvironmentProps {
  profile: IllustrationQualityProfile;
  floorY?: number;
}

/**
 * Seamless architectural studio cyclorama shared across all seven engineering
 * illustrations (IA-01 through IA-07). No visible floor edges, no black void,
 * no decorative particles or noisy blueprints.
 */
export function StudioEnvironment({
  profile,
  floorY = -0.105,
}: StudioEnvironmentProps) {
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CYCLO_VERT,
        fragmentShader: CYCLO_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uOuter: { value: new THREE.Color(ILLUSTRATION_PALETTE.bgOuter) },
          uMid: { value: new THREE.Color(ILLUSTRATION_PALETTE.bgMid) },
          uHorizon: { value: new THREE.Color(ILLUSTRATION_PALETTE.bgHorizon) },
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
          uInner: { value: new THREE.Color('#22334C') },
          uOuter: { value: new THREE.Color(ILLUSTRATION_PALETTE.bgOuter) },
          uShowGrid: { value: profile.showGrid ? 1 : 0 },
        },
      }),
    [profile.showGrid],
  );

  useEffect(() => {
    return () => {
      skyMat.dispose();
      floorMat.dispose();
    };
  }, [skyMat, floorMat]);

  return (
    <group name="IllustrationStudioEnvironment">
      <color attach="background" args={[ILLUSTRATION_PALETTE.bgOuter]} />
      <fog attach="fog" args={[ILLUSTRATION_PALETTE.bgMid, 16, 40]} />

      {/* Seamless cyclorama dome */}
      <mesh renderOrder={-2} frustumCulled={false}>
        <sphereGeometry args={[36, 32, 20]} />
        <primitive object={skyMat} attach="material" />
      </mesh>

      {/* Infinite-feel radial fade studio floor with optional micro-grid */}
      <mesh
        position={[0, floorY, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow={profile.enableShadows}
        renderOrder={-1}
      >
        <circleGeometry args={[24, 64]} />
        <primitive object={floorMat} attach="material" />
      </mesh>

      {/* Real shadow receiver plane matching studio floor */}
      {profile.enableShadows && (
        <mesh
          position={[0, floorY + 0.001, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <circleGeometry args={[12, 48]} />
          <shadowMaterial transparent opacity={0.28} color="#060A12" />
        </mesh>
      )}
    </group>
  );
}
