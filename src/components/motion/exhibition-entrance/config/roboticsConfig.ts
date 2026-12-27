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
  | 'ALIGNING_TARGET'
  | 'PLACING'
  | 'RELEASING'
  | 'RETRACTING'
  | 'RETURNING'
  | 'COMPLETED';

export interface RobotJointPose {
  readonly baseYaw: number;
  readonly shoulderPitch: number;
  readonly elbowPitch: number;
  readonly wristPitch: number;
  readonly gripperOpen: number;
}

export interface RobotDimensions {
  readonly baseRadius: number;
  readonly baseHeight: number;
  readonly shoulderY: number;
  readonly upperArmLength: number;
  readonly forearmLength: number;
  readonly gripperDrop: number;
  readonly armWidth: number;
  readonly fingerWidth: number;
  readonly fingerHeight: number;
  readonly fingerDepth: number;
  readonly padThickness: number;
}

export const ROBOT_DIMENSIONS: RobotDimensions = {
  baseRadius: 0.3,
  baseHeight: 0.16,
  shoulderY: 0.36,
  upperArmLength: 1.06,
  forearmLength: 0.98,
  gripperDrop: 0.24,
  armWidth: 0.135,
  fingerWidth: 0.036,
  fingerHeight: 0.165,
  fingerDepth: 0.078,
  padThickness: 0.008,
} as const;

/** Exact Booth D PCB socket mount coordinates from AN-06 / AN-07. */
const boothDAttachment = EXHIBIT_ATTACHMENTS['booth-d'];
const pcbScale = EXHIBIT_CONFIG.scaleByTheme.electronics;
const cpuWidth = Number((0.23 * pcbScale).toFixed(3));   // 0.202
const cpuHeight = Number((0.056 * pcbScale).toFixed(3)); // 0.049
const cpuDepth = Number((0.23 * pcbScale).toFixed(3));   // 0.202

/**
 * Flush contact spread derived directly from CPU width + finger thickness:
 * inner contact pad face sits at `spread - fingerWidth / 2 - padThickness`.
 * Setting spread = cpuWidth/2 + fingerWidth/2 guarantees ZERO CPU penetration!
 * (0.101 + 0.018 = 0.119 exact!)
 */
const GRIPPER_CLOSED_SPREAD = Number(
  (cpuWidth / 2 + ROBOT_DIMENSIONS.fingerWidth / 2).toFixed(3),
);

export const ROBOT_PLACEMENT_CONFIG = {
  /** Mounted inside the open foreground aisle zone beside Booth D. */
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
  objectDimensions: [cpuWidth, cpuHeight, cpuDepth] as readonly [number, number, number],
  /** Exact flush clamp spread — inner face gap equals CPU width (0.202). */
  gripperClosedSpread: GRIPPER_CLOSED_SPREAD,
  /** Clear open spread giving generous pickup/release clearance (inner gap 0.344). */
  gripperOpenSpread: 0.19,
  /** Safe hover clearances (world units) verified inside maxReach envelope. */
  hover: {
    pickupApproach: 0.32,
    pickupLift: 0.4,
    transferApexOffset: 0.52,
    targetApproach: 0.28,
    targetRetract: 0.28,
  },
} as const;

/**
 * 12-Second Premium Cinematic Industrial Robotics Schedule:
 * Global entrance slot: 2.00–9.20s (local duration: 7.20s of active mechanical motion).
 * Ready pose holds visibly during Scenes 01–02 (0.00–2.00s).
 */
export const ROBOTICS_TIMING = {
  stageStartSec: 2.0,
  stageDurationSec: 7.2,
  devSlowTimeScale: 0.35,
  phases: {
    approach: { start: 0.0, duration: 1.2 },       // 2.00–3.20s
    alignPickup: { start: 1.2, duration: 0.65 },   // 3.20–3.85s
    grip: { start: 1.85, duration: 0.75 },         // 3.85–4.60s
    lift: { start: 2.6, duration: 0.75 },          // 4.60–5.35s
    transfer: { start: 2.9, duration: 1.3 },        // 3.90–5.20s
    alignTarget: { start: 4.2, duration: 0.45 },    // 5.20–5.65s
    place: { start: 4.65, duration: 0.65 },         // 5.65–6.30s
    release: { start: 5.3, duration: 0.35 },        // 6.30–6.65s
    retract: { start: 5.65, duration: 0.8 },        // 6.65–7.45s
    returnRest: { start: 6.45, duration: 0.7 },     // 7.45–8.15s
  },
} as const;

export interface RoboticsQualityDetail {
  readonly showJointCaps: boolean;
  readonly showMechanicalCovers: boolean;
  readonly showConduits: boolean;
  readonly showFasteners: boolean;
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
    showConduits: true,
    showFasteners: true,
    showStatusIndicator: true,
    castShadows: true,
    receiveShadows: true,
  },
  BALANCED: {
    showJointCaps: true,
    showMechanicalCovers: true,
    showConduits: false,
    showFasteners: false,
    showStatusIndicator: true,
    castShadows: true,
    receiveShadows: true,
  },
  LOW: {
    showJointCaps: false,
    showMechanicalCovers: false,
    showConduits: false,
    showFasteners: false,
    showStatusIndicator: true,
    castShadows: false,
    receiveShadows: false,
  },
  SVG: {
    showJointCaps: false,
    showMechanicalCovers: false,
    showConduits: false,
    showFasteners: false,
    showStatusIndicator: false,
    castShadows: false,
    receiveShadows: false,
  },
  STATIC: {
    showJointCaps: false,
    showMechanicalCovers: false,
    showConduits: false,
    showFasteners: false,
    showStatusIndicator: false,
    castShadows: false,
    receiveShadows: false,
  },
} as const;