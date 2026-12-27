import gsap from 'gsap';
import * as THREE from 'three';
import {
  ROBOT_PLACEMENT_CONFIG,
  ROBOTICS_TIMING,
  type RoboticAssemblyState,
  type RobotJointPose,
} from '../config/roboticsConfig';
import { PICKUP_OBJECT_WORLD_POS, ROBOTIC_KEY_POSES } from '../utils/roboticKinematics';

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
  applyNamedPose: (pose: keyof typeof ROBOTIC_KEY_POSES) => void;
  completeImmediately: () => void;
  cancel: () => void;
  destroy: () => void;
}

/**
 * Deterministic, scrub-safe GSAP timeline driving the 10-pose industrial
 * robotic pick-and-place sequence.
 *
 * Attachment strategy: instead of fragile reparenting callbacks that break
 * when scrubbing/skipping, the carried object smoothly tracks the gripper's
 * live world matrix during the `carried` phase and snaps cleanly to exact
 * pickup/destination coordinates before grip and after release.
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
    carried: 0, // 0 = pickup tray, 1 = attached to gripper socket, 2 = installed on PCB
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

    // Update world matrices once so gripSocket reports accurate world transform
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

  // POSE 02 — APPROACH PICKUP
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
    // POSE 03 — ALIGN
    .call(() => emitState('ALIGNING'), [], phases.align.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.alignPickup,
        duration: phases.align.duration,
        ease: 'power3.out',
      },
      phases.align.start,
    )
    // POSE 04 — GRIP (fingers close cleanly around CPU)
    .call(() => emitState('GRIPPING'), [], phases.grip.start)
    .to(
      pose,
      {
        gripperOpen: ROBOTIC_KEY_POSES.gripPickup.gripperOpen,
        duration: phases.grip.duration,
        ease: 'power2.out',
      },
      phases.grip.start,
    )
    .set(pose, { carried: 1 }, phases.grip.start + phases.grip.duration * 0.85)
    // POSE 05 — LIFT
    .call(() => emitState('HOLDING'), [], phases.lift.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.liftPickup,
        duration: phases.lift.duration,
        ease: 'power2.out',
      },
      phases.lift.start,
    )
    // POSE 06 — TRANSFER
    .call(() => emitState('TRANSFERRING'), [], phases.transfer.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.transferMid,
        duration: phases.transfer.duration * 0.45,
        ease: 'sine.inOut',
      },
      phases.transfer.start,
    )
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.positionTarget,
        duration: phases.transfer.duration * 0.55,
        ease: 'power2.inOut',
      },
      phases.transfer.start + phases.transfer.duration * 0.45,
    )
    // POSE 07 — POSITION / PLACE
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
    // POSE 08 — RELEASE
    .call(() => emitState('RELEASING'), [], phases.release.start)
    .set(pose, { carried: 2 }, phases.release.start)
    .to(
      pose,
      {
        gripperOpen: ROBOTIC_KEY_POSES.releaseTarget.gripperOpen,
        duration: phases.release.duration,
        ease: 'power2.out',
      },
      phases.release.start,
    )
    // POSE 09–10 — RETRACT & REST
    .call(() => emitState('RETRACTING'), [], phases.retract.start)
    .to(
      pose,
      {
        ...ROBOTIC_KEY_POSES.rest,
        duration: phases.retract.duration,
        ease: 'power2.inOut',
      },
      phases.retract.start,
    );

  // Initialize cleanly at READY pose with CPU on pickup tray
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
