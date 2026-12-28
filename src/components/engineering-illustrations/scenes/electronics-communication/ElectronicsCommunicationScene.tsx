import { useEffect, useMemo, useRef } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { IllustrationCameraRig } from '../../camera/IllustrationCameraRig';
import type { IllustrationQualityProfile } from '../../config/qualityConfig';
import type { IllustrationController } from '../../controller/illustrationController';
import { StudioEnvironment } from '../../shared/StudioEnvironment';
import { StudioLighting } from '../../shared/StudioLighting';
import type { IllustrationCameraPose } from '../../types/illustration.types';
import { ELECTRONICS_CAMERA_RIG, ELECTRONICS_LAYOUT } from './electronicsConfig';
import { createElectronicsMaterials } from './electronicsMaterials';
import { createElectronicsTextures } from './electronicsTextures';
import {
  evaluateElectronicsTimeline,
  type ElectronicsFrameState,
} from './electronicsTimeline';
import { ElectronicsTraces } from './ElectronicsTraces';
import { WirelessWavefronts } from './WirelessWavefronts';

export interface ElectronicsCommunicationSceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

/**
 * Isolated IA-04 Electronics & Communication illustration:
 * Muted-emerald TX embedded development board + secondary RX receiver board
 * + copper signal-path pulses + conceptual directional wireless wavefronts.
 * Distinct silhouette & color narrative from Computing & AI.
 */
export function ElectronicsCommunicationScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: ElectronicsCommunicationSceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= ELECTRONICS_CAMERA_RIG.minAspectForDesktop;

  const textures = useMemo(
    () => createElectronicsTextures(profile.textureScale, profile.useAnisotropy),
    [profile.textureScale, profile.useAnisotropy],
  );
  const materials = useMemo(() => createElectronicsMaterials(textures), [textures]);
  const materialsRef = useRef(materials);

  const geometries = useMemo(() => {
    const { txBoard, rxBoard } = ELECTRONICS_LAYOUT;
    return {
      txPcbGeom: new RoundedBoxGeometry(txBoard.width, txBoard.thickness, txBoard.depth, 3, 0.02),
      rxPcbGeom: new RoundedBoxGeometry(rxBoard.width, rxBoard.thickness, rxBoard.depth, 3, 0.018),
      rfShieldGeom: new RoundedBoxGeometry(0.56, 0.095, 0.54, 2, 0.015),
      scopeBodyGeom: new RoundedBoxGeometry(0.76, 0.42, 0.28, 2, 0.02),
    };
  }, []);

  // Lightweight procedural oscilloscope display texture (illustrative sine wave, zero fake values)
  const scopeDisplay = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 144;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (phase: number) => {
      if (!ctx) return;
      ctx.fillStyle = '#0F1B2B';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Subtle graticule grid
      ctx.strokeStyle = 'rgba(130, 175, 200, 0.18)';
      ctx.lineWidth = 1;
      for (let gx = 32; gx < canvas.width; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
      }
      for (let gy = 24; gy < canvas.height; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(canvas.width, gy);
        ctx.stroke();
      }
      // Illustrative orange signal waveform
      ctx.strokeStyle = '#FF9A2E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += 2) {
        const u = x / canvas.width;
        const y = 72 + Math.sin(u * Math.PI * 6 + phase) * 34 * (0.72 + 0.28 * Math.sin(phase * 0.5));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      tex.needsUpdate = true;
    };
    draw(0);
    return { canvas, tex, draw };
  }, []);

  useEffect(() => {
    materialsRef.current = materials;
    return () => {
      materials.dispose();
      textures.dispose();
      scopeDisplay?.tex.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [materials, textures, geometries, scopeDisplay]);

  const mcuGroupRef = useRef<THREE.Group>(null);
  const passivesGroupRef = useRef<THREE.Group>(null);
  const rfGroupRef = useRef<THREE.Group>(null);
  const connGroupRef = useRef<THREE.Group>(null);
  const mcuPinsRef = useRef<THREE.InstancedMesh>(null);
  const smdRef = useRef<THREE.InstancedMesh>(null);

  // 48 instanced metallic gull-wing contact pins around QFP-48 MCU (1 draw call)
  useEffect(() => {
    const mesh = mcuPinsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    const sideCount = 12;
    const span = 0.44;
    for (let i = 0; i < sideCount; i++) {
      const off = -span * 0.5 + (i / (sideCount - 1)) * span;
      // North & South rows
      dummy.position.set(off, 0.009, -0.285);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(off, 0.009, 0.285);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      // West & East rows
      dummy.position.set(-0.285, 0.009, off);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(0.285, 0.009, off);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Deterministic organized ceramic capacitor & resistor array around MCU & regulator
  useEffect(() => {
    const mesh = smdRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const coords: Array<[number, number, number]> = [
      // Decoupling row left of MCU
      [-0.64, -0.22, 0], [-0.64, -0.1, 0], [-0.64, 0.02, 0], [-0.64, 0.14, 0],
      // Signal conditioning row between MCU and RF module
      [0.24, -0.28, Math.PI / 2], [0.24, -0.14, Math.PI / 2], [0.24, 0.0, Math.PI / 2], [0.24, 0.14, Math.PI / 2],
      // Power bypass row beside voltage regulator
      [-0.78, 0.56, 0], [-0.64, 0.56, 0], [-0.5, 0.56, 0],
      // RF matching line near shield front
      [0.52, 0.18, Math.PI / 2], [0.64, 0.18, Math.PI / 2], [0.76, 0.18, Math.PI / 2],
    ];
    coords.forEach(([x, z, ry], i) => {
      dummy.position.set(x, 0.012, z);
      dummy.rotation.set(0, ry, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  const initialFrame = useMemo<ElectronicsFrameState>(
    () => evaluateElectronicsTimeline(controller.clock.getTime(), isDesktopAspect),
    // Seeded once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const frameRef = useRef<ElectronicsFrameState>(initialFrame);
  const cameraPoseRef = useRef<IllustrationCameraPose>(initialFrame.camera);
  const readyFiredRef = useRef(false);
  const lastUiSyncRef = useRef(0);

  useEffect(() => {
    invalidate();
  }, [isPlaying, size.width, size.height, invalidate]);

  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onSceneReady();
    }

    const timeSec = isPlaying
      ? controller.clock.advance(delta)
      : controller.clock.getTime();

    const aspectDesktop =
      size.width / Math.max(1, size.height) >= ELECTRONICS_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateElectronicsTimeline(timeSec, aspectDesktop);
    frameRef.current = f;
    cameraPoseRef.current = f.camera;

    if (mcuGroupRef.current) mcuGroupRef.current.position.y = f.mcuOffsetY;
    if (passivesGroupRef.current) passivesGroupRef.current.position.y = f.passivesOffsetY;
    if (rfGroupRef.current) rfGroupRef.current.position.y = f.rfModuleOffsetY;
    if (connGroupRef.current) connGroupRef.current.position.y = f.connectorOffsetY;

    const m = materialsRef.current;
    m.txPowerLed.emissiveIntensity = f.txPowerLed * 1.5;
    m.mcuRing.emissiveIntensity = f.mcuActive * 1.15;
    m.txAntGlow.emissiveIntensity = f.txAntActive * 1.4;
    m.rxAntGlow.emissiveIntensity = f.rxAntActive * 1.4;
    m.rxDataLed.emissiveIntensity = f.rxDataLed * 1.6;

    // Update illustrative oscilloscope waveform phase smoothly (30 Hz cap)
    if (scopeDisplay && (Math.floor(state.clock.elapsedTime * 30) !== Math.floor((state.clock.elapsedTime - delta) * 30) || !isPlaying)) {
      scopeDisplay.draw((timeSec / 7.0) * Math.PI * 12);
    }

    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  const { txBoard, rxBoard, mcuLocal, crystalLocal, regulatorLocal, inputConnLocal, rfModuleLocal, txAntennaLocal, rxAntennaLocal } =
    ELECTRONICS_LAYOUT;

  const txStandoffs: Array<[number, number]> = [
    [-txBoard.width * 0.44, -txBoard.depth * 0.42],
    [txBoard.width * 0.44, -txBoard.depth * 0.42],
    [-txBoard.width * 0.44, txBoard.depth * 0.42],
    [txBoard.width * 0.44, txBoard.depth * 0.42],
  ];
  const rxStandoffs: Array<[number, number]> = [
    [-rxBoard.width * 0.4, -rxBoard.depth * 0.4],
    [rxBoard.width * 0.4, -rxBoard.depth * 0.4],
    [-rxBoard.width * 0.4, rxBoard.depth * 0.4],
    [rxBoard.width * 0.4, rxBoard.depth * 0.4],
  ];

  return (
    <group name="ElectronicsCommunicationRoot">
      <StudioEnvironment profile={profile} floorY={ELECTRONICS_LAYOUT.floorY} />
      <StudioLighting profile={profile} floorY={ELECTRONICS_LAYOUT.floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      {/* === PRIMARY TX EMBEDDED DEVELOPMENT BOARD === */}
      <group
        name="TxDevelopmentBoard"
        position={[txBoard.center[0], txBoard.center[1], txBoard.center[2]]}
      >
        <mesh
          geometry={geometries.txPcbGeom}
          material={materials.txPcb}
          position={[0, -txBoard.thickness * 0.5, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        />
        <mesh material={materials.pcbEdge} position={[0, -txBoard.thickness * 0.5, 0]}>
          <boxGeometry args={[txBoard.width + 0.004, 0.008, txBoard.depth + 0.004]} />
        </mesh>

        {/* Brass corner standoffs grounding board to studio floor */}
        {txStandoffs.map(([sx, sz], i) => (
          <group key={`txs-${i}`} position={[sx, 0, sz]}>
            <mesh material={materials.copper} position={[0, -0.085, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
            </mesh>
            <mesh material={materials.aluminum} position={[0, 0.009, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.018, 12]} />
            </mesh>
          </group>
        ))}

        {/* Defined routed copper traces & sequential GLSL signal pulses */}
        <ElectronicsTraces frameRef={frameRef} copperMaterial={materials.copper} />

        {/* Fixed TX power LED (corner beside input regulator) */}
        <mesh material={materials.txPowerLed} position={[-0.94, 0.014, 0.72]}>
          <boxGeometry args={[0.075, 0.028, 0.042]} />
        </mesh>

        {/* Fixed TX Brass SMA Antenna Mast (rises cleanly from TX PCB edge) */}
        <group position={[txAntennaLocal[0], 0, txAntennaLocal[2]]}>
          <mesh material={materials.copper} position={[0, 0.032, 0]} castShadow={profile.enableShadows}>
            <cylinderGeometry args={[0.042, 0.048, 0.064, 16]} />
          </mesh>
          <mesh material={materials.graphite} position={[0, 0.44, 0]} castShadow={profile.enableShadows}>
            <cylinderGeometry args={[0.022, 0.032, 0.76, 16]} />
          </mesh>
          <mesh material={materials.txAntGlow} position={[0, 0.84, 0]}>
            <sphereGeometry args={[0.028, 14, 12]} />
          </mesh>
        </group>

        {/* Exploding Central QFP-48 Microcontroller */}
        <group ref={mcuGroupRef} name="ExplodingMcu">
          <group position={[mcuLocal[0], 0, mcuLocal[2]]}>
            <mesh
              material={materials.mcuBody}
              position={[0, 0.028, 0]}
              castShadow={profile.enableShadows}
              receiveShadow
            >
              <boxGeometry args={[0.52, 0.056, 0.52]} />
            </mesh>
            <mesh material={materials.mcuTop} position={[0, 0.057, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.46, 0.46]} />
            </mesh>
            <mesh material={materials.mcuRing} position={[0, 0.052, 0]}>
              <boxGeometry args={[0.532, 0.008, 0.532]} />
            </mesh>
            <instancedMesh
              ref={mcuPinsRef}
              args={[undefined, undefined, 48]}
              material={materials.aluminum}
            >
              <boxGeometry args={[0.014, 0.018, 0.054]} />
            </instancedMesh>
          </group>
        </group>

        {/* Exploding Supporting Passives, Electrolytic Caps & Crystal Oscillator */}
        <group ref={passivesGroupRef} name="ExplodingPassives">
          {/* Metallic HC-49 Crystal Oscillator */}
          <group position={[crystalLocal[0], 0, crystalLocal[2]]}>
            <mesh
              material={materials.aluminum}
              position={[0, 0.034, 0]}
              castShadow={profile.enableShadows}
            >
              <boxGeometry args={[0.24, 0.068, 0.1]} />
            </mesh>
            <mesh material={materials.copper} position={[-0.06, 0.008, -0.055]}>
              <cylinderGeometry args={[0.01, 0.01, 0.016, 8]} />
            </mesh>
            <mesh material={materials.copper} position={[0.06, 0.008, -0.055]}>
              <cylinderGeometry args={[0.01, 0.01, 0.016, 8]} />
            </mesh>
          </group>

          {/* Voltage Regulator + twin aluminum filter capacitors */}
          <group position={[regulatorLocal[0], 0, regulatorLocal[2]]}>
            <mesh material={materials.graphite} position={[0, 0.044, 0]} castShadow={profile.enableShadows}>
              <boxGeometry args={[0.18, 0.088, 0.16]} />
            </mesh>
            <mesh material={materials.aluminum} position={[0.11, 0.016, 0]}>
              <boxGeometry args={[0.05, 0.032, 0.12]} />
            </mesh>
            <mesh material={materials.aluminum} position={[-0.14, 0.055, -0.14]} castShadow={profile.enableShadows}>
              <cylinderGeometry args={[0.046, 0.046, 0.11, 16]} />
            </mesh>
            <mesh material={materials.aluminum} position={[-0.14, 0.055, 0.14]} castShadow={profile.enableShadows}>
              <cylinderGeometry args={[0.046, 0.046, 0.11, 16]} />
            </mesh>
          </group>

          {/* 14 instanced SMD capacitors / resistors */}
          <instancedMesh
            ref={smdRef}
            args={[undefined, undefined, 14]}
            material={materials.ceramicCap}
          >
            <boxGeometry args={[0.064, 0.024, 0.034]} />
          </instancedMesh>
        </group>

        {/* Exploding RF Shielding Enclosure Module */}
        <group ref={rfGroupRef} name="ExplodingRfModule">
          <group position={[rfModuleLocal[0], 0, rfModuleLocal[2]]}>
            <mesh
              geometry={geometries.rfShieldGeom}
              material={materials.aluminum}
              position={[0, 0.048, 0]}
              castShadow={profile.enableShadows}
              receiveShadow
            />
            <mesh material={materials.copper} position={[0, 0.097, 0]}>
              <boxGeometry args={[0.42, 0.004, 0.018]} />
            </mesh>
            <mesh material={materials.graphite} position={[-0.16, 0.096, 0.12]}>
              <boxGeometry args={[0.14, 0.006, 0.08]} />
            </mesh>
          </group>
        </group>

        {/* Exploding Power Input Connector Header */}
        <group ref={connGroupRef} name="ExplodingInputConnector">
          <group position={[inputConnLocal[0], 0, inputConnLocal[2]]}>
            <mesh
              material={materials.aluminum}
              position={[0, 0.068, 0]}
              castShadow={profile.enableShadows}
            >
              <boxGeometry args={[0.18, 0.136, 0.42]} />
            </mesh>
            <mesh material={materials.graphite} position={[-0.08, 0.068, 0]}>
              <boxGeometry args={[0.04, 0.09, 0.34]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* === SECONDARY RX RECEIVING MODULE (compact & subordinate) === */}
      <group
        name="RxReceiverModule"
        position={[rxBoard.center[0], rxBoard.center[1], rxBoard.center[2]]}
      >
        <mesh
          geometry={geometries.rxPcbGeom}
          material={materials.rxPcb}
          position={[0, -rxBoard.thickness * 0.5, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        />
        {rxStandoffs.map(([sx, sz], i) => (
          <mesh key={`rxs-${i}`} material={materials.copper} position={[sx, -0.085, sz]}>
            <cylinderGeometry args={[0.036, 0.036, 0.04, 12]} />
          </mesh>
        ))}

        {/* Receiving brass/graphite antenna directly facing TX antenna */}
        <group position={[rxAntennaLocal[0], 0, rxAntennaLocal[2]]}>
          <mesh material={materials.copper} position={[0, 0.03, 0]} castShadow={profile.enableShadows}>
            <cylinderGeometry args={[0.038, 0.044, 0.06, 16]} />
          </mesh>
          <mesh material={materials.graphite} position={[0, 0.4, 0]} castShadow={profile.enableShadows}>
            <cylinderGeometry args={[0.02, 0.028, 0.68, 16]} />
          </mesh>
          <mesh material={materials.rxAntGlow} position={[0, 0.76, 0]}>
            <sphereGeometry args={[0.026, 14, 12]} />
          </mesh>
        </group>

        {/* Subordinate receiver controller IC */}
        <mesh
          material={materials.mcuBody}
          position={[0.08, 0.022, 0.02]}
          castShadow={profile.enableShadows}
        >
          <boxGeometry args={[0.26, 0.044, 0.26]} />
        </mesh>
        {/* Minimal copper RX feed trace */}
        <mesh material={materials.copper} position={[-0.12, 0.004, -0.06]}>
          <boxGeometry args={[0.28, 0.004, 0.016]} />
        </mesh>
        {/* Data-received orange status LED */}
        <mesh material={materials.rxDataLed} position={[0.24, 0.016, 0.28]}>
          <boxGeometry args={[0.082, 0.032, 0.048]} />
        </mesh>
      </group>

      {/* === COMPACT ILLUSTRATIVE OSCILLOSCOPE UNIT (rear edge behind TX board) === */}
      {scopeDisplay && (
        <group name="OscilloscopeUnit" position={[-1.08, 0.105, -1.16]}>
          <mesh
            geometry={geometries.scopeBodyGeom}
            material={materials.graphite}
            castShadow={profile.enableShadows}
            receiveShadow
          />
          <mesh position={[-0.1, 0.03, 0.144]}>
            <planeGeometry args={[0.44, 0.25]} />
            <meshBasicMaterial map={scopeDisplay.tex} />
          </mesh>
          {/* Rotary control knobs */}
          {[0.24, 0.24].map((kx, i) => (
            <mesh key={`kn-${i}`} material={materials.aluminum} position={[kx, 0.08 - i * 0.11, 0.148]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.036, 0.032, 12]} />
            </mesh>
          ))}
          {/* BNC input jack */}
          <mesh material={materials.copper} position={[0.24, -0.14, 0.148]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.032, 10]} />
          </mesh>
        </group>
      )}

      {/* === CONCEPTUAL WIRELESS RF WAVEFRONTS === */}
      <WirelessWavefronts frameRef={frameRef} />
    </group>
  );
}
