import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { IllustrationCameraRig } from '../../camera/IllustrationCameraRig';
import type { IllustrationQualityProfile } from '../../config/qualityConfig';
import type { IllustrationController } from '../../controller/illustrationController';
import { motorFanAngle } from '../../motion/motionProfiles';
import { StudioEnvironment } from '../../shared/StudioEnvironment';
import { StudioLighting } from '../../shared/StudioLighting';
import type { IllustrationCameraPose } from '../../types/illustration.types';
import { CircuitTraces } from './CircuitTraces';
import { COMPUTING_CAMERA_RIG, COMPUTING_LAYOUT } from './computingConfig';
import { createComputingMaterials } from './computingMaterials';
import { createComputingTextures } from './computingTextures';
import {
  evaluateComputingTimeline,
  type ComputingFrameState,
} from './computingTimeline';
import { Motherboard } from './Motherboard';
import { NeuralNetwork } from './NeuralNetwork';
import { ProcessorAssembly } from './ProcessorAssembly';

export interface ComputingAISceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

/**
 * Isolated Computing & AI cinematic engineering illustration scene.
 * Zero exhibition stall geometry — pure hardware assembly, signal processing,
 * and conceptual neural network animation on a seamless 7.000-second loop.
 */
export function ComputingAIScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: ComputingAISceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= COMPUTING_CAMERA_RIG.minAspectForDesktop;

  const textures = useMemo(
    () => createComputingTextures(profile.textureScale, profile.useAnisotropy),
    [profile.textureScale, profile.useAnisotropy],
  );
  const materials = useMemo(() => createComputingMaterials(textures), [textures]);

  useEffect(() => {
    return () => {
      materials.dispose();
      textures.dispose();
    };
  }, [materials, textures]);

  // Direct imperative object refs (zero React re-renders per frame)
  const substrateRef = useRef<THREE.Group>(null);
  const dieRef = useRef<THREE.Group>(null);
  const ihsRef = useRef<THREE.Group>(null);
  const clampLeftRef = useRef<THREE.Group>(null);
  const clampRightRef = useRef<THREE.Group>(null);
  const dieMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const ihsSeamMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const memBarMat0Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const memBarMat1Ref = useRef<THREE.MeshStandardMaterial | null>(null);
  const socketLedMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const coolingFanRef = useRef<THREE.Group>(null);

  const initialFrame = useMemo<ComputingFrameState>(
    () => evaluateComputingTimeline(controller.clock.getTime(), isDesktopAspect),
    // Initial snapshot seeded once on mount; updated imperatively in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const frameRef = useRef<ComputingFrameState>(initialFrame);
  const cameraPoseRef = useRef<IllustrationCameraPose>(initialFrame.camera);
  const readyFiredRef = useRef(false);
  const lastUiSyncRef = useRef(0);

  // Sync a rendered demand frame whenever playback pauses/seeks or viewport resizes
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
      size.width / Math.max(1, size.height) >= COMPUTING_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateComputingTimeline(timeSec, aspectDesktop);
    frameRef.current = f;
    cameraPoseRef.current = f.camera;

    // Apply deterministic vertical stack transforms
    if (substrateRef.current) substrateRef.current.position.y = f.substrateY;
    if (dieRef.current) dieRef.current.position.y = f.dieY;
    if (ihsRef.current) ihsRef.current.position.y = f.ihsY;

    // Socket retention clamp arms swing outward cleanly during insertion & loop lift
    if (clampLeftRef.current) clampLeftRef.current.rotation.z = f.clampOpenRad;
    if (clampRightRef.current) clampRightRef.current.rotation.z = -f.clampOpenRad;

    // Restrained hardware indicator emissive responses
    if (dieMatRef.current) dieMatRef.current.emissiveIntensity = 0.08 + f.dieActivation * 0.72;
    if (ihsSeamMatRef.current) ihsSeamMatRef.current.emissiveIntensity = f.ihsSeamGlow * 1.15;
    if (socketLedMatRef.current) {
      socketLedMatRef.current.emissiveIntensity = f.socketIndicator * 1.4;
    }
    if (memBarMat0Ref.current) memBarMat0Ref.current.emissiveIntensity = f.memoryBarGlow[0] * 1.1;
    if (memBarMat1Ref.current) memBarMat1Ref.current.emissiveIntensity = f.memoryBarGlow[1] * 1.1;

    // Cooling fan torque spin-up totaling exact 8 integer revs per 7.000s loop
    if (coolingFanRef.current) {
      coolingFanRef.current.rotation.z = motorFanAngle(timeSec, 7.0, 8);
    }

    // Throttled progress UI callback (direct DOM bar ref — zero React setState)
    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  return (
    <group name="ComputingAIIllustrationRoot">
      <StudioEnvironment profile={profile} floorY={COMPUTING_LAYOUT.floorY} />
      <StudioLighting profile={profile} floorY={COMPUTING_LAYOUT.floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      <Motherboard
        materials={materials}
        useDetailedSmd={profile.useDetailedSmd}
        clampLeftRef={clampLeftRef}
        clampRightRef={clampRightRef}
        memBarMat0Ref={memBarMat0Ref}
        memBarMat1Ref={memBarMat1Ref}
        socketLedMatRef={socketLedMatRef}
        castShadow={profile.enableShadows}
      />

      <ProcessorAssembly
        materials={materials}
        substrateRef={substrateRef}
        dieRef={dieRef}
        ihsRef={ihsRef}
        dieMatRef={dieMatRef}
        ihsSeamMatRef={ihsSeamMatRef}
        castShadow={profile.enableShadows}
      />

      <CircuitTraces frameRef={frameRef} copperMaterial={materials.copperTrace} />

      {/* Compact low-profile aluminum heatsink & copper heat-pipe cooling unit (clear of CPU stack) */}
      <group name="CoolingModule" position={[1.56, 0.0, -0.96]}>
        <mesh material={materials.graphiteDark} position={[0, 0.02, 0]}>
          <boxGeometry args={[0.42, 0.04, 0.42]} />
        </mesh>
        {/* Fin stack array */}
        {[-0.14, -0.07, 0, 0.07, 0.14].map((fz, i) => (
          <mesh key={i} material={materials.heatsinkAluminum} position={[0, 0.15, fz]} castShadow={profile.enableShadows}>
            <boxGeometry args={[0.38, 0.22, 0.016]} />
          </mesh>
        ))}
        {/* Twin copper heat pipes */}
        {[-0.08, 0.08].map((px, i) => (
          <mesh key={`hp-${i}`} material={materials.copperTrace} position={[px, 0.08, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.46, 10]} />
          </mesh>
        ))}
        {/* Front-mounted rotating cooling fan shroud */}
        <group position={[0, 0.16, 0.2]}>
          <mesh material={materials.graphiteDark} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.145, 0.018, 8, 22]} />
          </mesh>
          <group ref={coolingFanRef}>
            <mesh material={materials.socketMetal} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.042, 0.042, 0.026, 12]} />
            </mesh>
            {[0, 1, 2, 3, 4, 5, 6].map((b) => (
              <group key={b} rotation={[0, 0, (b * Math.PI * 2) / 7]}>
                <mesh material={materials.heatsinkAluminum} position={[0, 0.085, 0]} rotation={[0.35, 0, 0]}>
                  <boxGeometry args={[0.036, 0.082, 0.008]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      <NeuralNetwork frameRef={frameRef} />
    </group>
  );
}
