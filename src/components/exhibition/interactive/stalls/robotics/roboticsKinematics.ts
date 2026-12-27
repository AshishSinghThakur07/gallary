import { easeInOutCubic, lerp, range01 } from '../../animation/demoMath';

/**
 * Compact articulated industrial robot specifications for IE-06 (independent
 * from the cinematic preloader's robot instance and timeline).
 */
export const INTERACTIVE_ROBOT = {
  baseLocalPos: [-0.26, 0.77, 0.06] as const,
  shoulderOffsetY: 0.24,
  upperLen: 0.42,
  foreLen: 0.38,
  gripperDrop: 0.14,
  fingerWidth: 0.022,
  objectSize: [0.112, 0.048, 0.112] as const,
  // Exact flush contact spread: cpuW/2 + fingerW/2 = 0.056 + 0.011 = 0.067
  gripperClosedSpread: 0.067,
  gripperOpenSpread: 0.105,
  pickupPos: [0.28, 0.834, 0.16] as const,
  placementPos: [0.24, 0.844, -0.1] as const,
  restTip: [0.06, 1.24, 0.06] as const,
} as const;

export interface RobotPoseResult {
  readonly baseYaw: number;
  readonly shoulderPitch: number;
  readonly elbowPitch: number;
  readonly wristPitch: number;
  readonly gripperSpread: number;
  readonly attachment: 'at-pickup' | 'attached-to-gripper' | 'at-placement';
  readonly tipWorldLocal: [number, number, number];
  readonly clamped: boolean;
}

/**
 * Analytical 2-link planar IK solver (elbow-up industrial configuration).
 * Keeps gripper always oriented vertically downward (`wristPitch = -(shoulder + elbow)`).
 */
export function solveInteractiveRobotIK(
  targetX: number,
  targetY: number,
  targetZ: number,
): {
  baseYaw: number;
  shoulderPitch: number;
  elbowPitch: number;
  wristPitch: number;
  clamped: boolean;
} {
  const [bx, by, bz] = INTERACTIVE_ROBOT.baseLocalPos;
  const dx = targetX - bx;
  const dz = targetZ - bz;
  const baseYaw = Math.atan2(-dz, dx);

  const r = Math.hypot(dx, dz);
  const wy = targetY + INTERACTIVE_ROBOT.gripperDrop - (by + INTERACTIVE_ROBOT.shoulderOffsetY);

  const L1 = INTERACTIVE_ROBOT.upperLen;
  const L2 = INTERACTIVE_ROBOT.foreLen;
  const maxReach = L1 + L2 - 0.015;
  const minReach = Math.abs(L1 - L2) + 0.04;

  let d = Math.hypot(r, wy);
  let clamped = false;
  let cr = r;
  let cy = wy;

