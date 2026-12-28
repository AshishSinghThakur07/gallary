import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { evaluateSignalArc } from '../animation/overviewMotionClock';
import type { MiniModelProps } from './MiniProcessor';

/**
 * Element 04 — Electronics & Communication.
 * Compact muted-emerald PCB base, microcontroller, vertical lattice RF mast,
 * and three restrained expanding orange wavefront arcs (3.0s cycle).
 */
export function MiniCommunicationTower({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const waveRefs = useRef<(THREE.Mesh | null)[]>([]);
  const beaconRef = useRef<THREE.Mesh | null>(null);

  useFrame(() => {
    const t = timeRef.current;
    for (let i = 0; i < 3; i++) {
      const m = waveRefs.current[i];
      if (!m) continue;
      const w = evaluateSignalArc(t, i);
      m.scale.setScalar(w.scale);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = w.opacity;
    }
    if (beaconRef.current) {
      const b = 0.78 + 0.35 * (0.5 + 0.5 * Math.sin((t / 3.0) * Math.PI * 2));
      beaconRef.current.scale.setScalar(b);
    }
  });

  return (
    <group
      name="OverviewElectronics"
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
      {hovered && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.52, 0.57, 36]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Compact emerald communication PCB base */}
      <mesh position={[0, 0.02, 0]} material={materials.pcbGreen} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[0.78, 0.04, 0.68]} />
      </mesh>
      {/* Microcontroller chip & RF shield can */}
      <mesh position={[-0.18, 0.056, 0.14]} material={materials.graphiteDark} castShadow={enableShadows}>
        <boxGeometry args={[0.2, 0.032, 0.2]} />
      </mesh>
      <mesh position={[0.16, 0.06, 0.16]} material={materials.aluminum} castShadow={enableShadows}>
        <boxGeometry args={[0.18, 0.04, 0.16]} />
      </mesh>
      {/* Copper PCB link trace */}
      <mesh position={[0.02, 0.042, 0.02]} material={materials.copper}>
        <boxGeometry args={[0.28, 0.006, 0.024]} />
      </mesh>

      {/* Communication mast / tapered tower */}
      <group position={[0.04, 0.04, -0.1]}>
        <mesh position={[0, 0.04, 0]} material={materials.graphiteDark}>
          <boxGeometry args={[0.26, 0.08, 0.26]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={materials.steel} castShadow={enableShadows}>
          <cylinderGeometry args={[0.025, 0.088, 1.18, 4]} />
        </mesh>
        {/* Horizontal structural collar rings */}
        {[0.38, 0.72, 1.04].map((ry, i) => (
          <mesh key={i} position={[0, ry, 0]} material={materials.aluminum}>
            <boxGeometry args={[0.19 - i * 0.035, 0.022, 0.19 - i * 0.035]} />
          </mesh>
        ))}
        {/* Directional dish & whip antenna */}
        <mesh position={[-0.08, 1.02, 0.06]} rotation={[0, -0.5, Math.PI / 2]} material={materials.ivoryMatte}>
          <coneGeometry args={[0.095, 0.055, 14]} />
        </mesh>
        <mesh position={[0, 1.32, 0]} material={materials.aluminum}>
          <cylinderGeometry args={[0.009, 0.012, 0.22, 8]} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 1.44, 0]} material={materials.orangeAccent}>
          <sphereGeometry args={[0.032, 12, 10]} />
        </mesh>

        {/* Three contained expanding RF signal rings (individual transparent mats!) */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`rf-${i}`}
            ref={(el) => {
              waveRefs.current[i] = el;
            }}
            position={[0, 1.42, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.2, 0.225, 28]} />
            <meshBasicMaterial
              color="#FF9A2E"
              transparent
              opacity={0}
              side={2}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
