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

export interface ModelAnchorSpec {
  readonly id: string;
  /** Position relative to the stall local coordinate system (floorTop = y: 0). */
  readonly localPosition: Vec3;
  readonly description: string;
}

export interface SignageSpec {
  readonly zoneLabel: string;
  readonly fasciaTitle: string;
  /** Optional two-line wrap split for wide headers. */
  readonly fasciaLines: readonly string[];
  readonly backwallSubtitle: string;
  readonly counterLabel: string;
}

export interface ExhibitionTheme {
  readonly id: ExhibitionThemeId;
  readonly order: number;
  readonly code: string;
  readonly slug: ExhibitionThemeId;
  readonly title: string;
  readonly shortTitle: string;
  readonly description: string;
  readonly categories: readonly string[];
  readonly accentColor: string;
  readonly accessibilityDescription: string;

  readonly transform: {
    readonly position: Vec3;
    readonly rotation: Vec3;
  };

  readonly dimensions: StallDimensions;

  readonly camera: {
    readonly position: Vec3;
    readonly target: Vec3;
    readonly fov: number;
    readonly transitionDuration: number;
  };

  readonly cameraAnchors: CameraAnchorSet;
  readonly modelAnchors: readonly ModelAnchorSpec[];
  readonly signage: SignageSpec;

  readonly demonstration: {
    readonly id: string;
    readonly title: string;
    readonly duration: number;
    /** Phase 01 foundation keeps detailed demos disabled until Phase 02. */
    readonly enabled: boolean;
  };

  readonly assets: {
    readonly model?: string;
    readonly fallback?: string;
  };
}

export interface ExhibitionSnapshot {
  readonly state: ExhibitionLifecycleState;
  readonly cameraState: CameraDomainState;
  readonly playbackState: PlaybackDomainState;
  readonly experienceMode: ExperienceMode;
  readonly activeThemeId: ExhibitionThemeId;
  readonly activeThemeIndex: number;
  readonly viewMode: CameraViewMode;
  readonly cameraPreset: CameraPreset;
  readonly zoomOffset: number;
  readonly playbackProgress: number;
  readonly demoTimeSec: number;
  readonly demoDurationSec: number;
  readonly playbackRate: number;
  readonly isDemoPlaying: boolean;
  readonly phaseLabel: string;
  readonly isTourActive: boolean;
  readonly tourStage: TourStage;
  readonly tourPaused: boolean;
  readonly tourProgress: number;
  readonly tourRemainingSec: number;
  readonly isManualControl: boolean;
  readonly manualCommand: ManualCameraCommand | null;
  readonly selectedHotspotId: string | null;
  readonly hotspotFocusedId: string | null;
  readonly statusMessage: string;
  readonly errorMessage: string | null;
}

export interface ExhibitionController {
  selectTheme(id: ExhibitionThemeId): void;

  // Authoritative demonstration playback contract
  play(): void;
  pause(): void;
  resume(): void;
  replay(): void;
  reset(): void;

  /** Normalized 0..1 seek */
  seek(progress: number): void;
  /** Seconds seek inside active demonstration */
  seekSeconds(seconds: number): void;
  beginScrub(): void;
  endScrub(): void;
  setPlaybackRate(rate: number): void;
  getDemoTimeRef(): { current: number };

  nextTheme(): void;
  previousTheme(): void;

  focusTheme(id: ExhibitionThemeId, mode?: CameraViewMode): void;
  resetCamera(): void;
  zoomIn(): void;
  zoomOut(): void;
  rotateManual(direction: 'left' | 'right'): void;

  // Manual 3D exploration (IE-15)
  enableManualMode(): void;
  disableManualMode(): void;

  // Guided exhibition tour (IE-16)
  startTour(): void;
  pauseTour(): void;
  resumeTour(): void;
  stopTour(): void;
  skipTourZone(): void;
  previousTourZone(): void;

  // Interactive engineering hotspots (IE-17)
  selectHotspot(id: string | null): void;
  focusHotspot(id: string): void;

  // Visibility suspension / lifecycle
  suspend(): void;
  restore(): void;
  markInitializing(): void;
  markReady(): void;
  markFallback(reason?: string): void;
  markError(reason: string): void;
  notifyTransitionComplete(): void;

  getSnapshot(): ExhibitionSnapshot;
  subscribe(listener: () => void): () => void;
  destroy(): void;
}
