import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { ENERGY_LAYOUT } from './energyConfig';
import type { EnergyFrameState } from './energyTimeline';

interface FlowPathSpec {
  id: string;
  stage: 'wind' | 'solar' | 'storage' | 'grid';
  points: THREE.Vector3[];
}

const FLOW_VERT = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;
  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOW_FRAG = /* glsl */ `
  varying float vProgress;
  uniform float uHead;
  uniform float uFade;
  uniform vec3 uCopper;
  uniform vec3 uOrange;
  uniform vec3 uWhite;

  void main() {
    float trail = smoothstep(uHead - 0.34, uHead, vProgress) * step(vProgress, uHead + 0.02);
    float tip = exp(-pow((vProgress - uHead) / 0.055, 2.0));
    float energy = clamp(trail * 0.78 + tip, 0.0, 1.0) * uFade;
    vec3 col = mix(uCopper, uOrange, clamp(trail, 0.0, 1.0));
    col = mix(col, uWhite, tip * 0.58);
    gl_FragColor = vec4(col, energy * 0.96);
  }
`;

function buildEnergyRibbon(points: THREE.Vector3[], halfW: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const progresses: number[] = [];
  const indices: number[] = [];
  const cum = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += points[i].distanceTo(points[i - 1]);
    cum.push(total);
  }
  const safe = Math.max(0.001, total);

  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dir = new THREE.Vector3().subVectors(next, prev);
    dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0);
    else dir.normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(halfW);
    const p = points[i];
    positions.push(p.x - side.x, p.y, p.z - side.z);
    positions.push(p.x + side.x, p.y, p.z + side.z);
    const prog = cum[i] / safe;
    progresses.push(prog, prog);
    if (i < points.length - 1) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('aProgress', new THREE.Float32BufferAttribute(progresses, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export interface EnergyFlowPathsProps {
  frameRef: { current: EnergyFrameState };
  copperMaterial: THREE.MeshStandardMaterial;
}

/**
 * Surface-routed conceptual electrical energy pathways connecting:
 *   Wind Turbines + Solar Array -> Power Conversion -> Battery Storage -> Grid
 */
export function EnergyFlowPaths({ frameRef, copperMaterial }: EnergyFlowPathsProps) {
  const paths = useMemo<FlowPathSpec[]>(() => {
    const y = 0.01;
    const conv = ENERGY_LAYOUT.converterPos;
    const batt = ENERGY_LAYOUT.batteryPos;
    return [
      {
        id: 'wind-a',
        stage: 'wind',
        points: [
          new THREE.Vector3(ENERGY_LAYOUT.turbines[0].pos[0], y, ENERGY_LAYOUT.turbines[0].pos[2]),
          new THREE.Vector3(-0.78, y, ENERGY_LAYOUT.turbines[0].pos[2]),
          new THREE.Vector3(conv[0] - 0.14, y, conv[2]),
        ],
      },
      {
        id: 'wind-b',
        stage: 'wind',
        points: [
          new THREE.Vector3(ENERGY_LAYOUT.turbines[1].pos[0], y, ENERGY_LAYOUT.turbines[1].pos[2]),
          new THREE.Vector3(-0.74, y, ENERGY_LAYOUT.turbines[1].pos[2]),
          new THREE.Vector3(-0.66, y, conv[2] + 0.08),
          new THREE.Vector3(conv[0] - 0.14, y, conv[2] + 0.08),
        ],
      },
      {
        id: 'solar-main',
        stage: 'solar',
        points: [
          new THREE.Vector3(ENERGY_LAYOUT.solarOrigin[0], y, ENERGY_LAYOUT.solarOrigin[2] - 0.24),
          new THREE.Vector3(conv[0], y, 0.14),
          new THREE.Vector3(conv[0], y, conv[2] + 0.16),
        ],
      },
      {
        id: 'conv-to-batt',
        stage: 'storage',
        points: [
          new THREE.Vector3(conv[0] + 0.18, y, conv[2]),
          new THREE.Vector3(batt[0] - 0.22, y, batt[2]),
        ],
      },
      {
        id: 'grid-b-tall',
        stage: 'grid',
        points: [
          new THREE.Vector3(batt[0] + 0.24, y, batt[2]),
          new THREE.Vector3(1.28, y, batt[2]),
          new THREE.Vector3(ENERGY_LAYOUT.buildings[0].pos[0], y, ENERGY_LAYOUT.buildings[0].pos[2]),
        ],
      },
      {
        id: 'grid-b-low',
        stage: 'grid',
        points: [
          new THREE.Vector3(batt[0] + 0.18, y, batt[2] + 0.18),
          new THREE.Vector3(0.96, y, 0.1),
          new THREE.Vector3(ENERGY_LAYOUT.evChargerPos[0], y, ENERGY_LAYOUT.evChargerPos[2]),
          new THREE.Vector3(ENERGY_LAYOUT.buildings[1].pos[0], y, ENERGY_LAYOUT.buildings[1].pos[2]),
        ],
      },
    ];
  }, []);

  const built = useMemo(
    () =>
      paths.map((spec) => ({
        spec,
        baseGeom: buildEnergyRibbon(spec.points, 0.016),
        pulseGeom: buildEnergyRibbon(
          spec.points.map((p) => new THREE.Vector3(p.x, p.y + 0.004, p.z)),
          0.022,
        ),
        mat: new THREE.ShaderMaterial({
          vertexShader: FLOW_VERT,
          fragmentShader: FLOW_FRAG,
          transparent: true,
          depthWrite: false,
          uniforms: {
            uHead: { value: -0.5 },
            uFade: { value: 0 },
            uCopper: { value: new THREE.Color(ILLUSTRATION_PALETTE.copper) },
            uOrange: { value: new THREE.Color(ILLUSTRATION_PALETTE.orange) },
            uWhite: { value: new THREE.Color(ILLUSTRATION_PALETTE.ivory) },
          },
        }),
      })),
    [paths],
  );

  const matsRef = useRef<Array<{ stage: FlowPathSpec['stage']; mat: THREE.ShaderMaterial }>>([]);

  useEffect(() => {
    matsRef.current = built.map((b) => ({ stage: b.spec.stage, mat: b.mat }));
    return () => {
      matsRef.current = [];
      built.forEach((b) => {
        b.baseGeom.dispose();
        b.pulseGeom.dispose();
        b.mat.dispose();
      });
    };
  }, [built]);

  useFrame(() => {
    const f = frameRef.current;
    const items = matsRef.current;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const raw =
        it.stage === 'wind'
          ? f.windFlowProg
          : it.stage === 'solar'
            ? f.solarFlowProg
            : it.stage === 'storage'
              ? f.storageFlowProg
              : f.gridFlowProg;
      const head =
        f.flowFade > 0.01 && raw > 0.001
          ? raw >= 0.99
            ? ((f.timeSec * 0.8 + i * 0.1) % 1.35) - 0.1
            : raw * 1.15 - 0.05
          : -0.5;
      it.mat.uniforms.uHead.value = head;
      it.mat.uniforms.uFade.value = f.flowFade;
    }
  });

  return (
    <group name="EnergyDistributionPaths">
      {built.map(({ spec, baseGeom, pulseGeom, mat }) => (
        <group key={spec.id}>
          <mesh geometry={baseGeom} material={copperMaterial} />
          <mesh geometry={pulseGeom} material={mat} renderOrder={2} />
        </group>
      ))}
    </group>
  );
}
