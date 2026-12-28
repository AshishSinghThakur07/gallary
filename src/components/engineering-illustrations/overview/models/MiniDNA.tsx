import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateDnaAngle, evaluateDnaScanProgress } from '../animation/overviewMotionClock';
import type { MiniModelProps } from './MiniProcessor';

const PAIRS = 14;
const HELIX_R = 0.21;
const HELIX_H = 0.88;
const TURNS = 1.6;

/**
 * Element 06 — Biotechnology & Healthcare.
 * Lightweight B-form DNA double helix (14 base pairs, complementary teal/blue/coral
 * rungs) rotating slowly over a 12.0s period with a subtle traveling scan ring.
 */
export function MiniDNA({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const helixRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const strandAMesh = useRef<THREE.InstancedMesh>(null);
  const strandBMesh = useRef<THREE.InstancedMesh>(null);
  const rungLMesh = useRef<THREE.InstancedMesh>(null);
  const rungRMesh = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mA = strandAMesh.current;
    const mB = strandBMesh.current;
    const rL = rungLMesh.current;
    const rR = rungRMesh.current;
    if (!mA || !mB || !rL || !rR) return;

    for (let i = 0; i < PAIRS; i++) {
      const u = i / (PAIRS - 1);
      const y = (u - 0.5) * HELIX_H;
      const theta = u * TURNS * Math.PI * 2;
      const ax = Math.cos(theta) * HELIX_R;
      const az = Math.sin(theta) * HELIX_R;
      const bx = -ax;
      const bz = -az;

      dummy.position.set(ax, y, az);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mA.setMatrixAt(i, dummy.matrix);

      dummy.position.set(bx, y, bz);
      dummy.updateMatrix();
      mB.setMatrixAt(i, dummy.matrix);

      // Left half base-pair rung
      dummy.position.set(ax * 0.5, y, az * 0.5);
      dummy.rotation.set(0, -theta, Math.PI / 2);
      dummy.updateMatrix();
      rL.setMatrixAt(i, dummy.matrix);

      // Right half complementary base-pair rung
      dummy.position.set(bx * 0.5, y, bz * 0.5);
      dummy.rotation.set(0, -theta, Math.PI / 2);
      dummy.updateMatrix();
      rR.setMatrixAt(i, dummy.matrix);
    }
    mA.instanceMatrix.needsUpdate = true;
    mB.instanceMatrix.needsUpdate = true;
    rL.instanceMatrix.needsUpdate = true;
    rR.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame(() => {
    const t = timeRef.current;
    if (helixRef.current) helixRef.current.rotation.y = evaluateDnaAngle(t);
    if (scanRingRef.current) {
      const u = evaluateDnaScanProgress(t);
      scanRingRef.current.position.y = 0.56 + (u - 0.5) * HELIX_H;
      const mat = scanRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(u * Math.PI) * 0.72;
    }
  });

  return (
    <group
      name="OverviewBiotechnology"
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
          <ringGeometry args={[0.38, 0.43, 36]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Presentation pedestal anchor */}
      <mesh position={[0, 0.032, 0]} material={materials.graphiteDark} castShadow={enableShadows} receiveShadow>
        <cylinderGeometry args={[0.29, 0.33, 0.064, 22]} />
      </mesh>
      <mesh position={[0, 0.068, 0]} material={materials.biotechTeal}>
        <cylinderGeometry args={[0.23, 0.25, 0.012, 22]} />
      </mesh>
      {/* Slim vertical support rod */}
      <mesh position={[0, 0.36, 0]} material={materials.aluminum}>
        <cylinderGeometry args={[0.011, 0.011, 0.62, 8]} />
      </mesh>

      {/* Instanced rotating DNA double helix (4 draw calls total!) */}
      <group ref={helixRef} position={[0, 0.56, 0]}>
        <instancedMesh ref={strandAMesh} args={[undefined, undefined, PAIRS]} material={materials.biotechTeal} castShadow={enableShadows}>
          <sphereGeometry args={[0.038, 10, 8]} />
        </instancedMesh>
        <instancedMesh ref={strandBMesh} args={[undefined, undefined, PAIRS]} material={materials.ivoryMatte} castShadow={enableShadows}>
          <sphereGeometry args={[0.038, 10, 8]} />
        </instancedMesh>
        <instancedMesh ref={rungLMesh} args={[undefined, undefined, PAIRS]} material={materials.biotechBlue}>
          <cylinderGeometry args={[0.014, 0.014, HELIX_R, 8]} />
        </instancedMesh>
        <instancedMesh ref={rungRMesh} args={[undefined, undefined, PAIRS]} material={materials.biotechCoral}>
          <cylinderGeometry args={[0.014, 0.014, HELIX_R, 8]} />
        </instancedMesh>
      </group>

      {/* Subtle molecular highlight scan ring */}
      <mesh ref={scanRingRef} position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.275, 0.292, 30]} />
        <meshBasicMaterial color="#FF9A2E" transparent opacity={0} side={2} depthWrite={false} />
      </mesh>
    </group>
  );
}
