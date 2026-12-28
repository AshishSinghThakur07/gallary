import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
  Vec3,
} from '../../types/illustration.types';

/**
 * Single authoritative dimensions for IA-02: Robotics & Mechatronics.
 * Workstation top deck lies strictly at y = 0.000. All parts stack upward
 * deterministically with verified analytical IK reach margins and zero overlap.
 */
export const ROBOTICS_DURATION_MS = 7000;
export const ROBOTICS_DURATION_SEC = 7.0;
export const ROBOTICS_STATIC_SEC = 5.85;

export const ROBOTICS_LAYOUT = {
  floorY: -0.16,
  workstation: {
    center: [-0.08, 0.0, 0.0] as Vec3,
    width: 2.86,
    depth: 1.56,
    thickness: 0.16, // y: [-0.160, 0.000]
  },
  robot: {
    basePos: [-0.78, 0.0, 0.0] as Vec3,
    baseHeight: 0.075, // bolted mounting flange
    turretHeight: 0.37, // shoulder pivot at y = 0.445
    shoulderPivotY: 0.445,
    upperLen: 0.96,
    foreLen: 0.88,
    gripperDrop: 0.24, // wrist pitch pivot -> workpiece center (TCP)
    fingerThickness: 0.024,
    workpieceSize: [0.16, 0.12, 0.16] as Vec3, // halfDepth = 0.080
    // Exact flush contact: 0.080 + 0.012 = 0.092 (zero overlap, zero air gap)
    gripperClosedSpread: 0.092,
    gripperOpenSpread: 0.148,
    restTip: [-0.04, 0.72, 0.0] as Vec3,
  },
  pickup: {
    center: [0.54, 0.0, 0.42] as Vec3,
    padSize: 0.42,
    padHeight: 0.055, // top surface y = 0.055
    workpieceCenter: [0.54, 0.115, 0.42] as Vec3, // 0.055 + 0.060
  },
  fixture: {
    center: [0.5, 0.0, -0.4] as Vec3,
    padSize: 0.46,
    padHeight: 0.075, // top surface y = 0.075
    workpieceCenter: [0.5, 0.135, -0.4] as Vec3, // 0.075 + 0.060
  },
} as const;

export const ROBOTICS_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [2.75, 2.35, 4.45],
    target: [-0.02, 0.56, 0.02],
    fov: 35,
  },
  mobile: {
    position: [3.2, 2.75, 5.25],
    target: [-0.02, 0.58, 0.02],
    fov: 39,
  },
  minAspectForDesktop: 1.22,
};

export const ROBOTICS_DEFINITION: IllustrationDefinition = {
  id: 'robotics-mechatronics',
  zoneCode: 'ZONE 02',
  title: 'Robotics & Mechatronics',
  subtitle: 'Precision in Motion',
  description:
    'Inspect articulated six-axis kinematics, precision end-effector control and automated component assembly.',
  frameMetaLeft: 'ZONE 02 / ROBOTICS & MECHATRONICS',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Industrial robotic assembly and precision automation.',
  durationMs: ROBOTICS_DURATION_MS,
  durationSec: ROBOTICS_DURATION_SEC,
  staticCompletionSec: ROBOTICS_STATIC_SEC,
  accessibilityDescription:
    'Seven-second animated technical illustration of a six-axis industrial robotic arm detecting a metallic workpiece on a pickup platform, gripping it flush with a two-finger parallel gripper, transferring it smoothly via inverse kinematics, aligning and seating it into a precision assembly fixture, releasing it, verifying completion, and returning seamlessly to rest.',
  stages: [
    {
      id: 'init',
      startSec: 0.0,
      endSec: 0.7,
      label: 'Scene 01 — Robotic System Initialization',
      shortLabel: 'System Init',
      summary:
        'Six-axis robotic arm powers up in its neutral resting pose as the base ring indicator activates.',
    },
    {
      id: 'approach',
      startSec: 0.7,
      endSec: 1.6,
      label: 'Scene 02 — Target Detection and Approach',
      shortLabel: 'Target Approach',
      summary:
        'An optical pickup indicator identifies the metallic workpiece while coordinated joints sweep into hover alignment.',
    },
    {
      id: 'grip',
      startSec: 1.6,
      endSec: 2.4,
      label: 'Scene 03 — Precision Gripping',
      shortLabel: 'Precision Grip',
      summary:
        'The parallel gripper descends vertically, opens symmetrically, and closes flush around the workpiece.',
    },
    {
      id: 'transfer',
      startSec: 2.4,
      endSec: 3.7,
      label: 'Scene 04 — Robotic Transfer',
      shortLabel: 'Smooth Transfer',
      summary:
        'Shoulder, elbow and wrist joints coordinate smoothly along an obstacle-free arc carrying the component.',
    },
    {
      id: 'assembly',
      startSec: 3.7,
      endSec: 5.1,
      label: 'Scene 05 — Precision Assembly',
      shortLabel: 'Fixture Placement',
      summary:
        'The wrist aligns the part vertically and seats it accurately inside the machined assembly fixture.',
    },
    {
      id: 'verify',
      startSec: 5.1,
      endSec: 6.15,
      label: 'Scene 06 — Release and Verification',
      shortLabel: 'Verified Complete',
      summary:
        'The gripper opens and retracts as the fixture status indicator confirms completed placement.',
    },
    {
      id: 'restore',
      startSec: 6.15,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'The arm returns smoothly to its resting pose while the workpiece cross-fades cleanly back to pickup.',
    },
  ],
};
