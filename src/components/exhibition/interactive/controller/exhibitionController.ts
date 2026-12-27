import gsap from 'gsap';
import { getDemoPhaseLabel } from '../animation/demoMetadata';
import { createMasterTimelineSlot } from '../animation/masterTimeline';
import { resolveCameraPreset } from '../config/exhibitionCameraConfig';
import { getHotspotById } from '../config/exhibitionHotspots';
import {
  DEFAULT_EXHIBITION_THEME_ID,
  EXHIBITION_THEMES,
  getExhibitionThemeById,
  getExhibitionThemeIndex,
} from '../config/exhibitionThemes';
import { getGuidedTourEstimate, GUIDED_TOUR_TIMING } from '../tour/guidedTourConfig';
import { transitionExhibitionState } from './exhibitionStateMachine';
import type {
  CameraDomainState,
  CameraViewMode,
  ExhibitionController,
  ExhibitionLifecycleState,
  ExhibitionSnapshot,
  ExhibitionThemeId,
  ExperienceMode,
  ManualCameraCommand,
  PlaybackDomainState,
  TourStage,
} from '../types/exhibition.types';

/**
 * Authoritative master exhibition controller (Phase 03 / IE-13).
 *
 * Coordinates four decoupled state domains:
 *   1. Lifecycle (`state`)        — IDLE / INITIALIZING / READY / FALLBACK / ERROR
 *   2. Camera (`cameraState`)     — OVERVIEW / TRANSITIONING / FOCUSED / DEMONSTRATION / MANUAL / RESETTING
 *   3. Playback (`playbackState`) — IDLE / PLAYING / PAUSED / COMPLETED / RESETTING
 *   4. Experience (`experienceMode`) — INDIVIDUAL / GUIDED_TOUR / MANUAL_EXPLORATION
 *
 * Also drives:
 *   - ONE authoritative GSAP demonstration clock (`demoTimeRef`).
 *   - Automatic guided tour (`~76.8s`: 3s opening + 7 zones w/ 1.4s transitions + 3s closing).
 *   - Safe manual orbit mode handoff (zero GSAP / CameraControls fighting).
 *   - Interactive engineering hotspot selection & camera focusing.
 *   - Generation tokens preventing stale callbacks under rapid theme switching.
 */
export function createExhibitionController(
  initialThemeId: ExhibitionThemeId = DEFAULT_EXHIBITION_THEME_ID,
  initialViewMode: CameraViewMode = 'overview',
): ExhibitionController {
  let destroyed = false;
  const listeners = new Set<() => void>();
  const timelineSlot = createMasterTimelineSlot();

  // High-frequency ref consumed directly by R3F useFrame (zero per-frame React re-renders)
  const demoTimeRef = { current: 0 };
  let activeDemoTween: gsap.core.Timeline | null = null;
  let activeTourTimer: gsap.core.Tween | null = null;
  let tourElapsedRef = 0;
  let tourTimerStartedElapsed = 0;
  let transitionGen = 0;
  let lastEmitTs = 0;
  let manualCmdCounter = 0;

  let state: ExhibitionLifecycleState = 'IDLE';
  let cameraState: CameraDomainState = initialViewMode === 'overview' ? 'OVERVIEW' : 'FOCUSED';
  let playbackState: PlaybackDomainState = 'IDLE';
  let experienceMode: ExperienceMode = 'INDIVIDUAL';

  let activeThemeId: ExhibitionThemeId = initialThemeId;
  let viewMode: CameraViewMode = initialViewMode;
  let zoomOffset = 0;
  let playbackProgress = 0;
  let playbackRate = 1;
  let isDemoPlaying = false;
  let wasPlayingBeforeScrub = false;
  let wasPlayingBeforeSuspend = false;

  let isTourActive = false;
  let tourStage: TourStage = 'idle';
  let tourPaused = false;
  let tourProgress = 0;
  let tourRemainingSec = getGuidedTourEstimate().totalDurationSec;

  let isManualControl = false;
  let manualCommand: ManualCameraCommand | null = null;
  let selectedHotspotId: string | null = null;
  let hotspotFocusedId: string | null = null;

  let errorMessage: string | null = null;
  let statusMessage = 'Exhibition Overview';

  const tourEstimate = getGuidedTourEstimate();
  let snapshot: ExhibitionSnapshot = buildSnapshot();

  function getActiveDuration(): number {
    return getExhibitionThemeById(activeThemeId).demonstration.duration;
  }

  function computeTourElapsedBaseForZone(zoneIndex: number, stage: TourStage): number {
    let base = 0;
    if (stage === 'opening') return 0;
    base += GUIDED_TOUR_TIMING.openingDurationSec;
    for (let i = 0; i < zoneIndex; i += 1) {
      base += GUIDED_TOUR_TIMING.transitionDurationSec + EXHIBITION_THEMES[i].demonstration.duration;
    }
    if (stage === 'transition') return base;
    base += GUIDED_TOUR_TIMING.transitionDurationSec;
    if (stage === 'zone') return base;
    return tourEstimate.totalDurationSec - GUIDED_TOUR_TIMING.closingDurationSec;
  }

