import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { COMPUTING_LAYOUT } from './computingConfig';
import type { ComputingFrameState } from './computingTimeline';

interface TraceSpec {
  id: string;
  group: 'vrm' | 'bus';
  points: THREE.Vector3[];
  phaseOffset: number;
}

const TRACE_PULSE_VERT = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;
  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRACE_PULSE_FRAG = /* glsl */ `
  varying float vProgress;
  uniform float uHead;
  uniform float uFade;
  uniform float uPulseWidth;
  uniform vec3 uBaseColor;
  uniform vec3 uPulseColor;
  uniform vec3 uTipColor;

  void main() {
    float dist = abs(vProgress - uHead);
    float trail = smoothstep(uHead - uPulseWidth, uHead, vProgress) * step(vProgress, uHead + 0.02);
    float tip = exp(-pow(dist / 0.045, 2.0));
    float energy = clamp(trail * 0.78 + tip * 0.95, 0.0, 1.0) * uFade;
    vec3 col = mix(uBaseColor, uPulseColor, clamp(trail, 0.0, 1.0));
    col = mix(col, uTipColor, tip * 0.65);
    gl_FragColor = vec4(col, energy * 0.95);
  }
`;

function buildTraceRibbon(
  points: THREE.Vector3[],
  halfWidth: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const progresses: number[] = [];
  const indices: number[] = [];

  const lengths: number[] = [0];
  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    totalLen += points[i].distanceTo(points[i - 1]);
    lengths.push(totalLen);
  }
  const safeTotal = Math.max(0.001, totalLen);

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

    const prog = lengths[i] / safeTotal;
    progresses.push(prog, prog);

    if (i < points.length - 1) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('aProgress', new THREE.Float32BufferAttribute(progresses, 1));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface CircuitTracesProps {
  frameRef: { current: ComputingFrameState };
  copperMaterial: THREE.MeshStandardMaterial;
}

/**
 * Organized orthogonal + 45° chamfered copper circuit traces seated flush on
 * PCB top (y = 0.004) with restrained GLSL travelling signal pulses in Scene 04–06.
 */
export function CircuitTraces({ frameRef, copperMaterial }: CircuitTracesProps) {
  const traces = useMemo<TraceSpec[]>(() => {
    const sx = COMPUTING_LAYOUT.socket.center[0];
    const sz = COMPUTING_LAYOUT.socket.center[2];
    const y = 0.004;
    const out: TraceSpec[] = [];

    // 1. VRM Power Feeds -> Socket (left bank)
    for (let i = 0; i < 6; i++) {
      const z = -0.34 + i * 0.16;
      out.push({
        id: `vrm-l-${i}`,
        group: 'vrm',
        phaseOffset: i * 0.04,
        points: [
          new THREE.Vector3(-1.26, y, z),
          new THREE.Vector3(-1.02, y, z),
          new THREE.Vector3(-0.92, y, sz + (z - sz) * 0.72),
          new THREE.Vector3(sx - 0.62, y, sz + (z - sz) * 0.72),
        ],
      });
    }

    // 2. VRM Power Feeds -> Socket (rear bank)
    for (let i = 0; i < 5; i++) {
      const x = -0.62 + i * 0.2;
      out.push({
        id: `vrm-r-${i}`,
        group: 'vrm',
        phaseOffset: 0.08 + i * 0.035,
        points: [
          new THREE.Vector3(x, y, -0.92),
          new THREE.Vector3(x, y, -0.74),
          new THREE.Vector3(sx + (x - sx) * 0.85, y, sz - 0.62),
        ],
      });
    }

    // 3. Socket -> DDR5 Memory Bus (parallel routed lanes)
    for (let i = 0; i < 8; i++) {
      const z = -0.36 + i * 0.115;
      out.push({
        id: `mem-${i}`,
        group: 'bus',
        phaseOffset: i * 0.025,
        points: [
          new THREE.Vector3(sx + 0.63, y, z),
          new THREE.Vector3(0.56, y, z),
          new THREE.Vector3(0.64, y, z - 0.04),
          new THREE.Vector3(1.16, y, z - 0.04),
        ],
      });
    }

    // 4. Socket -> PCIe Expansion Lane
    for (let i = 0; i < 4; i++) {
      const x = -0.58 + i * 0.16;
      out.push({
        id: `pcie-${i}`,
        group: 'bus',
        phaseOffset: 0.12 + i * 0.03,
        points: [
          new THREE.Vector3(x, y, sz + 0.63),
          new THREE.Vector3(x, y, 0.8),
          new THREE.Vector3(x - 0.12, y, 0.92),
          new THREE.Vector3(x - 0.12, y, 1.0),
        ],
      });
    }

    // 5. Socket -> Chipset / Storage Bus
    for (let i = 0; i < 4; i++) {
      const x = -0.02 + i * 0.11;
      out.push({
        id: `pch-${i}`,
        group: 'bus',
        phaseOffset: 0.18 + i * 0.04,
        points: [
          new THREE.Vector3(x, y, sz + 0.63),
          new THREE.Vector3(x + 0.08, y, 0.78),
          new THREE.Vector3(0.56 + i * 0.08, y, 0.86 + i * 0.03),
          new THREE.Vector3(0.88, y, 0.92 + i * 0.03),
        ],
      });
    }

    return out;
  }, []);

  const traceMeshes = useMemo(() => {
    return traces.map((spec) => {
      const baseGeom = buildTraceRibbon(spec.points, 0.0085);
      const pulseGeom = buildTraceRibbon(
        spec.points.map((p) => new THREE.Vector3(p.x, p.y + 0.0025, p.z)),
        0.0115,
      );
      const pulseMat = new THREE.ShaderMaterial({
        vertexShader: TRACE_PULSE_VERT,
        fragmentShader: TRACE_PULSE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uHead: { value: -0.3 },
          uFade: { value: 0 },
          uPulseWidth: { value: 0.34 },
          uBaseColor: { value: new THREE.Color(ILLUSTRATION_PALETTE.copper) },
          uPulseColor: { value: new THREE.Color(ILLUSTRATION_PALETTE.orange) },
          uTipColor: { value: new THREE.Color(ILLUSTRATION_PALETTE.signalWhite) },
        },
      });
      return { spec, baseGeom, pulseGeom, pulseMat };
    });
  }, [traces]);

  const matsRef = useRef<
    Array<{ group: 'vrm' | 'bus'; phaseOffset: number; mat: THREE.ShaderMaterial }>
  >([]);

  useEffect(() => {
    matsRef.current = traceMeshes.map((t) => ({
      group: t.spec.group,
      phaseOffset: t.spec.phaseOffset,
      mat: t.pulseMat,
    }));
    return () => {
      matsRef.current = [];
      traceMeshes.forEach((t) => {
        t.baseGeom.dispose();
        t.pulseGeom.dispose();
        t.pulseMat.dispose();
      });
    };
  }, [traceMeshes]);

  useFrame(() => {
    const f = frameRef.current;
    const items = matsRef.current;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const rawProg = item.group === 'vrm' ? f.vrmTraceProgress : f.busTraceProgress;
      const tLocal = Math.max(0, Math.min(1, rawProg - item.phaseOffset * 0.35));
      // Subtle repeating heartbeat once activated so Scene 04-06 feel alive
      const waveHead =
        f.traceMasterFade > 0.01
          ? rawProg >= 0.99
            ? ((f.timeSec * 0.92 + item.phaseOffset) % 1.35) - 0.1
            : tLocal * 1.15 - 0.05
          : -0.5;
      item.mat.uniforms.uHead.value = waveHead;
      item.mat.uniforms.uFade.value = f.traceMasterFade;
    }
  });

  return (
    <group name="CopperCircuitTraces">
      {traceMeshes.map(({ spec, baseGeom, pulseGeom, pulseMat }) => (
        <group key={spec.id}>
          <mesh geometry={baseGeom} material={copperMaterial} />
          <mesh geometry={pulseGeom} material={pulseMat} renderOrder={2} />
        </group>
      ))}
    </group>
  );
}
