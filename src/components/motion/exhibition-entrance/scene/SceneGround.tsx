import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { SCENE_DIMENSIONS } from '../config/sceneConfig';

export interface SceneGroundProps {
  /** Whether the seamless studio floor receives grounding shadows. */
  receiveShadow?: boolean;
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