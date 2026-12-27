import {
  ROBOT_DIMENSIONS,
  ROBOT_PLACEMENT_CONFIG,
  type RobotJointPose,
} from '../config/roboticsConfig';
import type { Vec3 } from '../types/scene.types';

/**
 * Lightweight 2-link planar forward/inverse kinematics solver computed once at
 * module initialization (zero runtime per-frame IK overhead).
 *
 * Convention inside `RobotRoot` local space:
 * - `baseYaw = atan2(dx, dz)` aligns local `+Z` directly toward the target.
 * - Positive `shoulderPitch` (`rotation.x`) tilts the upper arm forward toward `+Z`.
 * - `elbowPitch` (`rotation.x`) bends the forearm relative to the upper arm.
 * - `wristPitch = Math.PI - (shoulderPitch + elbowPitch)` keeps the gripper
 *   pointing straight down (`-Y`) at every pose.
 */
export function solveRoboticPoseForWorldPoint(
  worldPoint: Vec3,
  gripperOpen: number,
  extraHoverY = 0,
): RobotJointPose {
  const [rx, ry, rz] = ROBOT_PLACEMENT_CONFIG.robotWorldPos;
  const dx = worldPoint[0] - rx;
  const dz = worldPoint[2] - rz;
  const horizontalDist = Math.max(0.25, Math.hypot(dx, dz));
  const baseYaw = Math.atan2(dx, dz);

  // Target wrist height = desired object center + gripperDrop + hover clearance
  const wristTargetY =
    worldPoint[1] + extraHoverY + ROBOT_DIMENSIONS.gripperDrop - ry;
  const dy = wristTargetY - ROBOT_DIMENSIONS.shoulderY;

  const L1 = ROBOT_DIMENSIONS.upperArmLength;
  const L2 = ROBOT_DIMENSIONS.forearmLength;
  const maxReach = (L1 + L2) * 0.96;
  const minReach = Math.abs(L1 - L2) + 0.08;
  const dist = Math.max(minReach, Math.min(maxReach, Math.hypot(horizontalDist, dy)));

  // Law of cosines — elbow-up industrial pose
  const cosElbow = Math.max(
    -1,
    Math.min(1, (L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2)),
  );
  const elbowInterior = Math.acos(cosElbow);
  const elbowPitch = Math.PI - elbowInterior; // positive bends forward/down from upper arm

  const targetAngleFromUp = Math.atan2(horizontalDist, dy);
  const cosShoulderOffset = Math.max(
    -1,
    Math.min(1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)),
  );
  const shoulderOffset = Math.acos(cosShoulderOffset);
  const shoulderPitch = targetAngleFromUp - shoulderOffset;

  // Keep gripper vertical (-Y) regardless of shoulder/elbow bend
  const wristPitch = Math.PI - (shoulderPitch + elbowPitch);

  return {
    baseYaw: Number(baseYaw.toFixed(4)),
    shoulderPitch: Number(shoulderPitch.toFixed(4)),
    elbowPitch: Number(elbowPitch.toFixed(4)),
    wristPitch: Number(wristPitch.toFixed(4)),
    gripperOpen,
  };
}

/** Precomputed exact pickup surface point for the semiconductor processor package. */
export const PICKUP_OBJECT_WORLD_POS: Vec3 = [
  ROBOT_PLACEMENT_CONFIG.pickupStationWorldPos[0],
  Number(
    (
      ROBOT_PLACEMENT_CONFIG.pickupStationWorldPos[1] +
      ROBOT_PLACEMENT_CONFIG.pickupTrayHeight +
      ROBOT_PLACEMENT_CONFIG.objectDimensions[1] / 2
    ).toFixed(3),
  ),
  ROBOT_PLACEMENT_CONFIG.pickupStationWorldPos[2],
];

const open = ROBOT_PLACEMENT_CONFIG.gripperOpenSpread;
const closed = ROBOT_PLACEMENT_CONFIG.gripperClosedSpread;

/**
 * Authored pick-and-place keyframes derived analytically from actual
 * PickupStation & Booth D PCB socket world coordinates.
 */
export const ROBOTIC_KEY_POSES = {
  ready: {
    baseYaw: 0.35,
    shoulderPitch: 0.28,
    elbowPitch: 1.05,
    wristPitch: Math.PI - (0.28 + 1.05),
    gripperOpen: open,
  } satisfies RobotJointPose,
  approachPickup: solveRoboticPoseForWorldPoint(PICKUP_OBJECT_WORLD_POS, open, 0.34),
  alignPickup: solveRoboticPoseForWorldPoint(PICKUP_OBJECT_WORLD_POS, open, 0),
  gripPickup: solveRoboticPoseForWorldPoint(PICKUP_OBJECT_WORLD_POS, closed, 0),
  liftPickup: solveRoboticPoseForWorldPoint(PICKUP_OBJECT_WORLD_POS, closed, 0.42),
  transferMid: solveRoboticPoseForWorldPoint(
    [
      (PICKUP_OBJECT_WORLD_POS[0] + ROBOT_PLACEMENT_CONFIG.targetWorldPos[0]) / 2,
      Math.max(PICKUP_OBJECT_WORLD_POS[1], ROBOT_PLACEMENT_CONFIG.targetWorldPos[1]) + 0.56,
      (PICKUP_OBJECT_WORLD_POS[2] + ROBOT_PLACEMENT_CONFIG.targetWorldPos[2]) / 2,
    ],
    closed,
    0,
  ),
  positionTarget: solveRoboticPoseForWorldPoint(
    ROBOT_PLACEMENT_CONFIG.targetWorldPos,
    closed,
    0.34,
  ),
  placeTarget: solveRoboticPoseForWorldPoint(
    ROBOT_PLACEMENT_CONFIG.targetWorldPos,
    closed,
    0,
  ),
  releaseTarget: solveRoboticPoseForWorldPoint(
    ROBOT_PLACEMENT_CONFIG.targetWorldPos,
    open,
    0,
  ),
  retractTarget: solveRoboticPoseForWorldPoint(
    ROBOT_PLACEMENT_CONFIG.targetWorldPos,
    open,
    0.44,
  ),
  rest: {
    baseYaw: 0.62,
    shoulderPitch: 0.16,
    elbowPitch: 0.92,
    wristPitch: Math.PI - (0.16 + 0.92),
    gripperOpen: open * 0.85,
  } satisfies RobotJointPose,
} as const;
