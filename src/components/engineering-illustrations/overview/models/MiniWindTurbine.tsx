import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { evaluateSolarSweep, evaluateTurbineAngle } from '../animation/overviewMotionClock';
import type { MiniModelProps } from './MiniProcessor';

/**
 * Element 07 — Energy & Sustainability.
 * Prominent 3-blade horizontal-axis wind turbine (4.0s continuous rotor),
 * angled 4-panel solar array with restrained sunlight sheen sweep (6.0s),
 * and compact stationary battery enclosure.
 */
export function MiniWindTurbine({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const rotorRef = useRef<THREE.Group>(null);
  const glintRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const t = timeRef.current;
    if (rotorRef.current) {
      // Forward rotor spins continuously around its local +Z axis (facing viewer)
      rotorRef.current.rotation.z = -evaluateTurbineAngle(t);
    }
    if (glintRef.current) {
      const s = evaluateSolarSweep(t);
      glintRef.current.position.x = -0.2 + s.progress * 0.4;
      const mat = glintRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = s.opacity;
    }
  });

  return (
    <group
      name="OverviewEnergy"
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
        <mesh position={[0.16, 0.008, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.78, 0.84, 36]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Grounding turf pad */}
      <mesh position={[0.18, 0.014, 0.14]} material={materials.terrainGreen} receiveShadow>
        <boxGeometry args={[1.18, 0.028, 0.94]} />
      </mesh>

      {/* Wind turbine foundation & tower (yawed gently toward +X/+Z camera) */}
      <group position={[-0.12, 0.028, -0.08]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 0.04, 0]} material={materials.concreteDark}>
          <cylinderGeometry args={[0.14, 0.17, 0.08, 16]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} material={materials.ivoryMatte} castShadow={enableShadows}>
          <cylinderGeometry args={[0.036, 0.072, 1.48, 14]} />
        </mesh>
        {/* Nacelle */}
        <mesh position={[0, 1.54, 0.03]} material={materials.ivoryMatte} castShadow={enableShadows}>
          <boxGeometry args={[0.11, 0.1, 0.24]} />
        </mesh>
        <mesh position={[0, 1.595, -0.02]} material={materials.orangeAccent}>
          <boxGeometry args={[0.055, 0.016, 0.08]} />
        </mesh>

        {/* Continuous 3-blade rotor hub */}
        <group ref={rotorRef} position={[0, 1.54, 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.aluminum}>
            <coneGeometry args={[0.048, 0.1, 12]} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
            <group key={i} rotation={[0, 0, ang]}>
              <mesh position={[0, 0.29, 0]} rotation={[0, 0.16, 0]} material={materials.ivoryMatte} castShadow={enableShadows}>
                <boxGeometry args={[0.048, 0.56, 0.014]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Tilted compact 4-module solar panel array */}
      <group position={[0.42, 0.028, 0.2]} rotation={[0.42, 0.15, 0]}>
        <mesh position={[0, 0.08, -0.04]} material={materials.graphiteDark}>
          <boxGeometry args={[0.48, 0.16, 0.04]} />
        </mesh>
        <mesh position={[0, 0.17, 0]} material={materials.aluminum} castShadow={enableShadows}>
          <boxGeometry args={[0.56, 0.024, 0.36]} />
        </mesh>
        <mesh position={[0, 0.186, 0]} material={materials.solarBlue}>
          <boxGeometry args={[0.52, 0.008, 0.32]} />
        </mesh>
        {/* Subtle sunlight glint bar sweeping across array */}
        <mesh ref={glintRef} position={[0, 0.194, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.09, 0.3]} />
          <meshBasicMaterial color="#FFE6BE" transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Stationary battery energy storage cabinet */}
      <group position={[0.16, 0.028, 0.42]}>
        <mesh position={[0, 0.11, 0]} material={materials.graphite} castShadow={enableShadows} receiveShadow>
          <boxGeometry args={[0.22, 0.22, 0.16]} />
        </mesh>
        <mesh position={[0, 0.16, 0.084]} material={materials.orangeAccent}>
          <boxGeometry args={[0.14, 0.025, 0.01]} />
        </mesh>
      </group>
    </group>
  );
}
