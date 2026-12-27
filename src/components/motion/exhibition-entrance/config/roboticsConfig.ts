import { PLATFORM_CONFIG } from './platformConfig';
import { EXHIBIT_CONFIG } from './exhibitConfig';
import type { RenderingQualityTier } from '../types/entrance.types';
import type { Vec3 } from '../types/scene.types';
import { EXHIBIT_ATTACHMENTS } from '../utils/stallGeometry';

export type RoboticAssemblyState =
  | 'READY'
  | 'APPROACHING'
  | 'ALIGNING'
  | 'GRIPPING'
  | 'HOLDING'
  | 'TRANSFERRING'
  | 'PLACING'
  | 'RELEASING'
  | 'RETRACTING'
  | 'COMPLETED';

export interface RobotJointPose {
  readonly baseYaw: number;
  readonly shoulderPitch: number;
  readonly elbowPitch: number;
  readonly wristPitch: number;
  readonly gripperOpen: number; // half-separation offset from center (0.12 = closed around CPU, 0.22 = open)
}

export interface RobotDimensions {
  readonly baseRadius: number;
  readonly baseHeight: number;
  readonly shoulderY: number;
  readonly upperArmLength: number;
  readonly forearmLength: number;
  readonly gripperDrop: number;
  readonly armWidth: number;
}

export const ROBOT_DIMENSIONS: RobotDimensions = {
  baseRadius: 0.28,
  baseHeight: 0.16,
  shoulderY: 0.34,
  upperArmLength: 1.05,
  forearmLength: 0.96,
  gripperDrop: 0.24,
  armWidth: 0.13,
} as const;

/** Exact Booth D PCB socket mount coordinates from AN-06 / AN-07. */
const boothDAttachment = EXHIBIT_ATTACHMENTS['booth-d'];
const pcbScale = EXHIBIT_CONFIG.scaleByTheme.electronics;

export const ROBOT_PLACEMENT_CONFIG = {
  /** Mounted inside the open foreground aisle zone beside Booth D (zero walkway block). */
  robotWorldPos: [-2.45, PLATFORM_CONFIG.elevations.floorTop, 1.18] as Vec3,
  /** Compact component preparation tray positioned within comfortable arm reach. */
  pickupStationWorldPos: [-1.55, PLATFORM_CONFIG.elevations.floorTop, 0.85] as Vec3,
  pickupTrayHeight: 0.44,
  /** Final exact world coordinates of the CPU package resting flush on Booth D PCB socket. */
  targetWorldPos: [
    boothDAttachment.mainExhibitWorldPos[0],
    Number((boothDAttachment.surfaceY + 0.106 * pcbScale).toFixed(3)),
    boothDAttachment.mainExhibitWorldPos[2],
  ] as Vec3,
  /** Semiconductor processor package dimensions (matches Booth D PCB socket). */
  objectDimensions: [
    Number((0.23 * pcbScale).toFixed(3)),
    Number((0.056 * pcbScale).toFixed(3)),
    Number((0.23 * pcbScale).toFixed(3)),
  ] as readonly [number, number, number],
  /** Gripper finger half-spread (closed clamps snugly around CPU width; open clears safely). */
  gripperClosedSpread: 0.106,
  gripperOpenSpread: 0.19,
} as const;

/**
 * Global entrance timeline window: 1.45–2.70s (local duration: 1.25s).
 * Designed to overlap stall completion & exhibit assembly cleanly inside the
 * ~4-second cinematic target without rushing the pick-and-place readability.
 */
export const ROBOTICS_TIMING = {
  stageDurationSec: 1.25,
  devSlowTimeScale: 0.22,
  phases: {
    approach: { start: 0.0, duration: 0.28 },
    align: { start: 0.28, duration: 0.14 },
    grip: { start: 0.42, duration: 0.09 },
    lift: { start: 0.51, duration: 0.15 },
    transfer: { start: 0.66, duration: 0.24 },
    place: { start: 0.9, duration: 0.14 },
    release: { start: 1.04, duration: 0.08 },
    retract: { start: 1.12, duration: 0.13 },
  },
} as const;

export interface RoboticsQualityDetail {
  readonly showJointCaps: boolean;
  readonly showMechanicalCovers: boolean;
  readonly showStatusIndicator: boolean;
  readonly castShadows: boolean;
  readonly receiveShadows: boolean;
}

export const ROBOTICS_QUALITY_DETAILS: Readonly<
  Record<RenderingQualityTier, RoboticsQualityDetail>
> = {
  HIGH: {
    showJointCaps: true,
    showMechanicalCovers: true,
    showStatusIndicator: true,
    castShadows: true,
    receiveShadows: true,
  },
  BALANCED: {
    showJointCaps: true,
    showMechanicalCovers: false,
    showStatusIndicator: true,
    castShadows: false,
    receiveShadows: true,
  },
  LOW: {
    showJointCaps: false,
    showMechanicalCovers: false,
    showStatusIndicator: true,
    castShadows: false,
    receiveShadows: false,
  },
  SVG: {
    showJointCaps: false,
    showMechanicalCovers: false,
    showStatusIndicator: false,
    castShadows: false,
    receiveShadows: false,
  },
  STATIC: {
    showJointCaps: false,
    showMechanicalCovers: false,
    showStatusIndicator: false,
    castShadows: false,
    receiveShadows: false,
  },
} as const;
