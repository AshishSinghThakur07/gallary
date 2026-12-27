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

  function buildSnapshot(): ExhibitionSnapshot {
    const theme = getExhibitionThemeById(activeThemeId);
    const activeThemeIndex = getExhibitionThemeIndex(activeThemeId);
    const cameraPreset = resolveCameraPreset(activeThemeId, viewMode);
    const duration = theme.demonstration.duration;

    let phaseLabel =
      viewMode === 'overview'
        ? 'Select a zone or start the guided tour'
        : getDemoPhaseLabel(activeThemeId, demoTimeRef.current);

    if (isTourActive && tourStage === 'opening') {
      phaseLabel = 'SEVEN DISCIPLINES. ONE FUTURE.';
    } else if (isTourActive && tourStage === 'transition') {
      phaseLabel = `Moving to ${theme.signage.zoneLabel} · ${theme.title}`;
    } else if (isTourActive && tourStage === 'closing') {
      phaseLabel = 'Guided tour complete — returning to hall';
    } else if (isManualControl) {
      phaseLabel = 'Manual 3D exploration active';
    }

    return {
      state,
      cameraState,
      playbackState,
      experienceMode,
      activeThemeId,
      activeThemeIndex,
      viewMode,
      cameraPreset,
      zoomOffset,
      playbackProgress,
      demoTimeSec: demoTimeRef.current,
      demoDurationSec: duration,
      playbackRate,
      isDemoPlaying,
      phaseLabel,
      isTourActive,
      tourStage,
      tourPaused,
      tourProgress,
      tourRemainingSec,
      isManualControl,
      manualCommand,
      selectedHotspotId,
      hotspotFocusedId,
      statusMessage,
      errorMessage,
    };
  }

  function emit(force = true): void {
    if (destroyed) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - lastEmitTs < 80) return;
    lastEmitTs = now;
    snapshot = buildSnapshot();
    listeners.forEach((listener) => listener());
  }

  function setLifecycle(next: ExhibitionLifecycleState): void {
    state = transitionExhibitionState(state, next);
  }

  function clearTourTimer(): void {
    activeTourTimer?.kill();
    activeTourTimer = null;
  }

  function stopDemoTimeline(): void {
    activeDemoTween?.kill();
    activeDemoTween = null;
    timelineSlot.cancelDemonstration();
    isDemoPlaying = false;
  }

  function exitTourSilently(): void {
    clearTourTimer();
    isTourActive = false;
    tourStage = 'idle';
    tourPaused = false;
    if (experienceMode === 'GUIDED_TOUR') {
      experienceMode = 'INDIVIDUAL';
    }
  }

  function updateTourProgress(elapsed: number): void {
    const clamped = Math.max(0, Math.min(tourEstimate.totalDurationSec, elapsed));
    tourElapsedRef = clamped;
    tourProgress = tourEstimate.totalDurationSec > 0 ? clamped / tourEstimate.totalDurationSec : 0;
    tourRemainingSec = Math.max(0, Number((tourEstimate.totalDurationSec - clamped).toFixed(1)));
  }

  function scheduleTourStage(durationSec: number, onDone: () => void): void {
    clearTourTimer();
    tourTimerStartedElapsed = tourElapsedRef;
    const proxy = { t: 0 };
    const gen = transitionGen;
    activeTourTimer = gsap.to(proxy, {
      t: durationSec,
      duration: Math.max(0.05, durationSec),
      ease: 'none',
      onUpdate: () => {
        if (gen !== transitionGen || !isTourActive || tourPaused) return;
        updateTourProgress(tourTimerStartedElapsed + proxy.t);
        emit(false);
      },
      onComplete: () => {
        if (gen !== transitionGen || !isTourActive || tourPaused) return;
        activeTourTimer = null;
        onDone();
      },
    });
  }

  function createDemoTimeline(startAtSec: number, onCompleteOverride?: () => void): void {
    stopDemoTimeline();
    const gen = transitionGen;
    const duration = getActiveDuration();
    demoTimeRef.current = Math.max(0, Math.min(duration, startAtSec));
    playbackProgress = duration > 0 ? demoTimeRef.current / duration : 0;

    const tl = gsap.timeline({
      onUpdate: () => {
        if (gen !== transitionGen) return;
        const dur = getActiveDuration();
        playbackProgress = dur > 0 ? demoTimeRef.current / dur : 0;
        if (isTourActive && tourStage === 'zone') {
          const base = computeTourElapsedBaseForZone(
            getExhibitionThemeIndex(activeThemeId),
            'zone',
          );
          updateTourProgress(base + demoTimeRef.current);
        }
        emit(false);
      },
      onComplete: () => {
        if (gen !== transitionGen) return;
        const dur = getActiveDuration();
        demoTimeRef.current = dur;
        playbackProgress = 1;
        isDemoPlaying = false;
        activeDemoTween = null;
        playbackState = 'COMPLETED';
        setLifecycle('COMPLETED');
        statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} Complete`;
        if (onCompleteOverride) {
          onCompleteOverride();
        } else {
          emit(true);
        }
      },
    });

    tl.to(demoTimeRef, {
      current: duration,
      duration: Math.max(0.01, duration - demoTimeRef.current),
      ease: 'none',
    });

    tl.timeScale(playbackRate);
    activeDemoTween = tl;
    timelineSlot.setDemonstration(tl);
    isDemoPlaying = true;
    playbackState = 'PLAYING';
    if (!isManualControl) {
      cameraState = 'DEMONSTRATION';
    }
    setLifecycle('PLAYING');
    statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} · Playing`;
    emit(true);
  }

  function runTourZone(zoneIndex: number): void {
    if (destroyed || !isTourActive) return;
    if (zoneIndex >= EXHIBITION_THEMES.length) {
      // Closing overview
      tourStage = 'closing';
      viewMode = 'overview';
      cameraState = 'OVERVIEW';
      hotspotFocusedId = null;
      selectedHotspotId = null;
      zoomOffset = 0;
      updateTourProgress(tourEstimate.totalDurationSec - GUIDED_TOUR_TIMING.closingDurationSec);
      statusMessage = 'Guided Tour — Final Overview';
      emit(true);
      scheduleTourStage(GUIDED_TOUR_TIMING.closingDurationSec, () => {
        tourStage = 'completed';
        isTourActive = false;
        experienceMode = 'INDIVIDUAL';
        updateTourProgress(tourEstimate.totalDurationSec);
        playbackState = 'COMPLETED';
        setLifecycle('READY');
        statusMessage = 'Guided Tour Complete';
        emit(true);
      });
      return;
    }

    const theme = EXHIBITION_THEMES[zoneIndex];
    activeThemeId = theme.id;
    viewMode = 'stall';
    hotspotFocusedId = null;
    selectedHotspotId = null;
    zoomOffset = 0;
    demoTimeRef.current = 0;
    playbackProgress = 0;
    tourStage = 'transition';
    cameraState = 'TRANSITIONING';
    updateTourProgress(computeTourElapsedBaseForZone(zoneIndex, 'transition'));
    statusMessage = `Tour ${theme.code}/07 · ${theme.title}`;
    emit(true);

    scheduleTourStage(GUIDED_TOUR_TIMING.transitionDurationSec, () => {
      if (!isTourActive || tourPaused) return;
      tourStage = 'zone';
      cameraState = 'DEMONSTRATION';
      createDemoTimeline(0, () => {
        if (!isTourActive || tourPaused) return;
        runTourZone(zoneIndex + 1);
      });
    });
  }

  function focusThemeInternal(id: ExhibitionThemeId, mode: CameraViewMode = 'stall'): void {
    if (destroyed) return;
    transitionGen += 1;
    const theme = getExhibitionThemeById(id);

    // Manual theme selection always interrupts guided tour & exits manual mode cleanly
    exitTourSilently();
    isManualControl = false;
    experienceMode = 'INDIVIDUAL';
    hotspotFocusedId = null;
    selectedHotspotId = null;
    zoomOffset = 0;

    timelineSlot.cancelTransition();
    stopDemoTimeline();

    activeThemeId = theme.id;
    viewMode = mode;

    if (mode === 'overview') {
      demoTimeRef.current = 0;
      playbackProgress = 0;
      cameraState = 'OVERVIEW';
      playbackState = 'IDLE';
      statusMessage = 'Exhibition Overview';
      if (state !== 'FALLBACK' && state !== 'ERROR' && state !== 'IDLE') {
        setLifecycle('TRANSITIONING');
      }
      emit(true);
      return;
    }

    demoTimeRef.current = 0;
    playbackProgress = 0;
    cameraState = 'TRANSITIONING';
    statusMessage = `${theme.signage.zoneLabel} · ${theme.title}`;

    if (state !== 'FALLBACK' && state !== 'ERROR' && state !== 'IDLE') {
      createDemoTimeline(0);
    } else {
      emit(true);
    }
  }

  const controller: ExhibitionController = {
    selectTheme(id: ExhibitionThemeId): void {
      focusThemeInternal(id, 'stall');
    },

    focusTheme(id: ExhibitionThemeId, mode: CameraViewMode = 'stall'): void {
      focusThemeInternal(id, mode);
    },

    nextTheme(): void {
      if (isTourActive) {
        controller.skipTourZone();
        return;
      }
      const idx = getExhibitionThemeIndex(activeThemeId);
      if (idx >= EXHIBITION_THEMES.length - 1) return;
      focusThemeInternal(EXHIBITION_THEMES[idx + 1].id, 'stall');
    },

    previousTheme(): void {
      if (isTourActive) {
        controller.previousTourZone();
        return;
      }
      const idx = getExhibitionThemeIndex(activeThemeId);
      if (idx <= 0) return;
      focusThemeInternal(EXHIBITION_THEMES[idx - 1].id, 'stall');
    },

    resetCamera(): void {
      if (destroyed) return;
      transitionGen += 1;
      hotspotFocusedId = null;
      zoomOffset = 0;

      if (isManualControl) {
        manualCmdCounter += 1;
        manualCommand = { id: manualCmdCounter, kind: 'reset' };
        statusMessage = 'Resetting view';
        emit(true);
        return;
      }

      exitTourSilently();
      timelineSlot.cancelTransition();
      stopDemoTimeline();
      viewMode = 'overview';
      cameraState = 'OVERVIEW';
      playbackState = 'IDLE';
      demoTimeRef.current = 0;
      playbackProgress = 0;
      statusMessage = 'Exhibition Overview';
      if (state !== 'FALLBACK' && state !== 'ERROR' && state !== 'IDLE') {
        setLifecycle('TRANSITIONING');
      }
      emit(true);
    },

    zoomIn(): void {
      if (destroyed) return;
      if (isManualControl) {
        manualCmdCounter += 1;
        manualCommand = { id: manualCmdCounter, kind: 'zoomIn' };
        emit(true);
        return;
      }
      zoomOffset = Math.min(1.6, Number((zoomOffset + 0.4).toFixed(2)));
      emit(true);
    },

    zoomOut(): void {
      if (destroyed) return;
      if (isManualControl) {
        manualCmdCounter += 1;
        manualCommand = { id: manualCmdCounter, kind: 'zoomOut' };
        emit(true);
        return;
      }
      zoomOffset = Math.max(-1.6, Number((zoomOffset - 0.4).toFixed(2)));
      emit(true);
    },

    rotateManual(direction: 'left' | 'right'): void {
      if (destroyed || !isManualControl) return;
      manualCmdCounter += 1;
      manualCommand = {
        id: manualCmdCounter,
        kind: direction === 'left' ? 'rotateLeft' : 'rotateRight',
      };
      emit(true);
    },

    play(): void {
      if (destroyed || state === 'FALLBACK' || state === 'ERROR') return;
      if (isTourActive) {
        controller.resumeTour();
        return;
      }
      transitionGen += 1;
      hotspotFocusedId = null;
      if (viewMode === 'overview') {
        viewMode = 'stall';
      }
      const duration = getActiveDuration();
      const startAt = demoTimeRef.current >= duration - 0.05 ? 0 : demoTimeRef.current;
      createDemoTimeline(startAt);
    },

    pause(): void {
      if (destroyed) return;
      if (isTourActive) {
        controller.pauseTour();
        return;
      }
      if (!isDemoPlaying) return;
      stopDemoTimeline();
      playbackState = 'PAUSED';
      if (!isManualControl) {
        cameraState = 'FOCUSED';
      }
      setLifecycle('PAUSED');
      statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} · Paused`;
      emit(true);
    },

    resume(): void {
      controller.play();
    },

    replay(): void {
      if (destroyed || state === 'FALLBACK' || state === 'ERROR') return;
      transitionGen += 1;
      hotspotFocusedId = null;
      viewMode = 'stall';
      zoomOffset = 0;
      if (isTourActive && tourStage === 'zone') {
        createDemoTimeline(0, () => {
          if (!isTourActive || tourPaused) return;
          runTourZone(getExhibitionThemeIndex(activeThemeId) + 1);
        });
        return;
      }
      exitTourSilently();
      createDemoTimeline(0);
    },

    reset(): void {
      if (destroyed) return;
      transitionGen += 1;
      exitTourSilently();
      timelineSlot.cancelAll();
      stopDemoTimeline();
      demoTimeRef.current = 0;
      playbackProgress = 0;
      playbackRate = 1;
      zoomOffset = 0;
      hotspotFocusedId = null;
      selectedHotspotId = null;
      isManualControl = false;
      experienceMode = 'INDIVIDUAL';
      viewMode = 'overview';
      cameraState = 'OVERVIEW';
      playbackState = 'IDLE';
      statusMessage = 'Exhibition Overview';
      if (state !== 'FALLBACK' && state !== 'ERROR') {
        setLifecycle('READY');
      }
      emit(true);
    },

    seek(progress: number): void {
      if (destroyed) return;
      const clamped = Math.max(0, Math.min(1, progress));
      const duration = getActiveDuration();
      controller.seekSeconds(clamped * duration);
    },

    seekSeconds(seconds: number): void {
      if (destroyed) return;
      const duration = getActiveDuration();
      const clamped = Math.max(0, Math.min(duration, seconds));
      const wasPlaying = isDemoPlaying;
      stopDemoTimeline();

      if (viewMode === 'overview') {
        viewMode = 'stall';
      }
      hotspotFocusedId = null;
      demoTimeRef.current = clamped;
      playbackProgress = duration > 0 ? clamped / duration : 0;

      if (clamped >= duration - 0.005) {
        playbackState = 'COMPLETED';
        setLifecycle('COMPLETED');
        statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} Complete`;
      } else if (wasPlaying && state !== 'FALLBACK' && state !== 'ERROR') {
        createDemoTimeline(clamped);
        return;
      } else if (state !== 'FALLBACK' && state !== 'ERROR') {
        playbackState = 'PAUSED';
        if (!isManualControl) cameraState = 'FOCUSED';
        setLifecycle('PAUSED');
        statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} · Scrubbing`;
      }
      emit(true);
    },

    beginScrub(): void {
      wasPlayingBeforeScrub = isDemoPlaying;
      if (isDemoPlaying) {
        controller.pause();
      }
    },

    endScrub(): void {
      if (wasPlayingBeforeScrub) {
        wasPlayingBeforeScrub = false;
        if (playbackProgress < 0.995) {
          controller.play();
        }
      }
    },

    setPlaybackRate(rate: number): void {
      playbackRate = Math.max(0.5, Math.min(2, rate));
      if (activeDemoTween) {
        activeDemoTween.timeScale(playbackRate);
      }
      emit(true);
    },

    getDemoTimeRef(): { current: number } {
      return demoTimeRef;
    },

    // IE-15 Manual 3D Exploration
    enableManualMode(): void {
      if (destroyed || state === 'FALLBACK' || state === 'ERROR') return;
      transitionGen += 1;
      exitTourSilently();
      hotspotFocusedId = null;
      if (viewMode === 'overview') {
        viewMode = 'stall';
      }
      // Pause demo on entering manual orbit (visitor can resume explicitly if desired)
      if (isDemoPlaying) {
        stopDemoTimeline();
        playbackState = 'PAUSED';
      }
      isManualControl = true;
      experienceMode = 'MANUAL_EXPLORATION';
      cameraState = 'MANUAL';
      setLifecycle('MANUAL_MODE');
      statusMessage = 'Manual 3D Exploration';
      emit(true);
    },

    disableManualMode(): void {
      if (destroyed || !isManualControl) return;
      isManualControl = false;
      experienceMode = 'INDIVIDUAL';
      cameraState = 'TRANSITIONING';
      hotspotFocusedId = null;
      setLifecycle('READY');
      statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} · Cinematic View`;
      emit(true);
    },

    // IE-16 Guided Exhibition Tour
    startTour(): void {
      if (destroyed || state === 'FALLBACK' || state === 'ERROR') return;
      transitionGen += 1;
      isManualControl = false;
      hotspotFocusedId = null;
      selectedHotspotId = null;
      zoomOffset = 0;
      stopDemoTimeline();
      clearTourTimer();

      experienceMode = 'GUIDED_TOUR';
      isTourActive = true;
      tourPaused = false;
      tourStage = 'opening';
      viewMode = 'overview';
      cameraState = 'OVERVIEW';
      playbackState = 'PLAYING';
      demoTimeRef.current = 0;
      playbackProgress = 0;
      updateTourProgress(0);
      setLifecycle('TOUR_MODE');
      statusMessage = 'Guided Tour — Opening Overview';
      emit(true);

      scheduleTourStage(GUIDED_TOUR_TIMING.openingDurationSec, () => {
        if (!isTourActive || tourPaused) return;
        runTourZone(0);
      });
    },

    pauseTour(): void {
      if (destroyed || !isTourActive || tourPaused) return;
      tourPaused = true;
      clearTourTimer();
      stopDemoTimeline();
      playbackState = 'PAUSED';
      statusMessage = 'Guided Tour Paused';
      emit(true);
    },

    resumeTour(): void {
      if (destroyed || !isTourActive || !tourPaused) return;
      tourPaused = false;
      transitionGen += 1;
      const idx = getExhibitionThemeIndex(activeThemeId);

      if (tourStage === 'opening') {
        const rem = Math.max(0.1, GUIDED_TOUR_TIMING.openingDurationSec - tourElapsedRef);
        scheduleTourStage(rem, () => runTourZone(0));
      } else if (tourStage === 'transition') {
        runTourZone(idx);
      } else if (tourStage === 'zone') {
        createDemoTimeline(demoTimeRef.current, () => {
          if (!isTourActive || tourPaused) return;
          runTourZone(idx + 1);
        });
      } else if (tourStage === 'closing') {
        scheduleTourStage(Math.max(0.1, tourRemainingSec), () => {
          tourStage = 'completed';
          isTourActive = false;
          experienceMode = 'INDIVIDUAL';
          updateTourProgress(tourEstimate.totalDurationSec);
          setLifecycle('READY');
          statusMessage = 'Guided Tour Complete';
          emit(true);
        });
      }
      playbackState = 'PLAYING';
      emit(true);
    },

    stopTour(): void {
      if (destroyed) return;
      transitionGen += 1;
      exitTourSilently();
      stopDemoTimeline();
      hotspotFocusedId = null;
      tourProgress = 0;
      tourRemainingSec = tourEstimate.totalDurationSec;
      playbackState = 'IDLE';
      cameraState = viewMode === 'overview' ? 'OVERVIEW' : 'FOCUSED';
      setLifecycle('READY');
      statusMessage = `${getExhibitionThemeById(activeThemeId).signage.zoneLabel} Ready`;
      emit(true);
    },

    skipTourZone(): void {
      if (destroyed || !isTourActive) return;
      transitionGen += 1;
      tourPaused = false;
      const idx = getExhibitionThemeIndex(activeThemeId);
      runTourZone(tourStage === 'opening' ? 0 : idx + 1);
    },

    previousTourZone(): void {
      if (destroyed || !isTourActive) return;
      transitionGen += 1;
      tourPaused = false;
      const idx = getExhibitionThemeIndex(activeThemeId);
      runTourZone(Math.max(0, idx - 1));
    },

    // IE-17 Interactive Hotspots
    selectHotspot(id: string | null): void {
      if (destroyed) return;
      selectedHotspotId = id;
      if (!id) hotspotFocusedId = null;
      emit(true);
    },

    focusHotspot(id: string): void {
      if (destroyed) return;
      const hs = getHotspotById(id);
      if (!hs) return;
      exitTourSilently();
      isManualControl = false;
      experienceMode = 'INDIVIDUAL';
      selectedHotspotId = hs.id;
      hotspotFocusedId = hs.id;
      viewMode = 'stall';
      if (isDemoPlaying) {
        stopDemoTimeline();
        playbackState = 'PAUSED';
      }
      cameraState = 'FOCUSED';
      statusMessage = `Inspecting: ${hs.label}`;
      emit(true);
    },

    // Visibility suspension
    suspend(): void {
      if (destroyed) return;
      wasPlayingBeforeSuspend = isDemoPlaying || (isTourActive && !tourPaused);
      if (isTourActive && !tourPaused) {
        controller.pauseTour();
      } else if (isDemoPlaying) {
        controller.pause();
      }
    },

    restore(): void {
      if (destroyed) return;
      // Do NOT auto-resume if the visitor explicitly paused beforehand
      if (wasPlayingBeforeSuspend) {
        wasPlayingBeforeSuspend = false;
      }
    },

    markInitializing(): void {
      if (destroyed) return;
      setLifecycle('INITIALIZING');
      statusMessage = 'Preparing exhibition...';
      errorMessage = null;
      emit(true);
    },

    markReady(): void {
      if (destroyed) return;
      if (state === 'IDLE' || state === 'INITIALIZING') {
        setLifecycle('READY');
      }
      errorMessage = null;
      emit(true);
    },

    markFallback(reason = 'Static architectural preview active'): void {
      if (destroyed) return;
      transitionGen += 1;
      exitTourSilently();
      timelineSlot.cancelAll();
      stopDemoTimeline();
      isManualControl = false;
      setLifecycle('FALLBACK');
      statusMessage = reason;
      emit(true);
    },

    markError(reason: string): void {
      if (destroyed) return;
      transitionGen += 1;
      exitTourSilently();
      timelineSlot.cancelAll();
      stopDemoTimeline();
      isManualControl = false;
      setLifecycle('ERROR');
      errorMessage = reason;
      statusMessage = 'Exhibition unavailable';
      emit(true);
    },

    notifyTransitionComplete(): void {
      if (destroyed) return;
      if (cameraState === 'TRANSITIONING') {
        cameraState = viewMode === 'overview' ? 'OVERVIEW' : 'FOCUSED';
        emit(true);
      }
    },

    getSnapshot(): ExhibitionSnapshot {
      return snapshot;
    },

    subscribe(listener: () => void): () => void {
      if (destroyed) return () => {};
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      transitionGen += 1;
      exitTourSilently();
      timelineSlot.cancelAll();
      stopDemoTimeline();
      listeners.clear();
    },
  };

  return controller;
}
