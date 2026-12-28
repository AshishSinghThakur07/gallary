import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { COMPUTING_LAYOUT } from './computingConfig';
import type { ComputingMaterialSet } from './computingMaterials';

export interface ProcessorAssemblyProps {
  materials: ComputingMaterialSet;
  substrateRef: React.RefObject<THREE.Group | null>;
  dieRef: React.RefObject<THREE.Group | null>;
  ihsRef: React.RefObject<THREE.Group | null>;
  dieMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
  ihsSeamMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
  castShadow: boolean;
}

/**
 * Three-layer coaxial processor assembly centered over the motherboard socket:
 *   1. Multi-layer organic substrate with underside copper/gold LGA pads
 *   2. Conceptual semiconductor die with silicon core tiles & L3 bus
 *   3. Machined brushed-aluminum stepped Integrated Heat Spreader (IHS)
 */
export function ProcessorAssembly({
  materials,
  substrateRef,
  dieRef,
  ihsRef,
  dieMatRef,
  ihsSeamMatRef,
  castShadow,
}: ProcessorAssemblyProps) {
  const { socket, processor } = COMPUTING_LAYOUT;

  const substrateGeom = useMemo(
    () =>
      new RoundedBoxGeometry(
        processor.substrateSize,
        processor.substrateHeight,
        processor.substrateSize,
        2,
        0.008,
      ),
    [processor.substrateSize, processor.substrateHeight],
  );

  const dieGeom = useMemo(
    () =>
      new RoundedBoxGeometry(
        processor.dieWidth,
        processor.dieHeight,
        processor.dieDepth,
        2,
        0.005,
      ),
    [processor.dieWidth, processor.dieHeight, processor.dieDepth],
  );

  const ihsSkirtGeom = useMemo(
    () => new RoundedBoxGeometry(processor.ihsSkirtSize, 0.032, processor.ihsSkirtSize, 2, 0.008),
    [processor.ihsSkirtSize],
  );

  const ihsTopGeom = useMemo(
    () => new RoundedBoxGeometry(processor.ihsTopSize, 0.036, processor.ihsTopSize, 3, 0.012),
    [processor.ihsTopSize],
  );

  // Per-instance emissive materials animated directly in useFrame
  const dieMat = useMemo(() => materials.dieSilicon.clone(), [materials.dieSilicon]);
  const ihsSeamMat = useMemo(() => materials.ihsSeamGlow.clone(), [materials.ihsSeamGlow]);

  useEffect(() => {
    dieMatRef.current = dieMat;
    ihsSeamMatRef.current = ihsSeamMat;
    return () => {
      dieMat.dispose();
      ihsSeamMat.dispose();
      substrateGeom.dispose();
      dieGeom.dispose();
      ihsSkirtGeom.dispose();
      ihsTopGeom.dispose();
    };
  }, [
    dieMat,
    ihsSeamMat,
    dieMatRef,
    ihsSeamMatRef,
    substrateGeom,
    dieGeom,
    ihsSkirtGeom,
    ihsTopGeom,
  ]);

  // Perimeter decoupling micro-capacitor positions on substrate top
  const capOffsets: Array<[number, number]> = useMemo(
    () => [
      [-0.36, -0.4], [-0.24, -0.4], [-0.12, -0.4], [0, -0.4], [0.12, -0.4], [0.24, -0.4], [0.36, -0.4],
      [-0.36, 0.4], [-0.24, 0.4], [-0.12, 0.4], [0, 0.4], [0.12, 0.4], [0.24, 0.4], [0.36, 0.4],
    ],
    [],
  );

  return (
    <group
      name="ProcessorPackageAssembly"
      position={[socket.center[0], 0, socket.center[2]]}
    >
      {/* 1. PROCESSOR SUBSTRATE (origin at underside y = 0.000) */}
      <group
        ref={substrateRef}
        name="ProcessorSubstrate"
        position={[0, processor.explodedSubstrateY, 0]}
      >
        <mesh
          geometry={substrateGeom}
          material={materials.substrate}
          position={[0, processor.substrateHeight * 0.5, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Underside gold LGA contact pad matrix plate */}
        <mesh
          material={materials.goldPin}
          position={[0, -0.001, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[processor.substrateSize * 0.88, processor.substrateSize * 0.88]} />
        </mesh>
        {/* Copper inner-edge laminate trace seam */}
        <mesh material={materials.pcbEdgeCopper} position={[0, processor.substrateHeight * 0.5, 0]}>
          <boxGeometry args={[processor.substrateSize + 0.004, 0.006, processor.substrateSize + 0.004]} />
        </mesh>
        {/* Left & Right socket clamping ears */}
        <mesh material={materials.pcbEdgeCopper} position={[-processor.substrateSize * 0.5 - 0.012, processor.substrateHeight * 0.42, 0]}>
          <boxGeometry args={[0.028, 0.022, 0.3]} />
        </mesh>
        <mesh material={materials.pcbEdgeCopper} position={[processor.substrateSize * 0.5 + 0.012, processor.substrateHeight * 0.42, 0]}>
          <boxGeometry args={[0.028, 0.022, 0.3]} />
        </mesh>
        {/* Perimeter substrate micro-capacitors */}
        {capOffsets.map(([cx, cz], i) => (
          <mesh key={i} material={materials.capacitorCan} position={[cx, processor.substrateHeight + 0.006, cz]}>
            <boxGeometry args={[0.044, 0.012, 0.022]} />
          </mesh>
        ))}
        {/* Companion small I/O chiplet fixed onto substrate */}
        <mesh
          material={materials.chokeBody}
          position={[0.37, processor.substrateHeight + 0.011, 0]}
        >
          <boxGeometry args={[0.09, 0.022, 0.24]} />
        </mesh>
        {/* Gold Pin-1 chamfer alignment triangle on front-left substrate corner */}
        <mesh
          material={materials.goldPin}
          position={[-processor.substrateSize * 0.42, processor.substrateHeight + 0.004, processor.substrateSize * 0.42]}
          rotation={[0, Math.PI / 4, 0]}
        >
          <cylinderGeometry args={[0.028, 0.028, 0.006, 3]} />
        </mesh>
      </group>

      {/* 2. SEMICONDUCTOR DIE (origin at underside y = 0.000) */}
      <group
        ref={dieRef}
        name="SemiconductorDie"
        position={[0, processor.explodedDieY, 0]}
      >
        {/* Micro-bump copper interposer base ring */}
        <mesh material={materials.pcbEdgeCopper} position={[0, 0.003, 0]}>
          <boxGeometry args={[processor.dieWidth + 0.04, 0.006, processor.dieDepth + 0.04]} />
        </mesh>
        {/* Main conceptual silicon die body */}
        <mesh
          geometry={dieGeom}
          material={dieMat}
          position={[0, processor.dieHeight * 0.5 + 0.002, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Clean stepped specular silicon top plate receiving PBR die map */}
        <mesh
          material={dieMat}
          position={[0, processor.dieHeight + 0.003, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[processor.dieWidth * 0.94, processor.dieDepth * 0.94]} />
        </mesh>
      </group>

      {/* 3. INTEGRATED HEAT SPREADER — IHS (origin at underside y = 0.000) */}
      <group
        ref={ihsRef}
        name="IntegratedHeatSpreader"
        position={[0, processor.explodedIhsY, 0]}
      >
        {/* Stepped base rim skirt */}
        <mesh
          geometry={ihsSkirtGeom}
          material={materials.ihsEdge}
          position={[0, 0.016, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Subtle thermal perimeter channel lighting up once active */}
        <mesh material={ihsSeamMat} position={[0, 0.031, 0]}>
          <boxGeometry args={[processor.ihsTopSize + 0.024, 0.006, processor.ihsTopSize + 0.024]} />
        </mesh>
        {/* Upper brushed aluminum stepped lid */}
        <mesh
          geometry={ihsTopGeom}
          material={materials.ihsAluminum}
          position={[0, 0.046, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Laser-etched brushed aluminum top plate receiving crisp texture */}
        <mesh
          material={materials.ihsAluminum}
          position={[0, 0.0645, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[processor.ihsTopSize * 0.92, processor.ihsTopSize * 0.92]} />
        </mesh>
        {/* Side flange clamping wings matching socket retention arms */}
        <mesh
          material={materials.ihsEdge}
          position={[-processor.ihsSkirtSize * 0.5 - 0.032, 0.013, 0]}
          castShadow={castShadow}
        >
          <boxGeometry args={[0.072, 0.022, 0.28]} />
        </mesh>
        <mesh
          material={materials.ihsEdge}
          position={[processor.ihsSkirtSize * 0.5 + 0.032, 0.013, 0]}
          castShadow={castShadow}
        >
          <boxGeometry args={[0.072, 0.022, 0.28]} />
        </mesh>
      </group>
    </group>
  );
}
