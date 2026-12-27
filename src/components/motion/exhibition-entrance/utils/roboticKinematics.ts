import {
  ROBOT_DIMENSIONS,
  ROBOT_PLACEMENT_CONFIG,
  type RobotJointPose,
} from '../config/roboticsConfig';
import type { Vec3 } from '../types/scene.types';

/**
 * Computes the continuous angle nearest to `reference` (prevents sudden >180°
 * base-turret spin flips during servo interpolation).
 */
export function unwrapAngleNear(target: number, reference: number): number {
  let delta = target - reference;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return Number((reference + delta).toFixed(4));
}

/**
 * Lightweight 2-link planar inverse kinematics solver computed once at module
 * initialization (zero per-frame IK overhead).
 *
 * Local convention inside `RobotRoot`:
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
  yawReference?: number,
): RobotJointPose {
  const [rx, ry, rz] = ROBOT_PLACEMENT_CONFIG.robotWorldPos;
  const dx = worldPoint[0] - rx;
  const dz = worldPoint[2] - rz;
  const horizontalDist = Math.max(0.25, Math.hypot(dx, dz));
  const rawYaw = Math.atan2(dx, dz);
  const baseYaw =
    yawReference !== undefined ? unwrapAngleNear(rawYaw, yawReference) : rawYaw;

  const wristTargetY =
    worldPoint[1] + extraHoverY + ROBOT_DIMENSIONS.gripperDrop - ry;
  const dy = wristTargetY - ROBOT_DIMENSIONS.shoulderY;

  const L1 = ROBOT_DIMENSIONS.upperArmLength;
  const L2 = ROBOT_DIMENSIONS.forearmLength;
  const maxReach = (L1 + L2) * 0.96;
  const minReach = Math.abs(L1 - L2) + 0.08;
  const dist = Math.max(minReach, Math.min(maxReach, Math.hypot(horizontalDist, dy)));

  // Elbow-up industrial pose (law of cosines)
  const cosElbow = Math.max(
    -1,
    Math.min(1, (L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2)),
  );
  const elbowPitch = Math.PI - Math.acos(cosElbow);

  const targetAngleFromUp = Math.atan2(horizontalDist, dy);
  const cosShoulderOffset = Math.max(
    -1,
    Math.min(1, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)),
  );
  const shoulderPitch = targetAngleFromUp - Math.acos(cosShoulderOffset);

  // Exact downward wrist compensation (-Y)
  const wristPitch = Math.PI - (shoulderPitch + elbowPitch);

  return {
    baseYaw: Number(baseYaw.toFixed(4)),
    shoulderPitch: Number(shoulderPitch.toFixed(4)),
    elbowPitch: Number(elbowPitch.toFixed(4)),
    wristPitch: Number(wristPitch.toFixed(4)),
    gripperOpen,
  };
}

/** Exact pickup surface center for the semiconductor processor package. */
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
const { hover } = ROBOT_PLACEMENT_CONFIG;

const readyBase: RobotJointPose = {
  baseYaw: 0.95,
  shoulderPitch: 0.24,
  elbowPitch: 1.12,
  wristPitch: Number((Math.PI - (0.24 + 1.12)).toFixed(4)),
  gripperOpen: open,
};

const approachPickup = solveRoboticPoseForWorldPoint(
  PICKUP_OBJECT_WORLD_POS,
  open,
  hover.pickupApproach,
  readyBase.baseYaw,
);

const alignPickup = solveRoboticPoseForWorldPoint(
  PICKUP_OBJECT_WORLD_POS,
  open,
  0,
  approachPickup.baseYaw,
);

const gripPickup = solveRoboticPoseForWorldPoint(
  PICKUP_OBJECT_WORLD_POS,
  closed,
  0,
  alignPickup.baseYaw,
);

const liftPickup = solveRoboticPoseForWorldPoint(
  PICKUP_OBJECT_WORLD_POS,
  closed,
  hover.pickupLift,
  gripPickup.baseYaw,
);

// Smooth elevated arc waypoint keeping shortest yaw sweep & generous floor clearance
const transferMid = solveRoboticPoseForWorldPoint(
  [
    (PICKUP_OBJECT_WORLD_POS[0] + ROBOT_PLACEMENT_CONFIG.targetWorldPos[0]) / 2,
    Math.max(PICKUP_OBJECT_WORLD_POS[1], ROBOT_PLACEMENT_CONFIG.targetWorldPos[1]) +
      hover.transferApexOffset,
    (PICKUP_OBJECT_WORLD_POS[2] + ROBOT_PLACEMENT_CONFIG.targetWorldPos[2]) / 2,
  ],
  closed,
  0,
  liftPickup.baseYaw,
);

const positionTarget = solveRoboticPoseForWorldPoint(
  ROBOT_PLACEMENT_CONFIG.targetWorldPos,
  closed,
  hover.targetApproach,
  transferMid.baseYaw,
);

const placeTarget = solveRoboticPoseForWorldPoint(
  ROBOT_PLACEMENT_CONFIG.targetWorldPos,
  closed,
  0,
  positionTarget.baseYaw,
);

const releaseTarget = solveRoboticPoseForWorldPoint(
  ROBOT_PLACEMENT_CONFIG.targetWorldPos,
  open,
  0,
  placeTarget.baseYaw,
);

const retractTarget = solveRoboticPoseForWorldPoint(
  ROBOT_PLACEMENT_CONFIG.targetWorldPos,
  open,
  hover.targetRetract,
  releaseTarget.baseYaw,
);

const restPose: RobotJointPose = {
  baseYaw: unwrapAngleNear(0.58, retractTarget.baseYaw),
  shoulderPitch: 0.18,
  elbowPitch: 0.96,
  wristPitch: Number((Math.PI - (0.18 + 0.96)).toFixed(4)),
  gripperOpen: Number((open * 0.86).toFixed(4)),
};

/**
 * Authored 11-keyframe industrial pick-and-place trajectory derived analytically
 * from PickupStation & Booth D PCB socket world coordinates with unwrapped yaw.
 */
export const ROBOTIC_KEY_POSES = {
  ready: readyBase,
  approachPickup,
  alignPickup,
  gripPickup,
  liftPickup,
  transferMid,
  positionTarget,
  placeTarget,
  releaseTarget,
  retractTarget,
  rest: restPose,
} as const;

export type RoboticPoseKey = keyof typeof ROBOTIC_KEY_POSES;
