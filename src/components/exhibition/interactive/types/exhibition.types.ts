export type Vec3 = readonly [number, number, number];

export type ExhibitionThemeId =
  | 'computing-ai'
  | 'robotics-mechatronics'
  | 'mechanical-engineering'
  | 'electronics-communication'
  | 'civil-engineering'
  | 'biotechnology-healthcare'
  | 'energy-sustainability';

export type ExhibitionLifecycleState =
  | 'IDLE'
  | 'INITIALIZING'
  | 'READY'
  | 'TRANSITIONING'
  | 'PLAYING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'MANUAL_MODE'
  | 'TOUR_MODE'
  | 'RESETTING'
  | 'FALLBACK'
  | 'ERROR';

export type ExhibitionQualityTier = 'HIGH' | 'BALANCED' | 'LOW' | 'FALLBACK';

export type CameraViewMode = 'overview' | 'stall' | 'closeup';

export type CameraDomainState =
  | 'OVERVIEW'
  | 'TRANSITIONING'
  | 'FOCUSED'
  | 'DEMONSTRATION'
  | 'MANUAL'
  | 'RESETTING';

export type PlaybackDomainState =
  | 'IDLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'RESETTING';

export type ExperienceMode =
  | 'INDIVIDUAL'
  | 'GUIDED_TOUR'
  | 'MANUAL_EXPLORATION';

export type TourStage = 'idle' | 'opening' | 'zone' | 'transition' | 'closing' | 'completed';

export interface ManualCameraCommand {
  readonly id: number;
  readonly kind: 'rotateLeft' | 'rotateRight' | 'zoomIn' | 'zoomOut' | 'reset';
}

export interface CameraPreset {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
  readonly transitionDuration: number;
}

export interface CameraAnchorSet {
  readonly overview: CameraPreset;
  readonly primary: CameraPreset;
  readonly closeUp: CameraPreset;
  readonly approachDirection: Vec3;
  readonly retreatDirection: Vec3;
}

export interface StallDimensions {
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly counterWidth: number;
  readonly counterHeight: number;
  readonly counterDepth: number;
}
