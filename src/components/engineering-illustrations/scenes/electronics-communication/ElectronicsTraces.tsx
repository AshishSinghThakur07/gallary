import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { ELECTRONICS_LAYOUT } from './electronicsConfig';
import type { ElectronicsFrameState } from './electronicsTimeline';

interface SignalTraceSpec {
  id: string;
  channel: 'power' | 'clock' | 'rf';
  points: THREE.Vector3[];
}

const TRACE_VERT = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;
  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRACE_FRAG = /* glsl */ `
  varying float vProgress;
  uniform float uHead;
  uniform float uFade;
  uniform vec3 uCopper;
  uniform vec3 uOrange;
  uniform vec3 uWhite;

  void main() {
    float trail = smoothstep(uHead - 0.36, uHead, vProgress) * step(vProgress, uHead + 0.02);
    float tip = exp(-pow((vProgress - uHead) / 0.055, 2.0));
    float energy = clamp(trail * 0.72 + tip, 0.0, 1.0) * uFade;
    vec3 col = mix(uCopper, uOrange, clamp(trail, 0.0, 1.0));
    col = mix(col, uWhite, tip * 0.6);
    gl_FragColor = vec4(col, energy * 0.96);
  }
`;

function buildFlatRibbon(points: THREE.Vector3[], halfWidth: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const progresses: number[] = [];
  const indices: number[] = [];
  const cumLen = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += points[i].distanceTo(points[i - 1]);
    cumLen.push(total);
  }
  const safeTotal = Math.max(0.001, total);

  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dir = new THREE.Vector3().subVectors(next, prev);
    dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0);
    else dir.normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(halfWidth);
    const p = points[i];
    positions.push(p.x - side.x, p.y, p.z - side.z);
    positions.push(p.x + side.x, p.y, p.z + side.z);
    const prog = cumLen[i] / safeTotal;
    progresses.push(prog, prog);
    if (i < points.length - 1) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('aProgress', new THREE.Float32BufferAttribute(progresses, 1));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface ElectronicsTracesProps {
  frameRef: { current: ElectronicsFrameState };
  copperMaterial: THREE.MeshStandardMaterial;
}

/**
 * Defined copper signal traces routed on TX PCB top (y = 0.004) matching the
 * exact component sequence: Input -> Regulator -> MCU -> RF Module -> Antenna.
 */
export function ElectronicsTraces({ frameRef, copperMaterial }: ElectronicsTracesProps) {
  const traces = useMemo<SignalTraceSpec[]>(() => {
    const y = 0.004;
    const { mcuLocal, crystalLocal, regulatorLocal, inputConnLocal, rfModuleLocal, txAntennaLocal } =
      ELECTRONICS_LAYOUT;
    return [
      {
        id: 'pwr-1',
        channel: 'power',
        points: [
          new THREE.Vector3(inputConnLocal[0] + 0.08, y, inputConnLocal[2]),
          new THREE.Vector3(regulatorLocal[0], y, inputConnLocal[2]),
          new THREE.Vector3(regulatorLocal[0], y, regulatorLocal[2]),
          new THREE.Vector3(-0.62, y, regulatorLocal[2]),
          new THREE.Vector3(-0.52, y, mcuLocal[2] + 0.14),
          new THREE.Vector3(mcuLocal[0] - 0.25, y, mcuLocal[2] + 0.14),
        ],
      },
      {
        id: 'pwr-2',
        channel: 'power',
        points: [
          new THREE.Vector3(inputConnLocal[0] + 0.08, y, inputConnLocal[2] - 0.08),
          new THREE.Vector3(-0.64, y, inputConnLocal[2] - 0.08),
          new THREE.Vector3(-0.54, y, mcuLocal[2] - 0.08),
          new THREE.Vector3(mcuLocal[0] - 0.25, y, mcuLocal[2] - 0.08),
        ],
      },
      {
        id: 'clk-1',
        channel: 'clock',
        points: [
          new THREE.Vector3(crystalLocal[0] - 0.04, y, crystalLocal[2] - 0.08),
          new THREE.Vector3(crystalLocal[0] - 0.04, y, mcuLocal[2] + 0.26),
        ],
      },
      {
        id: 'clk-2',
        channel: 'clock',
        points: [
          new THREE.Vector3(crystalLocal[0] + 0.04, y, crystalLocal[2] - 0.08),
          new THREE.Vector3(crystalLocal[0] + 0.04, y, mcuLocal[2] + 0.26),
        ],
      },
      {
        id: 'rf-data-a',
        channel: 'rf',
        points: [
          new THREE.Vector3(mcuLocal[0] + 0.26, y, mcuLocal[2] - 0.08),
          new THREE.Vector3(0.24, y, mcuLocal[2] - 0.08),
          new THREE.Vector3(0.32, y, rfModuleLocal[2] + 0.08),
          new THREE.Vector3(rfModuleLocal[0] - 0.24, y, rfModuleLocal[2] + 0.08),
        ],
      },
      {
        id: 'rf-data-b',
        channel: 'rf',
        points: [
          new THREE.Vector3(mcuLocal[0] + 0.26, y, mcuLocal[2]),
          new THREE.Vector3(0.26, y, mcuLocal[2]),
          new THREE.Vector3(0.36, y, rfModuleLocal[2]),
          new THREE.Vector3(rfModuleLocal[0] - 0.24, y, rfModuleLocal[2]),
        ],
      },
      {
        id: 'rf-ant-feed',
        channel: 'rf',
        points: [
          new THREE.Vector3(rfModuleLocal[0] + 0.26, y, rfModuleLocal[2]),
          new THREE.Vector3(txAntennaLocal[0], y, txAntennaLocal[2]),
        ],
      },
    ];
  }, []);

  const built = useMemo(
    () =>
      traces.map((spec) => ({
        spec,
        baseGeom: buildFlatRibbon(spec.points, 0.0095),
        pulseGeom: buildFlatRibbon(
          spec.points.map((p) => new THREE.Vector3(p.x, p.y + 0.0025, p.z)),
          0.0125,
        ),
        mat: new THREE.ShaderMaterial({
          vertexShader: TRACE_VERT,
          fragmentShader: TRACE_FRAG,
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
    [traces],
  );

  const matsRef = useRef<Array<{ channel: SignalTraceSpec['channel']; mat: THREE.ShaderMaterial }>>([]);

  useEffect(() => {
    matsRef.current = built.map((b) => ({ channel: b.spec.channel, mat: b.mat }));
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
        it.channel === 'power'
          ? f.powerTraceProg
          : it.channel === 'clock'
            ? f.clockTraceProg
            : f.rfTraceProg;
      const head =
        f.traceFade > 0.01
          ? raw >= 0.99
            ? ((f.timeSec * 0.85 + i * 0.08) % 1.35) - 0.1
            : raw * 1.15 - 0.05
          : -0.5;
      it.mat.uniforms.uHead.value = head;
      it.mat.uniforms.uFade.value = f.traceFade;
    }
  });

  return (
    <group name="TxCopperTraces">
      {built.map(({ spec, baseGeom, pulseGeom, mat }) => (
        <group key={spec.id}>
          <mesh geometry={baseGeom} material={copperMaterial} />
          <mesh geometry={pulseGeom} material={mat} renderOrder={2} />
        </group>
      ))}
    </group>
  );
}
