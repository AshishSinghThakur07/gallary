import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluatePulsePhase } from '../animation/overviewMotionClock';
import type { OverviewMaterials } from '../config/overviewMaterials';

export interface MiniModelProps {
  materials: OverviewMaterials;
  timeRef: { current: number };
  position: readonly [number, number, number];
  hovered: boolean;
  onHover: (active: boolean) => void;
  onSelect: () => void;
  enableShadows: boolean;
}

const TRACE_SEGMENTS: readonly { x: number; z: number; w: number; d: number; dir: 'x' | 'z'; sign: number }[] = [
  { x: -0.44, z: -0.18, w: 0.34, d: 0.022, dir: 'x', sign: -1 },
  { x: -0.44, z: 0.14, w: 0.34, d: 0.022, dir: 'x', sign: -1 },
  { x: 0.44, z: -0.14, w: 0.34, d: 0.022, dir: 'x', sign: 1 },
  { x: 0.44, z: 0.18, w: 0.34, d: 0.022, dir: 'x', sign: 1 },
  { x: -0.16, z: -0.38, w: 0.022, d: 0.24, dir: 'z', sign: -1 },
  { x: 0.18, z: -0.38, w: 0.022, d: 0.24, dir: 'z', sign: -1 },
  { x: 0.16, z: 0.38, w: 0.022, d: 0.24, dir: 'z', sign: 1 },
  { x: -0.18, z: 0.38, w: 0.022, d: 0.24, dir: 'z', sign: 1 },
];

/**
 * Element 01 — Computing & AI (Central visual coordination hub).
 * Slightly elevated matte-navy carrier PCB, brushed-aluminum CPU IHS package,
 * graphite substrate, instanced gold pins, and 8 sequential orange trace pulses.
 */
export function MiniProcessor({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ledRef = useRef<THREE.Mesh | null>(null);
  const pinsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = pinsRef.current;
    if (!mesh) return;
    let idx = 0;
    for (let i = 0; i < 6; i++) {
      const offset = -0.22 + i * 0.088;
      // 4 sides around CPU package
      dummy.position.set(offset, 0.095, -0.3);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(offset, 0.095, 0.3);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(-0.3, 0.095, offset);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(0.3, 0.095, offset);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame(() => {
    const t = timeRef.current;
    for (let i = 0; i < TRACE_SEGMENTS.length; i++) {
      const m = pulseRefs.current[i];
      if (!m) continue;
      const seg = TRACE_SEGMENTS[i];
      const p = evaluatePulsePhase(t, 3.0, i * 0.125);
      const travel = (p - 0.5) * seg.sign;
      if (seg.dir === 'x') {
        m.position.set(seg.x + travel * 0.28, 0.09, seg.z);
      } else {
        m.position.set(seg.x, 0.09, seg.z + travel * 0.19);
      }
      const scale = 0.65 + Math.sin(p * Math.PI) * 0.55;
      m.scale.set(seg.dir === 'x' ? scale : 0.7, 1, seg.dir === 'z' ? scale : 0.7);
    }
    if (ledRef.current) {
      const glow = 0.5 + 0.5 * Math.sin((t / 3.0) * Math.PI * 2);
      ledRef.current.scale.setScalar(0.85 + glow * 0.3);
    }
  });

  return (
    <group
      name="OverviewComputingAI"
      position={[position[0], position[1], position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Subtle selection ring */}
      {hovered && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.78, 0.84, 36]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Raised architectural carrier plinth */}
      <mesh position={[0, 0.025, 0]} material={materials.graphiteDark} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[1.32, 0.05, 1.06]} />
      </mesh>
      {/* 4 corner machined carrier fasteners */}
      {[
        [-0.57, -0.44],
        [0.57, -0.44],
        [-0.57, 0.44],
        [0.57, 0.44],
      ].map(([sx, sz], i) => (
        <mesh key={`sc-${i}`} position={[sx, 0.079, sz]} material={materials.aluminum}>
          <cylinderGeometry args={[0.02, 0.024, 0.01, 8]} />
        </mesh>
      ))}
      {/* Deep navy computing PCB */}
      <mesh position={[0, 0.064, 0]} material={materials.pcbNavy} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[1.24, 0.028, 0.98]} />
      </mesh>

      {/* Copper corner mounting pads & organized micro-traces */}
      {TRACE_SEGMENTS.map((seg, i) => (
        <mesh key={i} position={[seg.x, 0.08, seg.z]} material={materials.copper}>
          <boxGeometry args={[seg.w, 0.006, seg.d]} />
        </mesh>
      ))}

      {/* Traveling orange processing pulses */}
      {TRACE_SEGMENTS.map((seg, i) => (
        <mesh
          key={`p-${i}`}
          ref={(el) => {
            pulseRefs.current[i] = el;
          }}
          position={[seg.x, 0.09, seg.z]}
          material={materials.orangePulse}
        >
          <boxGeometry args={[seg.dir === 'x' ? 0.06 : 0.028, 0.012, seg.dir === 'z' ? 0.06 : 0.028]} />
        </mesh>
      ))}

      {/* Socket frame */}
      <mesh position={[0, 0.096, 0]} material={materials.graphite} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[0.64, 0.036, 0.64]} />
      </mesh>
      {/* Instanced metallic perimeter contact pins */}
      <instancedMesh ref={pinsRef} args={[undefined, undefined, 24]} material={materials.copper}>
        <boxGeometry args={[0.022, 0.018, 0.022]} />
      </instancedMesh>
      {/* CPU Substrate */}
      <mesh position={[0, 0.128, 0]} material={materials.pcbGreen} castShadow={enableShadows}>
        <boxGeometry args={[0.52, 0.028, 0.52]} />
      </mesh>
      {/* Brushed aluminum heat spreader (IHS) */}
      <mesh position={[0, 0.168, 0]} material={materials.aluminum} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[0.42, 0.052, 0.42]} />
      </mesh>
      {/* Subtle etched die accent square */}
      <mesh position={[0, 0.197, 0]} material={materials.graphiteDark}>
        <boxGeometry args={[0.2, 0.008, 0.2]} />
      </mesh>
      {/* Small central orange coordination LED */}
      <mesh ref={ledRef} position={[0, 0.205, 0]} material={materials.orangeAccent}>
        <boxGeometry args={[0.065, 0.012, 0.065]} />
      </mesh>

      {/* Two compact RAM banks beside CPU */}
      <mesh position={[-0.49, 0.125, -0.02]} material={materials.steel} castShadow={enableShadows}>
        <boxGeometry args={[0.06, 0.1, 0.48]} />
      </mesh>
      <mesh position={[0.49, 0.125, -0.02]} material={materials.steel} castShadow={enableShadows}>
        <boxGeometry args={[0.06, 0.1, 0.48]} />
      </mesh>
    </group>
  );
}
