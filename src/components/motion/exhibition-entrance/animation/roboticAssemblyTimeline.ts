import gsap from 'gsap';
import * as THREE from 'three';
import {
  ROBOT_PLACEMENT_CONFIG,
  ROBOTICS_TIMING,
  type RoboticAssemblyState,
  type RobotJointPose,
} from '../config/roboticsConfig';
import {
  PICKUP_OBJECT_WORLD_POS,
  ROBOTIC_KEY_POSES,
  type RoboticPoseKey,
} from '../utils/roboticKinematics';

export interface RoboticRigRefs {
  readonly baseRotationGroup: THREE.Group | null;
  readonly shoulderPivotGroup: THREE.Group | null;
  readonly elbowPivotGroup: THREE.Group | null;
  readonly wristPivotGroup: THREE.Group | null;
  readonly leftFingerGroup: THREE.Group | null;
  readonly rightFingerGroup: THREE.Group | null;
  readonly gripSocket: THREE.Object3D | null;
  readonly statusIndicator: THREE.Mesh | null;
  readonly placementObject: THREE.Group | null;
  readonly invalidate?: () => void;
}

export interface RoboticAssemblyController {
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  applyNamedPose: (pose: RoboticPoseKey) => void;
  completeImmediately: () => void;
  cancel: () => void;
  destroy: () => void;
}

/**
 * Deterministic, scrub-safe GSAP timeline driving the 10-second industrial
 * robotic pick-and-place sequence (7.15s active mechanical choreography).
 *
 * Attachment rules (strictly contact-accurate, zero teleportation):
 * - `carried = 0`: CPU rests flush on PickupStation tray.
 * - `carried = 1`: Engages ONLY at 100% completion of finger clamp (`grip` end),
 *                  tracking `gripSocket`'s live world matrix continuously.
 * - `carried = 2`: Releases cleanly at 100% completion of `place` descent,
 *                  snapping flush onto Booth D PCB socket & activating LED.
 */
export function createRoboticAssemblyTimeline(
  refs: RoboticRigRefs,
  options: {
    onStateChange?: (state: RoboticAssemblyState) => void;
    onComplete?: () => void;
  } = {},
): RoboticAssemblyController {
  const { phases } = ROBOTICS_TIMING;
  const scratchPos = new THREE.Vector3();
  const scratchQuat = new THREE.Quaternion();
  const pickupVec = new THREE.Vector3(...PICKUP_OBJECT_WORLD_POS);
  const targetVec = new THREE.Vector3(...ROBOT_PLACEMENT_CONFIG.targetWorldPos);

  const pose: RobotJointPose & { carried: number } = {
    ...ROBOTIC_KEY_POSES.ready,
    carried: 0,
  };

  let currentState: RoboticAssemblyState = 'READY';
  const emitState = (next: RoboticAssemblyState) => {
    if (currentState !== next) {
      currentState = next;
      options.onStateChange?.(next);
    }
  };

  const syncRig = () => {
    if (refs.baseRotationGroup) {
      refs.baseRotationGroup.rotation.y = pose.baseYaw;
    }
    if (refs.shoulderPivotGroup) {
      refs.shoulderPivotGroup.rotation.x = pose.shoulderPitch;
    }
    if (refs.elbowPivotGroup) {
      refs.elbowPivotGroup.rotation.x = pose.elbowPitch;
    }
    if (refs.wristPivotGroup) {
      refs.wristPivotGroup.rotation.x = pose.wristPitch;
    }
    if (refs.leftFingerGroup) {
      refs.leftFingerGroup.position.x = -pose.gripperOpen;
    }
    if (refs.rightFingerGroup) {
      refs.rightFingerGroup.position.x = pose.gripperOpen;
    }

    // Update world matrices once so gripSocket reports accurate live transform
    refs.baseRotationGroup?.updateWorldMatrix(true, true);

    if (refs.placementObject) {
      if (pose.carried < 0.5) {
        refs.placementObject.position.copy(pickupVec);
        refs.placementObject.rotation.set(0, 0, 0);
      } else if (pose.carried < 1.5 && refs.gripSocket) {
        refs.gripSocket.getWorldPosition(scratchPos);
        refs.gripSocket.getWorldQuaternion(scratchQuat);
        refs.placementObject.position.copy(scratchPos);
        refs.placementObject.quaternion.copy(scratchQuat);
      } else {
        refs.placementObject.position.copy(targetVec);
        refs.placementObject.rotation.set(0, 0, 0);
      }
    }

    if (refs.statusIndicator) {
      refs.statusIndicator.visible = pose.carried >= 1.5;
    }

    refs.invalidate?.();
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: syncRig,
    onComplete: () => {
      pose.carried = 2;
      syncRig();
      emitState('COMPLETED');
      options.onComplete?.();
    },
  });

  // 1. APPROACH PICKUP (0.00–1.15s local | 1.00–2.15s global)
  tl.call(() => emitState('APPROACHING'), [], phases.approach.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.approachPickup,
        duration: phases.approach.duration,
        ease: 'power2.inOut',
      },
      phases.approach.start,
    )
    // 2. ALIGN PICKUP (1.15–1.70s local | 2.15–2.70s global)
    .call(() => emitState('ALIGNING'), [], phases.alignPickup.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.alignPickup,
        duration: phases.alignPickup.duration,
        ease: 'power3.out',
      },
      phases.alignPickup.start,
    )
    // 3. GRIP CPU — fingers close flush to exact 0.119; attach at 100% contact!
    .call(() => emitState('GRIPPING'), [], phases.grip.start)
    .to(
      pose,
      {
        gripperOpen: ROBOTIC_KEY_POSES.gripPickup.gripperOpen,
        duration: phases.grip.duration * 0.78,
        ease: 'power2.inOut',
      },
      phases.grip.start,
    )
    // Brief mechanical clamp hold before lift engages carry state
    .set(pose, { carried: 1 }, phases.grip.start + phases.grip.duration)
    // 4. LIFT CPU (2.25–2.90s local | 3.25–3.90s global)
    .call(() => emitState('HOLDING'), [], phases.lift.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.liftPickup,
        duration: phases.lift.duration,
        ease: 'power2.inOut',
      },
      phases.lift.start,
    )
    // 5. TRANSFER CPU — smooth servo arc (2.90–4.20s local | 3.90–5.20s global)
    .call(() => emitState('TRANSFERRING'), [], phases.transfer.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.transferMid,
        duration: phases.transfer.duration * 0.48,
        ease: 'sine.inOut',
      },
      phases.transfer.start,
    )
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.positionTarget,
        duration: phases.transfer.duration * 0.52,
        ease: 'power2.inOut',
      },
      phases.transfer.start + phases.transfer.duration * 0.48,
    )
    // 6. ALIGN TARGET — short hover settle over Booth D PCB socket (4.20–4.65s)
    .call(() => emitState('ALIGNING_TARGET'), [], phases.alignTarget.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.positionTarget,
        duration: phases.alignTarget.duration,
        ease: 'sine.out',
      },
      phases.alignTarget.start,
    )
    // 7. PLACE CPU — slow precision descent (4.65–5.30s local | 5.65–6.30s global)
    .call(() => emitState('PLACING'), [], phases.place.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.placeTarget,
        duration: phases.place.duration,
        ease: 'power3.out',
      },
      phases.place.start,
    )
    // 8. RELEASE CPU — transfer ownership to PCB socket at 100% contact, then open
    .call(() => emitState('RELEASING'), [], phases.release.start)
    .set(pose, { carried: 2 }, phases.release.start)
    .to(
      pose,
      {
        gripperOpen: ROBOTIC_KEY_POSES.releaseTarget.gripperOpen,
        duration: phases.release.duration * 0.85,
        ease: 'power2.out',
      },
      phases.release.start,
    )
    // 9. RETRACT (5.65–6.45s local | 6.65–7.45s global)
    .call(() => emitState('RETRACTING'), [], phases.retract.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.retractTarget,
        duration: phases.retract.duration,
        ease: 'power2.inOut',
      },
      phases.retract.start,
    )
    // 10. RETURN TO REST (6.45–7.15s local | 7.45–8.15s global)
    .call(() => emitState('RETURNING'), [], phases.returnRest.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.rest,
        duration: phases.returnRest.duration,
        ease: 'power2.inOut',
      },
      phases.returnRest.start,
    );

  // Pad timeline cleanly to exact 7.15s active window
  tl.set({}, {}, ROBOTICS_TIMING.stageDurationSec);

  // Initialize cleanly at READY pose with CPU flush on pickup tray
  syncRig();

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      Object.assign(pose, ROBOTIC_KEY_POSES.ready, { carried: 0 });
      emitState('READY');
      syncRig();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => tl.pause(),
    reset: () => {
      tl.pause(0);
      Object.assign(pose, ROBOTIC_KEY_POSES.ready, { carried: 0 });
      emitState('READY');
      syncRig();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      tl.pause();
      tl.progress(clamped);
      syncRig();
    },
    applyNamedPose: (poseKey) => {
      tl.pause();
      const carriedState =
        poseKey === 'gripPickup' ||
        poseKey === 'liftPickup' ||
        poseKey === 'transferMid' ||
        poseKey === 'positionTarget' ||
        poseKey === 'placeTarget'
          ? 1
          : poseKey === 'releaseTarget' ||
              poseKey === 'retractTarget' ||
              poseKey === 'rest'
            ? 2
            : 0;
      Object.assign(pose, ROBOTIC_KEY_POSES[poseKey], { carried: carriedState });
      syncRig();
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      Object.assign(pose, ROBOTIC_KEY_POSES.rest, { carried: 2 });
      emitState('COMPLETED');
      syncRig();
    },
    cancel: () => tl.pause(),
    destroy: () => {
      tl.kill();
    },
  };
}
