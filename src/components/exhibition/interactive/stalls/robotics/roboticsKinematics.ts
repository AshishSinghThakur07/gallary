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

  if (d > maxReach) {
    const s = maxReach / d;
    cr *= s;
    cy *= s;
    d = maxReach;
    clamped = true;
  } else if (d < minReach) {
    const s = minReach / Math.max(0.001, d);
    cr *= s;
    cy *= s;
    d = minReach;
    clamped = true;
  }

  const cosElbow = Math.max(-1, Math.min(1, (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const elbowAngle = -Math.acos(cosElbow); // elbow-up negative bend
  const k1 = L1 + L2 * Math.cos(elbowAngle);
  const k2 = L2 * Math.sin(elbowAngle);
  const thetaFromX = Math.atan2(cy, cr) - Math.atan2(k2, k1);

  // Convert from +X=0 to +Y=0 Z-rotation convention
  const shoulderPitch = thetaFromX - Math.PI / 2;
  const elbowPitch = elbowAngle;
  const wristPitch = -(shoulderPitch + elbowPitch) - Math.PI;

  return { baseYaw, shoulderPitch, elbowPitch, wristPitch, clamped };
}

/** Computes exact deterministic pose & carried object attachment at timestamp `tSec` (0..10s). */
export function evaluateRoboticsDemo(tSec: number): RobotPoseResult {
  const t = Math.max(0, Math.min(10, tSec));
  const { restTip, pickupPos, placementPos, gripperOpenSpread, gripperClosedSpread } =
    INTERACTIVE_ROBOT;

  const hoverPickup: readonly [number, number, number] = [pickupPos[0], pickupPos[1] + 0.22, pickupPos[2]];
  const hoverPlace: readonly [number, number, number] = [placementPos[0], placementPos[1] + 0.24, placementPos[2]];
  const transferApex: readonly [number, number, number] = [
    (pickupPos[0] + placementPos[0]) / 2,
    Math.max(hoverPickup[1], hoverPlace[1]) + 0.14,
    (pickupPos[2] + placementPos[2]) / 2,
  ];

  let tip: [number, number, number];
  let gripperSpread: number = gripperOpenSpread;
  let attachment: RobotPoseResult['attachment'] = 'at-pickup';

  if (t < 1.3) {
    tip = [...restTip];
  } else if (t < 2.4) {
    const u = easeInOutCubic(range01(t, 1.3, 2.4));
    tip = [
      lerp(restTip[0], hoverPickup[0], u),
      lerp(restTip[1], hoverPickup[1], u),
      lerp(restTip[2], hoverPickup[2], u),
    ];
  } else if (t < 3.2) {
    const u = easeInOutCubic(range01(t, 2.4, 3.2));
    tip = [
      hoverPickup[0],
      lerp(hoverPickup[1], pickupPos[1], u),
      hoverPickup[2],
    ];
  } else if (t < 4.0) {
    tip = [...pickupPos];
    const u = easeInOutCubic(range01(t, 3.2, 3.75));
    gripperSpread = lerp(gripperOpenSpread, gripperClosedSpread, u);
    attachment = t >= 3.7 ? 'attached-to-gripper' : 'at-pickup';
  } else if (t < 4.8) {
    const u = easeInOutCubic(range01(t, 4.0, 4.8));
    tip = [
      pickupPos[0],
      lerp(pickupPos[1], hoverPickup[1], u),
      pickupPos[2],
    ];
    gripperSpread = gripperClosedSpread;
    attachment = 'attached-to-gripper';
  } else if (t < 6.6) {
    const u = easeInOutCubic(range01(t, 4.8, 6.6));
    if (u < 0.5) {
      const s = easeInOutCubic(u * 2);
      tip = [
        lerp(hoverPickup[0], transferApex[0], s),
        lerp(hoverPickup[1], transferApex[1], s),
        lerp(hoverPickup[2], transferApex[2], s),
      ];
    } else {
      const s = easeInOutCubic((u - 0.5) * 2);
      tip = [
        lerp(transferApex[0], hoverPlace[0], s),
        lerp(transferApex[1], hoverPlace[1], s),
        lerp(transferApex[2], hoverPlace[2], s),
      ];
    }
    gripperSpread = gripperClosedSpread;
    attachment = 'attached-to-gripper';
  } else if (t < 7.5) {
    const u = easeInOutCubic(range01(t, 6.6, 7.5));
    tip = [
      hoverPlace[0],
      lerp(hoverPlace[1], placementPos[1], u),
      hoverPlace[2],
    ];
    gripperSpread = gripperClosedSpread;
    attachment = 'attached-to-gripper';
  } else if (t < 8.2) {
    tip = [...placementPos];
    const u = easeInOutCubic(range01(t, 7.5, 7.95));
    gripperSpread = lerp(gripperClosedSpread, gripperOpenSpread, u);
    attachment = 'at-placement';
  } else if (t < 9.0) {
    const u = easeInOutCubic(range01(t, 8.2, 9.0));
    tip = [
      lerp(placementPos[0], restTip[0], u),
      lerp(placementPos[1], restTip[1], u),
      lerp(placementPos[2], restTip[2], u),
    ];
    gripperSpread = gripperOpenSpread;
    attachment = 'at-placement';
  } else {
    tip = [...restTip];
    gripperSpread = gripperOpenSpread;
    attachment = 'at-placement';
  }

  const ik = solveInteractiveRobotIK(tip[0], tip[1], tip[2]);
  return {
    ...ik,
    gripperSpread,
    attachment,
    tipWorldLocal: tip,
  };
}
