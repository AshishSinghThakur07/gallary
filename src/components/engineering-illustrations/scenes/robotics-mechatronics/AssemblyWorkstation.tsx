import { useEffect, useMemo, useRef } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { ROBOTICS_LAYOUT } from './roboticsConfig';
import type { RoboticsMaterialSet } from './roboticsMaterials';

export interface AssemblyWorkstationProps {
  materials: RoboticsMaterialSet;
  sensorBeamRef: React.RefObject<THREE.Mesh | null>;
  castShadow: boolean;
}

/**
 * Compact subordinate industrial assembly workstation (top strictly y = 0.000).
 * Houses the pickup datum platform, optical pickup targeting line, and
 * precision assembly fixture with sloped corner alignment pins.
 */
export function AssemblyWorkstation({
  materials,
  sensorBeamRef,
  castShadow,
}: AssemblyWorkstationProps) {
  const { workstation, pickup, fixture } = ROBOTICS_LAYOUT;
  const boltRef = useRef<THREE.InstancedMesh>(null);

  const deckGeom = useMemo(
    () =>
      new RoundedBoxGeometry(
        workstation.width,
        workstation.thickness,
        workstation.depth,
        2,
        0.02,
      ),
    [workstation.width, workstation.thickness, workstation.depth],
  );

  const pickupPadGeom = useMemo(
    () => new RoundedBoxGeometry(pickup.padSize, pickup.padHeight, pickup.padSize, 2, 0.012),
    [pickup.padSize, pickup.padHeight],
  );

  const fixturePadGeom = useMemo(
    () => new RoundedBoxGeometry(fixture.padSize, fixture.padHeight, fixture.padSize, 2, 0.012),
    [fixture.padSize, fixture.padHeight],
  );

  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FF8500',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  // 8 mounting bolts around robot flange + workstation corners (1 draw call)
  useEffect(() => {
    const mesh = boltRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const coords: Array<[number, number]> = [
      [-1.32, -0.66],
      [1.16, -0.66],
      [-1.32, 0.66],
      [1.16, 0.66],
      [-0.78 - 0.24, -0.24],
      [-0.78 + 0.24, -0.24],
      [-0.78 - 0.24, 0.24],
      [-0.78 + 0.24, 0.24],
    ];
    coords.forEach(([x, z], i) => {
      dummy.position.set(x, 0.01, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      deckGeom.dispose();
      pickupPadGeom.dispose();
      fixturePadGeom.dispose();
      beamMat.dispose();
    };
  }, [deckGeom, pickupPadGeom, fixturePadGeom, beamMat]);

  const cornerOffsets: Array<[number, number]> = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];

  return (
    <group name="AssemblyWorkstation">
      {/* Main machined graphite-steel workstation deck (top y = 0.000) */}
      <mesh
        geometry={deckGeom}
        material={materials.workstationDeck}
        position={[workstation.center[0], -workstation.thickness * 0.5, workstation.center[2]]}
        castShadow={castShadow}
        receiveShadow
      />

      {/* Restrained perimeter brushed aluminum edge rail */}
      <mesh
        material={materials.aluminum}
        position={[workstation.center[0], -0.02, workstation.center[2] + workstation.depth * 0.5 + 0.004]}
      >
        <boxGeometry args={[workstation.width * 0.96, 0.018, 0.008]} />
      </mesh>
      <mesh
        material={materials.aluminum}
        position={[workstation.center[0], -0.02, workstation.center[2] - workstation.depth * 0.5 - 0.004]}
      >
        <boxGeometry args={[workstation.width * 0.96, 0.018, 0.008]} />
      </mesh>

      {/* Surface routing guide slot linking pickup -> fixture */}
      <mesh
        material={materials.housingDark}
        position={[0.52, 0.002, 0.01]}
      >
        <boxGeometry args={[0.12, 0.004, 0.56]} />
      </mesh>

      {/* 8 instanced hex mounting bolts */}
      <instancedMesh
        ref={boltRef}
        args={[undefined, undefined, 8]}
        material={materials.steel}
      >
        <cylinderGeometry args={[0.022, 0.022, 0.02, 6]} />
      </instancedMesh>

      {/* === PICKUP COMPONENT PLATFORM === */}
      <group position={[pickup.center[0], 0, pickup.center[2]]}>
        <mesh
          geometry={pickupPadGeom}
          material={materials.fixturePlate}
          position={[0, pickup.padHeight * 0.5, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Recessed center locator plate */}
        <mesh material={materials.steel} position={[0, pickup.padHeight + 0.001, 0]}>
          <boxGeometry args={[0.2, 0.002, 0.2]} />
        </mesh>
        {/* 4 chamfered corner alignment guides */}
        {cornerOffsets.map(([cx, cz], i) => (
          <mesh
            key={`pg-${i}`}
            material={materials.housingDark}
            position={[cx * 0.115, pickup.padHeight + 0.018, cz * 0.115]}
          >
            <boxGeometry args={[0.036, 0.036, 0.036]} />
          </mesh>
        ))}
        {/* Optical proximity sensor turret + subtle vertical targeting line */}
        <mesh material={materials.housingGraphite} position={[0.17, pickup.padHeight + 0.04, 0.17]}>
          <cylinderGeometry args={[0.018, 0.022, 0.08, 12]} />
        </mesh>
        <mesh material={materials.sensorLed} position={[0.17, pickup.padHeight + 0.084, 0.17]}>
          <cylinderGeometry args={[0.014, 0.014, 0.01, 12]} />
        </mesh>
        <mesh
          ref={sensorBeamRef}
          material={beamMat}
          position={[0, pickup.padHeight + 0.19, 0]}
          renderOrder={3}
        >
          <cylinderGeometry args={[0.004, 0.004, 0.34, 8]} />
        </mesh>
      </group>

      {/* === COMPACT INDUSTRIAL FEED CONVEYOR (feeds pickup edge cleanly) === */}
      <group name="FeedConveyor" position={[1.05, 0, pickup.center[2]]}>
        {/* Aluminum side frame rails */}
        {[-0.145, 0.145].map((rz, i) => (
          <mesh key={`rail-${i}`} material={materials.aluminum} position={[0, 0.036, rz]} castShadow={castShadow}>
            <boxGeometry args={[0.58, 0.056, 0.024]} />
          </mesh>
        ))}
        {/* Matte rubber conveyor belt */}
        <mesh material={materials.cableRubber} position={[0, 0.044, 0]} receiveShadow>
          <boxGeometry args={[0.54, 0.026, 0.264]} />
        </mesh>
        {/* Subtle belt indexing cleats */}
        {[-0.18, -0.06, 0.06, 0.18].map((cx, i) => (
          <mesh key={`cl-${i}`} material={materials.housingGraphite} position={[cx, 0.059, 0]}>
            <boxGeometry args={[0.014, 0.006, 0.24]} />
          </mesh>
        ))}
        {/* Twin cylindrical end drive rollers */}
        {[-0.27, 0.27].map((rx, i) => (
          <mesh key={`rol-${i}`} material={materials.steel} position={[rx, 0.036, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.3, 12]} />
          </mesh>
        ))}
        {/* Compact side drive motor enclosure */}
        <mesh material={materials.housingGraphite} position={[0.22, 0.042, 0.195]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.034, 0.034, 0.08, 12]} />
        </mesh>
      </group>

      {/* === PRECISION ASSEMBLY FIXTURE === */}
      <group position={[fixture.center[0], 0, fixture.center[2]]}>
        <mesh
          geometry={fixturePadGeom}
          material={materials.fixturePlate}
          position={[0, fixture.padHeight * 0.5, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Recessed brass-rimmed datum pocket framing placed workpiece */}
        <mesh material={materials.housingDark} position={[0, fixture.padHeight + 0.001, 0]}>
          <boxGeometry args={[0.24, 0.004, 0.24]} />
        </mesh>
        {/* 4 sloped brass precision datum locating pins */}
        {cornerOffsets.map(([cx, cz], i) => (
          <mesh
            key={`fg-${i}`}
            material={materials.alignmentBrass}
            position={[cx * 0.125, fixture.padHeight + 0.022, cz * 0.125]}
          >
            <cylinderGeometry args={[0.014, 0.024, 0.044, 10]} />
          </mesh>
        ))}
        {/* Restrained completion verification indicator bar along fixture front edge */}
        <mesh
          material={materials.fixtureLed}
          position={[0, fixture.padHeight * 0.58, fixture.padSize * 0.5 + 0.004]}
        >
          <boxGeometry args={[0.24, 0.018, 0.008]} />
        </mesh>
      </group>
    </group>
  );
}
