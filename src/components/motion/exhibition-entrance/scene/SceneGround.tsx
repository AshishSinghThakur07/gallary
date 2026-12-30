import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { SCENE_DIMENSIONS } from '../config/sceneConfig';

export interface SceneGroundProps {
  /** Whether the seamless studio floor receives grounding shadows. */
  receiveShadow?: boolean;
  /** Omit the opaque radial floor disc so only soft shadows composite onto the host surface. */
  transparent?: boolean;
}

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
    // Soft seamless radial studio floor gradient fading invisibly into cyclorama
    float t = smoothstep(5.5, 28.0, r);
    float fade = 1.0 - smoothstep(22.0, 52.0, r);
    vec3 col = mix(uInner, uOuter, t);
    gl_FragColor = vec4(col, fade * 0.92);
  }
`;

/**
 * Infinite seamless studio floor eliminating hard rectangular plane edges.
 * Pairs a smooth radial gradient surface with a separate shadow-receiving
 * transparent plane so real key-light shadows ground the exhibition naturally.
 */
export function SceneGround({ receiveShadow = true, transparent = false }: SceneGroundProps) {
  const floorMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FLOOR_VERT,
        fragmentShader: FLOOR_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uInner: { value: new THREE.Color('#27344B') },
          uOuter: { value: new THREE.Color('#101827') },
        },
      }),
    [],
  );

  useEffect(() => {
    return () => {
      floorMat.dispose();
    };
  }, [floorMat]);

  const y = SCENE_DIMENSIONS.groundPlaneY;

  return (
    <group name="GroundGroup">
      {/* Seamless circular gradient floor (omitted when compositing transparently onto host surface) */}
      {!transparent && (
        <mesh
          name="StudioSeamlessFloor"
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, y - 0.006, 0]}
          material={floorMat}
          renderOrder={-2}
        >
          <circleGeometry args={[56, 72]} />
        </mesh>
      )}

      {/* Transparent shadow catcher grounding platform, pillars, and gateway */}
      {receiveShadow && (
        <mesh
          name="StudioShadowCatcher"
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, y - 0.002, 0]}
          receiveShadow
        >
          <circleGeometry args={[28, 64]} />
          <shadowMaterial
            transparent
            opacity={transparent ? 0.28 : 0.34}
            color={transparent ? '#060C1B' : '#080D18'}
          />
        </mesh>
      )}
    </group>
  );
}
