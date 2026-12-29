/**
 * Shared type contracts for the reusable RRGI EXHIBITION 2026
 * engineering illustration system (IA-01 through IA-07).
 */

export type IllustrationId =
  | 'computing-ai'
  | 'robotics-mechatronics'
  | 'mechanical-engineering'
  | 'electronics-communication'
  | 'civil-engineering'
  | 'biotechnology-healthcare'
  | 'energy-sustainability';

export type IllustrationQualityTier = 'HIGH' | 'BALANCED' | 'LOW' | 'FALLBACK';

export type IllustrationPlaybackStatus =
  | 'idle'
  | 'preparing'
  | 'playing'
  | 'paused'
  | 'suspended'
  | 'fallback';

export type Vec3 = readonly [number, number, number];

export interface IllustrationCameraPose {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
}

export interface ResponsiveCameraRigConfig {
  readonly desktop: IllustrationCameraPose;
  readonly mobile: IllustrationCameraPose;
  readonly minAspectForDesktop: number;
}

export interface IllustrationStageMarker {
  readonly id: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly summary: string;
}

export interface IllustrationDefinition {
  readonly id: IllustrationId;
  readonly zoneCode: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly frameMetaLeft: string;
  readonly frameMetaRight: string;
  readonly caption: string;
  readonly durationMs: number;
  readonly durationSec: number;
  readonly staticCompletionSec: number;
  readonly stages: readonly IllustrationStageMarker[];
  readonly accessibilityDescription: string;
}

export interface IllustrationControllerSnapshot {
  readonly activeId: IllustrationId;
  readonly status: IllustrationPlaybackStatus;
  readonly isPlaying: boolean;
  readonly isVisible: boolean;
  readonly isTabHidden: boolean;
  readonly isReady: boolean;
  readonly isReducedMotion: boolean;
  readonly stageIndex: number;
  readonly stageLabel: string;
  readonly statusAnnouncement: string;
}

export interface IllustrationClock {
  readonly durationSec: number;
  getTime: () => number;
  setTime: (timeSec: number) => void;
  setRate: (rate: number) => void;
  advance: (deltaSec: number) => number;
  reset: (timeSec?: number) => void;
}
