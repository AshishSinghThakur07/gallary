import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface SceneEnvironmentProps {
  /** Subtle depth fog softening distant transitions into the studio cyclorama. */
  enableSubtleFog?: boolean;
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
    </group>
  );
}