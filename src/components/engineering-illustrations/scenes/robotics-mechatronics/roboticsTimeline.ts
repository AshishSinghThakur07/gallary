import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';
import { smootherstep01 } from '../../motion/motionProfiles';
import {
  ROBOTICS_CAMERA_RIG,
  ROBOTICS_DURATION_SEC,
  ROBOTICS_LAYOUT,
} from './roboticsConfig';

export interface RoboticsIKSolution {
  baseYaw: number;
  shoulderPitch: number;
  elbowPitch: number;
  wristPitch: number;
  clamped: boolean;
}

export interface RoboticsFrameState extends RoboticsIKSolution {
  timeSec: number;
  forearmRoll: number;
  toolRoll: number;
  gripperSpread: number;
  attachment: 'at-pickup' | 'attached-to-gripper' | 'at-placement';
  workpieceOpacity: number;
  tipTarget: readonly [number, number, number];
  baseIndicator: number;
  sensorBeamOpacity: number;
  fixtureVerified: number;
  camera: IllustrationCameraPose;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function seg01(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function easeInOutCubic(x: number): number {
  return smootherstep01(x);
}

function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Analytical 2-link planar IK solver (elbow-up industrial configuration) with
 * rotating base (Axis 1) and downward-locked pitch wrist (Axis 5).
 * Local +Y points straight up at pitch = 0; positive Z rotation tilts +Y toward -X.
 */
export function solveRoboticsIK(
  targetX: number,
  targetY: number,
  targetZ: number,
): RoboticsIKSolution {
  const [bx, , bz] = ROBOTICS_LAYOUT.robot.basePos;
  const dx = targetX - bx;
  const dz = targetZ - bz;
  const baseYaw = Math.atan2(-dz, dx);

  const r = Math.hypot(dx, dz);
  const wy =
    targetY +
    ROBOTICS_LAYOUT.robot.gripperDrop -
    ROBOTICS_LAYOUT.robot.shoulderPivotY;

  const L1 = ROBOTICS_LAYOUT.robot.upperLen;
  const L2 = ROBOTICS_LAYOUT.robot.foreLen;
  const maxReach = L1 + L2 - 0.03;
  const minReach = Math.abs(L1 - L2) + 0.06;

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

  const cosElbow = Math.max(
    -1,
    Math.min(1, (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2)),
  );
  const elbowAngle = -Math.acos(cosElbow); // elbow-up negative bend
  const k1 = L1 + L2 * Math.cos(elbowAngle);
  const k2 = L2 * Math.sin(elbowAngle);
  const thetaFromX = Math.atan2(cy, cr) - Math.atan2(k2, k1);

  const shoulderPitch = thetaFromX - Math.PI / 2;
  const elbowPitch = elbowAngle;
  // Keeps gripper pointing vertically straight down (-Y world axis)
  const wristPitch = -(shoulderPitch + elbowPitch) - Math.PI;

  return { baseYaw, shoulderPitch, elbowPitch, wristPitch, clamped };
}

/**
 * Pure deterministic evaluator for the exact 7.000-second IA-02 timeline:
 *   0.00–0.70s  Scene 01 — Robotic System Initialization
 *   0.70–1.60s  Scene 02 — Target Detection and Approach
 *   1.60–2.40s  Scene 03 — Precision Gripping
 *   2.40–3.70s  Scene 04 — Robotic Transfer
 *   3.70–5.10s  Scene 05 — Precision Assembly
 *   5.10–6.15s  Scene 06 — Release and Verification
 *   6.15–7.00s  Scene 07 — Seamless Loop Restoration
 *
 * Guarantees exact equality between t = 0.000 and t = 7.000 on every field.
 */
export function evaluateRoboticsTimeline(
  rawTimeSec: number,
  isDesktopAspect = true,
  rig: ResponsiveCameraRigConfig = ROBOTICS_CAMERA_RIG,
): RoboticsFrameState {
  // After 7.0s intro, continuously loop automated pick -> arc transfer -> place -> reset every 2.0s!
  const isLive = rawTimeSec >= ROBOTICS_DURATION_SEC;
  const t = isLive
    ? 1.0 + ((((rawTimeSec - ROBOTICS_DURATION_SEC) % 2.0) + 2.0) % 2.0) / 2.0 * 5.8
    : Math.max(0, Math.min(ROBOTICS_DURATION_SEC, rawTimeSec));
  const { restTip, gripperOpenSpread, gripperClosedSpread } = ROBOTICS_LAYOUT.robot;
  const pickup = ROBOTICS_LAYOUT.pickup.workpieceCenter;
  const place = ROBOTICS_LAYOUT.fixture.workpieceCenter;
  const [bx, , bz] = ROBOTICS_LAYOUT.robot.basePos;
  const pickupYaw = Math.atan2(-(pickup[2] - bz), pickup[0] - bx);
  const placeYaw = Math.atan2(-(place[2] - bz), place[0] - bx);

  const hoverPickup: readonly [number, number, number] = [pickup[0], pickup[1] + 0.34, pickup[2]];
  const hoverPlace: readonly [number, number, number] = [place[0], place[1] + 0.36, place[2]];
  const transferApex: readonly [number, number, number] = [
    (pickup[0] + place[0]) * 0.5 - 0.12,
    Math.max(hoverPickup[1], hoverPlace[1]) + 0.22,
    (pickup[2] + place[2]) * 0.5,
  ];

  let tip: [number, number, number];
  let gripperSpread: number;
  let attachment: RoboticsFrameState['attachment'] = 'at-pickup';
  let forearmRoll = 0;
  let toolRoll: number;
  let workpieceOpacity = 1;

  if (t < 0.7) {
    // Scene 01 — Neutral rest + subtle wrist self-check micro-motion (zero at 0.00 & 0.70)
    tip = [...restTip];
    const check = Math.sin(seg01(t, 0.18, 0.62) * Math.PI);
    toolRoll = check * 0.18;
    gripperSpread = lerp(gripperOpenSpread, gripperClosedSpread + 0.025, check * 0.55);
  } else if (t < 1.6) {
    // Scene 02 — Coordinated sweep from rest to hover directly above pickup
    const u = easeInOutCubic(seg01(t, 0.7, 1.6));
    tip = [
      lerp(restTip[0], hoverPickup[0], u),
      lerp(restTip[1], hoverPickup[1], u),
      lerp(restTip[2], hoverPickup[2], u),
    ];
    toolRoll = lerp(0, pickupYaw, u);
    gripperSpread = gripperOpenSpread;
  } else if (t < 2.4) {
    // Scene 03 — Vertical descent (1.60–2.02), precision jaw close (2.02–2.28), lock & pause
    const drop = easeInOutCubic(seg01(t, 1.6, 2.02));
    tip = [hoverPickup[0], lerp(hoverPickup[1], pickup[1], drop), hoverPickup[2]];
    const grip = easeInOutCubic(seg01(t, 2.02, 2.28));
    gripperSpread = lerp(gripperOpenSpread, gripperClosedSpread, grip);
    // Keep parallel jaws strictly square with pickup alignment guides (worldYaw = baseYaw - toolRoll = 0)
    toolRoll = pickupYaw;
    attachment = t >= 2.28 ? 'attached-to-gripper' : 'at-pickup';
  } else if (t < 3.7) {
    // Scene 04 — Vertical lift (2.40–2.76) + smooth obstacle-free arc transfer (2.76–3.70)
    if (t < 2.76) {
      const lift = easeInOutCubic(seg01(t, 2.4, 2.76));
      tip = [pickup[0], lerp(pickup[1], hoverPickup[1], lift), pickup[2]];
      toolRoll = pickupYaw;
    } else {
      const u = seg01(t, 2.76, 3.7);
      if (u < 0.5) {
        const s = easeInOutSine(u * 2);
        tip = [
          lerp(hoverPickup[0], transferApex[0], s),
          lerp(hoverPickup[1], transferApex[1], s),
          lerp(hoverPickup[2], transferApex[2], s),
        ];
      } else {
        const s = easeInOutSine((u - 0.5) * 2);
        tip = [
          lerp(transferApex[0], hoverPlace[0], s),
          lerp(transferApex[1], hoverPlace[1], s),
          lerp(transferApex[2], hoverPlace[2], s),
        ];
      }
      toolRoll = lerp(pickupYaw, placeYaw, easeInOutCubic(u));
    }
    gripperSpread = gripperClosedSpread;
    attachment = 'attached-to-gripper';
  } else if (t < 5.1) {
    // Scene 05 — Controlled alignment (3.70–4.02) + vertical placement descent (4.02–4.82) + settle
    const drop = easeInOutCubic(seg01(t, 4.02, 4.82));
    tip = [hoverPlace[0], lerp(hoverPlace[1], place[1], drop), hoverPlace[2]];
    toolRoll = placeYaw;
    gripperSpread = gripperClosedSpread;
    attachment = t < 5.05 ? 'attached-to-gripper' : 'at-placement';
  } else if (t < 6.15) {
    // Scene 06 — Jaw release (5.10–5.38), clean vertical retract (5.38–5.88), hold verify
    const open = easeInOutCubic(seg01(t, 5.1, 5.38));
    const retract = easeInOutCubic(seg01(t, 5.38, 5.88));
    tip = [place[0], lerp(place[1], hoverPlace[1], retract), place[2]];
    gripperSpread = lerp(gripperClosedSpread, gripperOpenSpread, open);
    toolRoll = lerp(placeYaw, 0, easeInOutSine(seg01(t, 5.45, 6.15)));
    attachment = 'at-placement';
  } else {
    // Scene 07 (6.15–7.00) — Smooth return to exact resting pose + graceful workpiece reset crossfade
    const ret = easeInOutCubic(seg01(t, 6.15, 7.0));
    tip = [
      lerp(hoverPlace[0], restTip[0], ret),
      lerp(hoverPlace[1], restTip[1], ret),
      lerp(hoverPlace[2], restTip[2], ret),
    ];
    gripperSpread = gripperOpenSpread;
    toolRoll = 0;
    forearmRoll = 0;

    // Cross-fade workpiece down on fixture -> reposition cleanly -> fade back in on pickup
    if (t < 6.46) {
      attachment = 'at-placement';
      workpieceOpacity = 1;
    } else if (t < 6.64) {
      attachment = 'at-placement';
      workpieceOpacity = 1 - easeInOutSine(seg01(t, 6.46, 6.64));
    } else if (t < 6.84) {
      attachment = 'at-pickup';
      workpieceOpacity = easeInOutSine(seg01(t, 6.64, 6.84));
    } else {
      attachment = 'at-pickup';
      workpieceOpacity = 1;
    }
  }

  const ik = solveRoboticsIK(tip[0], tip[1], tip[2]);

  // --- Restrained Industrial Indicators (zero at t=0.00 and t=7.00) ---
  const baseIndicator =
    easeOutCubic(seg01(t, 0.14, 0.55)) * (1 - easeInOutCubic(seg01(t, 6.65, 7.0)));
  const sensorBeamOpacity =
    easeOutCubic(seg01(t, 0.85, 1.15)) * (1 - easeInOutCubic(seg01(t, 2.05, 2.35)));
  const fixtureVerified =
    easeOutCubic(seg01(t, 5.18, 5.45)) * (1 - easeInOutCubic(seg01(t, 6.48, 6.72)));

  // --- Camera Choreography (strictly exact base pose at t=0.000 & t=7.000) ---
  const base = isDesktopAspect ? rig.desktop : rig.mobile;
  const invRestore = 1 - easeInOutSine(seg01(t, 6.15, 7.0));
  const pickupBias =
    easeInOutSine(seg01(t, 0.8, 1.9)) * (1 - easeInOutSine(seg01(t, 2.55, 3.65)));
  const transferBias =
    easeInOutSine(seg01(t, 2.4, 3.65)) * (1 - easeInOutSine(seg01(t, 4.1, 5.1)));
  const assemblyBias =
    easeInOutSine(seg01(t, 3.85, 4.45)) * (1 - easeInOutSine(seg01(t, 5.25, 6.15)));

  const camScale = isDesktopAspect ? 1 : 1.05;
  const posX =
    base.position[0] +
    (pickupBias * -0.18 + transferBias * 0.08 + assemblyBias * -0.14) * invRestore * camScale;
  const posY =
    base.position[1] +
    (pickupBias * -0.2 + assemblyBias * -0.22 + transferBias * 0.08) * invRestore;
  const posZ =
    base.position[2] +
    (pickupBias * -0.52 + assemblyBias * -0.58 - transferBias * 0.14) * invRestore * camScale;

  const tgtX = base.target[0] + (pickupBias * 0.18 + assemblyBias * 0.16) * invRestore;
  const tgtY = base.target[1] + (pickupBias * -0.12 + assemblyBias * -0.12) * invRestore;
  const tgtZ = base.target[2] + (pickupBias * 0.14 + assemblyBias * -0.16) * invRestore;
  const fov = base.fov + (pickupBias * -1.4 + assemblyBias * -1.6) * invRestore;

  return {
    timeSec: t,
    ...ik,
    forearmRoll,
    toolRoll,
    gripperSpread,
    attachment,
    workpieceOpacity,
    tipTarget: tip,
    baseIndicator,
    sensorBeamOpacity,
    fixtureVerified,
    camera: {
      position: [posX, posY, posZ],
      target: [tgtX, tgtY, tgtZ],
      fov,
    },
  };
}
