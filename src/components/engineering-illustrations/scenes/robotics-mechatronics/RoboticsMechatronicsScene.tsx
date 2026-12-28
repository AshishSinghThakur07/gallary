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
import { AssemblyWorkstation } from './AssemblyWorkstation';
import { IndustrialRobotArm } from './IndustrialRobotArm';
import { ROBOTICS_CAMERA_RIG, ROBOTICS_LAYOUT } from './roboticsConfig';
import { createRoboticsMaterials } from './roboticsMaterials';
import { evaluateRoboticsTimeline } from './roboticsTimeline';

export interface RoboticsMechatronicsSceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

/**
 * Isolated Robotics & Mechatronics 7-second industrial automation illustration.
 * Reuses IA-01 studio environment, lighting, camera rig, and clock.
 * Workpiece attaches directly to the actual gripper TCP scene-graph transform.
 */
export function RoboticsMechatronicsScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: RoboticsMechatronicsSceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= ROBOTICS_CAMERA_RIG.minAspectForDesktop;

  const materials = useMemo(() => createRoboticsMaterials(), []);
  const materialsRef = useRef(materials);

  const workpieceGeom = useMemo(() => {
    const [wx, wy, wz] = ROBOTICS_LAYOUT.robot.workpieceSize;
    return new RoundedBoxGeometry(wx, wy, wz, 2, 0.012);
  }, []);

  useEffect(() => {
    materialsRef.current = materials;
    return () => {
      materials.dispose();
      workpieceGeom.dispose();
    };
  }, [materials, workpieceGeom]);

  const rootRef = useRef<THREE.Group>(null);
  const joint01Ref = useRef<THREE.Group>(null);
  const joint02Ref = useRef<THREE.Group>(null);
  const joint03Ref = useRef<THREE.Group>(null);
  const forearmRollRef = useRef<THREE.Group>(null);
  const wristPitchRef = useRef<THREE.Group>(null);
  const toolRollRef = useRef<THREE.Group>(null);
  const gripperLeftRef = useRef<THREE.Group>(null);
  const gripperRightRef = useRef<THREE.Group>(null);
  const tcpAnchorRef = useRef<THREE.Group>(null);
  const workpieceRef = useRef<THREE.Group>(null);
  const sensorBeamRef = useRef<THREE.Mesh>(null);

  const tcpWorldPos = useRef(new THREE.Vector3());
  const tcpWorldQuat = useRef(new THREE.Quaternion());
  const rootWorldQuatInv = useRef(new THREE.Quaternion());

  const initialFrame = useMemo(
    () => evaluateRoboticsTimeline(controller.clock.getTime(), isDesktopAspect),
    // Seeded once on mount; updated imperatively inside useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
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
      size.width / Math.max(1, size.height) >= ROBOTICS_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateRoboticsTimeline(timeSec, aspectDesktop);
    cameraPoseRef.current = f.camera;

    // 1. Apply hierarchical 6-axis joint angles
    if (joint01Ref.current) joint01Ref.current.rotation.y = f.baseYaw;
    if (joint02Ref.current) joint02Ref.current.rotation.z = f.shoulderPitch;
    if (joint03Ref.current) joint03Ref.current.rotation.z = f.elbowPitch;
    if (forearmRollRef.current) forearmRollRef.current.rotation.y = f.forearmRoll;
    if (wristPitchRef.current) wristPitchRef.current.rotation.z = f.wristPitch;
    if (toolRollRef.current) toolRollRef.current.rotation.y = f.toolRoll;

    // 2. Symmetric two-finger parallel gripper opening/closing
    if (gripperLeftRef.current) gripperLeftRef.current.position.z = -f.gripperSpread;
    if (gripperRightRef.current) gripperRightRef.current.position.z = f.gripperSpread;

    // 3. Workpiece placement strictly driven by gripper TCP world transform when gripped
    const wp = workpieceRef.current;
    const tcp = tcpAnchorRef.current;
    const root = rootRef.current;
    if (wp) {
      if (f.attachment === 'attached-to-gripper' && tcp && root) {
        root.updateWorldMatrix(true, true);
        tcp.getWorldPosition(tcpWorldPos.current);
        tcp.getWorldQuaternion(tcpWorldQuat.current);
        root.worldToLocal(tcpWorldPos.current);
        root.getWorldQuaternion(rootWorldQuatInv.current).invert();
        wp.position.copy(tcpWorldPos.current);
        wp.quaternion.copy(rootWorldQuatInv.current.multiply(tcpWorldQuat.current));
      } else if (f.attachment === 'at-pickup') {
        const p = ROBOTICS_LAYOUT.pickup.workpieceCenter;
        wp.position.set(p[0], p[1], p[2]);
        wp.rotation.set(0, 0, 0);
      } else {
        const p = ROBOTICS_LAYOUT.fixture.workpieceCenter;
        wp.position.set(p[0], p[1], p[2]);
        wp.rotation.set(0, 0, 0);
      }
    }

    // 4. Restrained industrial indicators & seamless loop cross-fade
    const m = materialsRef.current;
    m.baseLed.emissiveIntensity = f.baseIndicator * 1.15;
    m.sensorLed.emissiveIntensity = f.sensorBeamOpacity * 1.5;
    m.fixtureLed.emissiveIntensity = f.fixtureVerified * 1.45;
    m.workpieceBody.opacity = f.workpieceOpacity;
    m.workpieceCollar.opacity = f.workpieceOpacity;

    if (sensorBeamRef.current) {
      const bm = sensorBeamRef.current.material as THREE.MeshBasicMaterial;
      bm.opacity = f.sensorBeamOpacity * 0.52;
      sensorBeamRef.current.visible = f.sensorBeamOpacity > 0.01;
    }

    // 5. Throttled progress bar sync (zero React re-renders)
    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  return (
    <group ref={rootRef} name="RoboticsMechatronicsRoot">
      <StudioEnvironment profile={profile} floorY={ROBOTICS_LAYOUT.floorY} />
      <StudioLighting profile={profile} floorY={ROBOTICS_LAYOUT.floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      <AssemblyWorkstation
        materials={materials}
        sensorBeamRef={sensorBeamRef}
        castShadow={profile.enableShadows}
      />

      <IndustrialRobotArm
        materials={materials}
        joint01Ref={joint01Ref}
        joint02Ref={joint02Ref}
        joint03Ref={joint03Ref}
        forearmRollRef={forearmRollRef}
        wristPitchRef={wristPitchRef}
        toolRollRef={toolRollRef}
        gripperLeftRef={gripperLeftRef}
        gripperRightRef={gripperRightRef}
        tcpAnchorRef={tcpAnchorRef}
        castShadow={profile.enableShadows}
      />

      {/* Precision-machined metallic workpiece following gripper world transform */}
      <group
        ref={workpieceRef}
        name="MetallicWorkpiece"
        position={[
          ROBOTICS_LAYOUT.pickup.workpieceCenter[0],
          ROBOTICS_LAYOUT.pickup.workpieceCenter[1],
          ROBOTICS_LAYOUT.pickup.workpieceCenter[2],
        ]}
      >
        <mesh
          geometry={workpieceGeom}
          material={materials.workpieceBody}
          castShadow={profile.enableShadows}
          receiveShadow
        />
        {/* Recessed dark machined orientation groove collar */}
        <mesh material={materials.workpieceCollar} position={[0, 0, 0]}>
          <boxGeometry args={[0.166, 0.022, 0.166]} />
        </mesh>
        {/* Top precision alignment spigot */}
        <mesh material={materials.steel} position={[0, 0.068, 0]}>
          <cylinderGeometry args={[0.044, 0.048, 0.018, 20]} />
        </mesh>
      </group>
    </group>
  );
}
