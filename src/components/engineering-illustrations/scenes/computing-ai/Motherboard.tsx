import { useEffect, useMemo, useRef } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { COMPUTING_LAYOUT } from './computingConfig';
import type { ComputingMaterialSet } from './computingMaterials';

export interface MotherboardProps {
  materials: ComputingMaterialSet;
  useDetailedSmd: boolean;
  clampLeftRef: React.RefObject<THREE.Group | null>;
  clampRightRef: React.RefObject<THREE.Group | null>;
  memBarMat0Ref: React.RefObject<THREE.MeshStandardMaterial | null>;
  memBarMat1Ref: React.RefObject<THREE.MeshStandardMaterial | null>;
  socketLedMatRef: React.RefObject<THREE.MeshStandardMaterial | null>;
  castShadow: boolean;
}

/**
 * Detailed unbranded motherboard PCB assembly centered at (0, 0, 0) with top
 * surface strictly at y = 0.000. Uses InstancedMesh for LGA socket pins,
 * VRM chokes/capacitors, and SMD passives to minimize draw calls.
 */
export function Motherboard({
  materials,
  useDetailedSmd,
  clampLeftRef,
  clampRightRef,
  memBarMat0Ref,
  memBarMat1Ref,
  socketLedMatRef,
  castShadow,
}: MotherboardProps) {
  const { pcb, socket, memorySlots, vrmLeft, vrmRear, chipset, pcie, atxPower, ioBlock } =
    COMPUTING_LAYOUT;

  const pinMeshRef = useRef<THREE.InstancedMesh>(null);
  const smdMeshRef = useRef<THREE.InstancedMesh>(null);

  const pcbGeom = useMemo(
    () => new RoundedBoxGeometry(pcb.width, pcb.thickness, pcb.depth, 3, 0.018),
    [pcb.width, pcb.thickness, pcb.depth],
  );
  const ioGeom = useMemo(
    () => new RoundedBoxGeometry(ioBlock.width, ioBlock.height, ioBlock.depth, 2, 0.025),
    [ioBlock.width, ioBlock.height, ioBlock.depth],
  );
  const chipsetGeom = useMemo(
    () => new RoundedBoxGeometry(chipset.width, chipset.height, chipset.depth, 2, 0.015),
    [chipset.width, chipset.height, chipset.depth],
  );

  // Clone emissive materials that animate independently (DIMM 2 & 4 spines + socket lock LED)
  const memBar0Mat = useMemo(() => materials.memoryBar.clone(), [materials.memoryBar]);
  const memBar1Mat = useMemo(() => materials.memoryBar.clone(), [materials.memoryBar]);
  const socketLedMat = useMemo(
    () => materials.socketIndicator.clone(),
    [materials.socketIndicator],
  );

  useEffect(() => {
    memBarMat0Ref.current = memBar0Mat;
    memBarMat1Ref.current = memBar1Mat;
    socketLedMatRef.current = socketLedMat;
    return () => {
      memBar0Mat.dispose();
      memBar1Mat.dispose();
      socketLedMat.dispose();
      pcbGeom.dispose();
      ioGeom.dispose();
      chipsetGeom.dispose();
    };
  }, [
    memBar0Mat,
    memBar1Mat,
    socketLedMat,
    memBarMat0Ref,
    memBarMat1Ref,
    socketLedMatRef,
    pcbGeom,
    ioGeom,
    chipsetGeom,
  ]);

  // 144 instanced LGA contact pins inside the recessed socket bed (1 draw call)
  const pinCount = 12 * 12;
  useEffect(() => {
    const mesh = pinMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const span = 0.88;
    const step = span / 11;
    let idx = 0;
    for (let r = 0; r < 12; r++) {
      for (let c = 0; c < 12; c++) {
        dummy.position.set(
          -span * 0.5 + c * step,
          0.029,
          -span * 0.5 + r * step,
        );
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Deterministic organized SMD passive component field in clear PCB channels
  const smdPositions = useMemo<Array<[number, number, number]>>(() => {
    const pts: Array<[number, number, number]> = [];
    // Channel between socket and DIMM slots
    for (let i = 0; i < 12; i++) {
      pts.push([0.55, 0.009, -0.52 + i * 0.095]);
    }
    // Lower front micro-decoupling line beside PCIe
    for (let i = 0; i < 14; i++) {
      pts.push([-1.45 + i * 0.125, 0.009, 0.8]);
    }
    // Right edge signal conditioning row below ATX
    for (let i = 0; i < 6; i++) {
      pts.push([1.68, 0.009, 0.62 + i * 0.095]);
    }
    // Small row beneath chipset
    for (let i = 0; i < 8; i++) {
      pts.push([0.56 + i * 0.115, 0.009, 1.29]);
    }
    // Upper right channel behind memory slots
    for (let i = 0; i < 8; i++) {
      pts.push([0.74 + i * 0.11, 0.009, -0.82]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const mesh = smdMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    smdPositions.forEach((p, idx) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, idx % 3 === 0 ? Math.PI / 2 : 0, 0);
      dummy.scale.set(1, idx % 4 === 0 ? 1.5 : 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [smdPositions]);

  // Precomputed VRM bank transforms
  const leftVrmItems = useMemo(
    () =>
      Array.from({ length: vrmLeft.count }, (_, i) => ({
        z: vrmLeft.zStart + i * vrmLeft.zStep,
      })),
    [vrmLeft.count, vrmLeft.zStart, vrmLeft.zStep],
  );
  const rearVrmItems = useMemo(
    () =>
      Array.from({ length: vrmRear.count }, (_, i) => ({
        x: vrmRear.xStart + i * vrmRear.xStep,
      })),
    [vrmRear.count, vrmRear.xStart, vrmRear.xStep],
  );

  const standoffs: Array<[number, number]> = [
    [-pcb.width * 0.455, -pcb.depth * 0.44],
    [pcb.width * 0.455, -pcb.depth * 0.44],
    [-pcb.width * 0.455, pcb.depth * 0.44],
    [pcb.width * 0.455, pcb.depth * 0.44],
  ];

  const halfOuter = socket.outerSize * 0.5;
  const wallThick = (socket.outerSize - socket.cavitySize) * 0.5;
  const wallCenter = socket.cavitySize * 0.5 + wallThick * 0.5;

  return (
    <group name="ComputingMotherboard">
      {/* Main PCB board substrate — top strictly at y = 0.000 */}
      <mesh
        geometry={pcbGeom}
        material={materials.pcbBody}
        position={[0, -pcb.thickness * 0.5, 0]}
        castShadow={castShadow}
        receiveShadow
      />

      {/* Copper inner-layer PCB edge seam */}
      <mesh
        material={materials.pcbEdgeCopper}
        position={[0, -pcb.thickness * 0.5, 0]}
      >
        <boxGeometry args={[pcb.width + 0.006, 0.007, pcb.depth + 0.006]} />
      </mesh>

      {/* Four brushed aluminum corner mounting standoffs resting down to studio floor */}
      {standoffs.map(([sx, sz], i) => (
        <group key={i} position={[sx, 0, sz]}>
          <mesh material={materials.socketMetal} position={[0, -0.092, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.026, 16]} />
          </mesh>
          <mesh
            material={materials.goldPin}
            position={[0, 0.003, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.028, 0.056, 20]} />
          </mesh>
          <mesh material={materials.socketMetal} position={[0, 0.011, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.02, 12]} />
          </mesh>
        </group>
      ))}

      {/* === CPU SOCKET ASSEMBLY === */}
      <group name="CpuSocket" position={[socket.center[0], 0, socket.center[2]]}>
        {/* Recessed LGA pin bed floor (substrate underside rests at y = 0.035) */}
        <mesh material={materials.socketHousing} position={[0, 0.012, 0]} receiveShadow>
          <boxGeometry args={[socket.outerSize, 0.024, socket.outerSize]} />
        </mesh>

        {/* 4 perimeter housing walls framing the 1.08×1.08 recessed cavity */}
        <mesh material={materials.socketHousing} position={[0, socket.outerHeight * 0.5, -wallCenter]} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[socket.outerSize, socket.outerHeight, wallThick]} />
        </mesh>
        <mesh material={materials.socketHousing} position={[0, socket.outerHeight * 0.5, wallCenter]} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[socket.outerSize, socket.outerHeight, wallThick]} />
        </mesh>
        <mesh material={materials.socketHousing} position={[-wallCenter, socket.outerHeight * 0.5, 0]} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[wallThick, socket.outerHeight, socket.cavitySize]} />
        </mesh>
        <mesh material={materials.socketHousing} position={[wallCenter, socket.outerHeight * 0.5, 0]} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[wallThick, socket.outerHeight, socket.cavitySize]} />
        </mesh>

        {/* Brushed steel retention bezel trim around outer frame */}
        <mesh material={materials.socketMetal} position={[0, socket.outerHeight + 0.002, -halfOuter + 0.025]}>
          <boxGeometry args={[socket.outerSize * 0.96, 0.006, 0.038]} />
        </mesh>
        <mesh material={materials.socketMetal} position={[0, socket.outerHeight + 0.002, halfOuter - 0.025]}>
          <boxGeometry args={[socket.outerSize * 0.96, 0.006, 0.038]} />
        </mesh>

        {/* 144 instanced gold LGA contact pins */}
        <instancedMesh
          ref={pinMeshRef}
          args={[undefined, undefined, pinCount]}
          material={materials.goldPin}
        >
          <boxGeometry args={[0.024, 0.014, 0.024]} />
        </instancedMesh>

        {/* Hinged Left Retention Clamp Arm — swings outward (+Z-axis rot) clear during insertion */}
        <group
          ref={clampLeftRef}
          position={[-halfOuter + 0.02, socket.outerHeight + 0.012, 0]}
        >
          {/* Pivot hinge barrel */}
          <mesh material={materials.socketMetal} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.42, 10]} />
          </mesh>
          {/* Clamping arm reaching over CPU wing when closed (angle = 0) */}
          <mesh
            material={materials.socketMetal}
            position={[0.075, 0.041, 0]}
            castShadow={castShadow}
          >
            <boxGeometry args={[0.16, 0.014, 0.36]} />
          </mesh>
          {/* Locking contact pad sitting 0.001 clear above seated IHS flange wing */}
          <mesh material={materials.graphiteDark} position={[0.135, 0.032, 0]}>
            <boxGeometry args={[0.036, 0.008, 0.28]} />
          </mesh>
        </group>

        {/* Hinged Right Retention Clamp Arm */}
        <group
          ref={clampRightRef}
          position={[halfOuter - 0.02, socket.outerHeight + 0.012, 0]}
        >
          <mesh material={materials.socketMetal} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.42, 10]} />
          </mesh>
          <mesh
            material={materials.socketMetal}
            position={[-0.075, 0.041, 0]}
            castShadow={castShadow}
          >
            <boxGeometry args={[0.16, 0.014, 0.36]} />
          </mesh>
          <mesh material={materials.graphiteDark} position={[-0.135, 0.032, 0]}>
            <boxGeometry args={[0.036, 0.008, 0.28]} />
          </mesh>
        </group>

        {/* Socket retention orange lock indicator LED on front-right corner */}
        <mesh
          material={socketLedMat}
          position={[halfOuter - 0.08, socket.outerHeight + 0.01, halfOuter - 0.07]}
        >
          <boxGeometry args={[0.07, 0.014, 0.03]} />
        </mesh>

        {/* Gold Pin-1 alignment marker & side retention latch lever bar */}
        <mesh
          material={materials.goldPin}
          position={[-halfOuter + 0.085, socket.outerHeight + 0.012, halfOuter - 0.085]}
          rotation={[0, Math.PI / 4, 0]}
        >
          <cylinderGeometry args={[0.024, 0.024, 0.01, 3]} />
        </mesh>
        <mesh
          material={materials.socketMetal}
          position={[halfOuter + 0.045, socket.outerHeight * 0.62, 0.04]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.011, 0.011, socket.outerSize * 0.78, 8]} />
        </mesh>
        <mesh
          material={materials.graphiteDark}
          position={[halfOuter + 0.055, socket.outerHeight * 0.62, socket.outerSize * 0.44]}
        >
          <boxGeometry args={[0.045, 0.022, 0.065]} />
        </mesh>
      </group>

      {/* === 4 DDR5 MEMORY SLOTS + 2 POPULATED UNBRANDED MODULES === */}
      <group name="MemorySlots">
        {memorySlots.xPositions.map((mx, idx) => {
          const isPopulated = memorySlots.populatedIndices.includes(idx);
          const popOrder = memorySlots.populatedIndices.indexOf(idx);
          return (
            <group key={mx} position={[mx, 0, memorySlots.centerZ]}>
              {/* Slot base rail */}
              <mesh
                material={materials.socketHousing}
                position={[0, 0.038, 0]}
                castShadow={castShadow}
                receiveShadow
              >
                <boxGeometry args={[memorySlots.width, 0.076, memorySlots.length]} />
              </mesh>
              {/* End latches */}
              <mesh material={materials.socketMetal} position={[0, 0.056, -memorySlots.length * 0.52]}>
                <boxGeometry args={[memorySlots.width * 1.12, 0.08, 0.04]} />
              </mesh>
              <mesh material={materials.socketMetal} position={[0, 0.056, memorySlots.length * 0.52]}>
                <boxGeometry args={[memorySlots.width * 1.12, 0.08, 0.04]} />
              </mesh>
              {/* Contact pin strip inside empty slots */}
              {!isPopulated && (
                <mesh material={materials.goldPin} position={[0, 0.078, 0]}>
                  <boxGeometry args={[0.022, 0.008, memorySlots.length * 0.88]} />
                </mesh>
              )}
              {/* Populated sleek aluminum-graphite memory module */}
              {isPopulated && (
                <group position={[0, 0.145, 0]}>
                  <mesh
                    material={materials.memoryBody}
                    castShadow={castShadow}
                    receiveShadow
                  >
                    <boxGeometry args={[0.068, 0.18, memorySlots.length * 0.94]} />
                  </mesh>
                  {/* Brushed side chamfer strips */}
                  <mesh material={materials.heatsinkAluminum} position={[-0.036, 0.02, 0]}>
                    <boxGeometry args={[0.006, 0.1, memorySlots.length * 0.86]} />
                  </mesh>
                  {/* Thin orange activation indicator spine */}
                  <mesh
                    material={popOrder === 0 ? memBar0Mat : memBar1Mat}
                    position={[0, 0.094, 0]}
                  >
                    <boxGeometry args={[0.034, 0.014, memorySlots.length * 0.82]} />
                  </mesh>
                </group>
              )}
            </group>
          );
        })}
      </group>

      {/* === LEFT VRM POWER DELIVERY BANK === */}
      <group name="VrmLeft">
        {leftVrmItems.map((item, idx) => (
          <group key={idx} position={[vrmLeft.x, 0, item.z]}>
            {/* Ferrite power choke */}
            <mesh
              material={materials.chokeBody}
              position={[0.09, 0.046, 0]}
              castShadow={castShadow}
              receiveShadow
            >
              <boxGeometry args={[0.13, 0.092, 0.125]} />
            </mesh>
            {/* Solid-state aluminum capacitor */}
            <mesh
              material={materials.capacitorCan}
              position={[-0.06, 0.055, 0]}
              castShadow={castShadow}
            >
              <cylinderGeometry args={[0.042, 0.042, 0.11, 14]} />
            </mesh>
            {/* Low-profile MOSFET stage */}
            <mesh material={materials.socketHousing} position={[0.21, 0.016, 0]}>
              <boxGeometry args={[0.062, 0.032, 0.09]} />
            </mesh>
          </group>
        ))}
        {/* Sleek finned brushed-aluminum VRM heatsink block (low profile) */}
        <group position={[-1.58, 0.0, 0.08]}>
          <mesh
            material={materials.heatsinkAluminum}
            position={[0, 0.12, 0]}
            castShadow={castShadow}
            receiveShadow
          >
            <boxGeometry args={[0.24, 0.24, 1.12]} />
          </mesh>
          {[-0.07, 0, 0.07].map((fx) => (
            <mesh key={fx} material={materials.socketMetal} position={[fx, 0.245, 0]}>
              <boxGeometry args={[0.022, 0.036, 1.06]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === REAR VRM BANK + FINNED HEATSINK === */}
      <group name="VrmRear">
        {rearVrmItems.map((item, idx) => (
          <group key={idx} position={[item.x, 0, vrmRear.z]}>
            <mesh
              material={materials.chokeBody}
              position={[0, 0.046, 0.1]}
              castShadow={castShadow}
              receiveShadow
            >
              <boxGeometry args={[0.135, 0.092, 0.13]} />
            </mesh>
            <mesh
              material={materials.capacitorCan}
              position={[0, 0.055, -0.06]}
              castShadow={castShadow}
            >
              <cylinderGeometry args={[0.042, 0.042, 0.11, 14]} />
            </mesh>
          </group>
        ))}
        <mesh
          material={materials.heatsinkAluminum}
          position={[-0.22, 0.1, -1.24]}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={[1.38, 0.2, 0.22]} />
        </mesh>
      </group>

      {/* === REAR I/O CONNECTOR SHELL (unbranded machined aluminum) === */}
      <mesh
        geometry={ioGeom}
        material={materials.heatsinkAluminum}
        position={[ioBlock.center[0], ioBlock.height * 0.5, ioBlock.center[2]]}
        castShadow={castShadow}
        receiveShadow
      />
      <mesh
        material={materials.graphiteDark}
        position={[ioBlock.center[0], ioBlock.height - 0.015, ioBlock.center[2] + 0.01]}
      >
        <boxGeometry args={[ioBlock.width * 0.88, 0.032, ioBlock.depth * 0.86]} />
      </mesh>

      {/* === CHIPSET / M.2 HEATSINK PLATE === */}
      <group position={[chipset.center[0], 0, chipset.center[2]]}>
        <mesh
          geometry={chipsetGeom}
          material={materials.chipsetPlate}
          position={[0, chipset.height * 0.5, 0]}
          castShadow={castShadow}
          receiveShadow
        />
        {/* Subtle machined aluminum accent groove */}
        <mesh material={materials.socketMetal} position={[0, chipset.height + 0.002, -0.1]}>
          <boxGeometry args={[chipset.width * 0.82, 0.006, 0.022]} />
        </mesh>
        <mesh material={materials.pcbEdgeCopper} position={[0, chipset.height + 0.002, 0.11]}>
          <boxGeometry args={[chipset.width * 0.5, 0.005, 0.014]} />
        </mesh>
      </group>

      {/* === SHIELDED PCIe EXPANSION SLOT === */}
      <group position={[pcie.center[0], 0, pcie.center[2]]}>
        <mesh
          material={materials.socketMetal}
          position={[0, pcie.height * 0.5, 0]}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={[pcie.length, pcie.height, pcie.width]} />
        </mesh>
        <mesh material={materials.socketHousing} position={[0, pcie.height + 0.002, 0]}>
          <boxGeometry args={[pcie.length * 0.94, 0.008, 0.055]} />
        </mesh>
        <mesh material={materials.goldPin} position={[0, pcie.height + 0.004, 0]}>
          <boxGeometry args={[pcie.length * 0.88, 0.006, 0.014]} />
        </mesh>
      </group>

      {/* === 24-PIN ATX POWER HEADER === */}
      <group position={[atxPower.center[0], 0, atxPower.center[2]]}>
        <mesh
          material={materials.socketHousing}
          position={[0, atxPower.height * 0.5, 0]}
          castShadow={castShadow}
          receiveShadow
        >
          <boxGeometry args={[atxPower.width, atxPower.height, atxPower.depth]} />
        </mesh>
        <mesh material={materials.goldPin} position={[0, atxPower.height + 0.002, 0]}>
          <boxGeometry args={[0.075, 0.008, atxPower.depth * 0.88]} />
        </mesh>
      </group>

      {/* === SMALL SYSTEM IC (BIOS / Controller QFN chip) === */}
      <group position={[0.38, 0, 0.98]}>
        <mesh material={materials.socketHousing} position={[0, 0.016, 0]}>
          <boxGeometry args={[0.2, 0.032, 0.2]} />
        </mesh>
        <mesh material={materials.socketMetal} position={[0, 0.034, 0]}>
          <boxGeometry args={[0.08, 0.004, 0.08]} />
        </mesh>
      </group>

      {/* === INSTANCED ORGANIZED SMD PASSIVES (HIGH / BALANCED) === */}
      {useDetailedSmd && (
        <instancedMesh
          ref={smdMeshRef}
          args={[undefined, undefined, smdPositions.length]}
          material={materials.capacitorCan}
        >
          <boxGeometry args={[0.044, 0.018, 0.026]} />
        </instancedMesh>
      )}
    </group>
  );
}
