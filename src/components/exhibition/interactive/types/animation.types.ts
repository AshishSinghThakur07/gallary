import type { CameraPreset, ExhibitionThemeId } from './exhibition.types';

export type DemonstrationId =
  | 'demo-computing-ai'
  | 'demo-robotics-mechatronics'
  | 'demo-mechanical-engineering'
  | 'demo-electronics-communication'
  | 'demo-civil-engineering'
  | 'demo-biotechnology-healthcare'
  | 'demo-energy-sustainability';

export interface PlaybackState {
  readonly isPlaying: boolean;
  readonly isPaused: boolean;
  readonly progress: number;
  readonly rate: number;
  readonly activeDemoId: DemonstrationId | null;
}

export interface CameraTransitionRequest {
  readonly id: number;
  readonly preset: CameraPreset;
  readonly duration: number;
  readonly immediate: boolean;
  readonly onComplete?: () => void;
}

export interface DemonstrationRegistration {
  readonly id: DemonstrationId;
  readonly themeId: ExhibitionThemeId;
  readonly durationSec: number;
  readonly buildTimeline: () => gsap.core.Timeline;
}
