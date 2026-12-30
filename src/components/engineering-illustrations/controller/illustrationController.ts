import { createAnimationClock } from '../shared/AnimationClock';
import type {
  IllustrationClock,
  IllustrationControllerSnapshot,
  IllustrationDefinition,
  IllustrationId,
  IllustrationPlaybackStatus,
} from '../types/illustration.types';

export interface IllustrationControllerOptions {
  definition: IllustrationDefinition;
  reducedMotion: boolean;
  onSnapshot?: (snapshot: IllustrationControllerSnapshot) => void;
}

export interface IllustrationController {
  readonly clock: IllustrationClock;
  getSnapshot: () => IllustrationControllerSnapshot;
  subscribe: (listener: (snapshot: IllustrationControllerSnapshot) => void) => () => void;
  setActiveDefinition: (definition: IllustrationDefinition, resumeTimeSec?: number) => void;
  setVisible: (visible: boolean) => void;
  setTabHidden: (hidden: boolean) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  markReady: () => void;
  markFallback: (reason?: string) => void;
  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  replay: () => void;
  seek: (timeSec: number) => void;
  syncStageFromClock: () => void;
  dispose: () => void;
}

function resolveStage(
  definition: IllustrationDefinition,
  timeSec: number,
): { index: number; label: string } {
  const { stages } = definition;
  if (stages.length === 0) return { index: 0, label: definition.title };
  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    if (timeSec >= s.startSec && (timeSec < s.endSec || i === stages.length - 1)) {
      return { index: i, label: s.shortLabel };
    }
  }
  return { index: 0, label: stages[0].shortLabel };
}

/**
 * Authoritative lifecycle & playback controller for engineering illustrations.
 * Manages one active illustration, automatic play on visibility, tab/viewport
 * suspension, reduced-motion static completion, and zero per-frame React state
 * churn (only notifies subscribers on discrete state/stage transitions).
 */
export function createIllustrationController(
  options: IllustrationControllerOptions,
): IllustrationController {
  let definition = options.definition;
  let reducedMotion = options.reducedMotion;
  let isVisible = false;
  let isTabHidden = false;
  let isReady = false;
  let userPaused = false;
  let forceFallback = false;
  let disposed = false;

  const initialTime = reducedMotion ? definition.staticCompletionSec : 0;
  let clock = createAnimationClock(definition.durationSec, initialTime, 2.0);
  let lastStage = resolveStage(definition, initialTime);
  let statusAnnouncement = reducedMotion
    ? `${definition.title} static completed illustration ready. Press Play to animate.`
    : `${definition.title} illustration preparing.`;

  const listeners = new Set<(snapshot: IllustrationControllerSnapshot) => void>();
  if (options.onSnapshot) listeners.add(options.onSnapshot);

  let activeId: IllustrationId = definition.id;

  const computeStatus = (): IllustrationPlaybackStatus => {
    if (forceFallback) return 'fallback';
    if (!isReady) return 'preparing';
    if (!isVisible || isTabHidden) return 'suspended';
    if (userPaused) return 'paused';
    return 'playing';
  };

  let snapshot: IllustrationControllerSnapshot = {
    activeId,
    status: computeStatus(),
    isPlaying: false,
    isVisible,
    isTabHidden,
    isReady,
    isReducedMotion: reducedMotion,
    stageIndex: lastStage.index,
    stageLabel: lastStage.label,
    statusAnnouncement,
  };

  const emit = () => {
    if (disposed) return;
    const status = computeStatus();
    const isPlaying = status === 'playing';
    const next: IllustrationControllerSnapshot = {
      activeId,
      status,
      isPlaying,
      isVisible,
      isTabHidden,
      isReady,
      isReducedMotion: reducedMotion,
      stageIndex: lastStage.index,
      stageLabel: lastStage.label,
      statusAnnouncement,
    };
    if (
      next.activeId === snapshot.activeId &&
      next.status === snapshot.status &&
      next.isPlaying === snapshot.isPlaying &&
      next.isVisible === snapshot.isVisible &&
      next.isTabHidden === snapshot.isTabHidden &&
      next.isReady === snapshot.isReady &&
      next.isReducedMotion === snapshot.isReducedMotion &&
      next.stageIndex === snapshot.stageIndex &&
      next.stageLabel === snapshot.stageLabel &&
      next.statusAnnouncement === snapshot.statusAnnouncement
    ) {
      return;
    }
    snapshot = next;
    listeners.forEach((l) => l(snapshot));
  };

  const controller: IllustrationController = {
    get clock() {
      return clock;
    },
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      disposed = false;
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setActiveDefinition: (nextDef, resumeTimeSec) => {
      if (activeId === nextDef.id && isReady && !forceFallback) return;
      definition = nextDef;
      activeId = nextDef.id;
      const startTime = reducedMotion
        ? nextDef.staticCompletionSec
        : typeof resumeTimeSec === 'number' && Number.isFinite(resumeTimeSec) && resumeTimeSec >= 0
          ? resumeTimeSec
          : 0;
      clock = createAnimationClock(nextDef.durationSec, startTime, 2.0);
      lastStage = resolveStage(definition, startTime);
      userPaused = reducedMotion;
      isReady = false;
      forceFallback = false;
      statusAnnouncement = `${nextDef.title} illustration selected.`;
      emit();
    },
    setVisible: (visible) => {
      if (isVisible === visible) return;
      isVisible = visible;
      emit();
    },
    setTabHidden: (hidden) => {
      if (isTabHidden === hidden) return;
      isTabHidden = hidden;
      emit();
    },
    setReducedMotion: (rm) => {
      if (reducedMotion === rm) return;
      reducedMotion = rm;
      if (rm) {
        userPaused = true;
        clock.setTime(definition.staticCompletionSec);
        lastStage = resolveStage(definition, clock.getTime());
        statusAnnouncement = `${definition.title} paused on completed illustration due to reduced-motion preference.`;
      }
      emit();
    },
    markReady: () => {
      forceFallback = false;
      isReady = true;
      if (reducedMotion) {
        userPaused = true;
        clock.setTime(definition.staticCompletionSec);
        lastStage = resolveStage(definition, clock.getTime());
        statusAnnouncement = `${definition.title} completed static illustration loaded. Press Play to animate.`;
      } else {
        userPaused = false;
        statusAnnouncement = `${definition.title} illustration playing.`;
      }
      emit();
    },
    markFallback: (reason) => {
      forceFallback = true;
      isReady = false;
      statusAnnouncement =
        reason ?? `${definition.title} showing static engineering diagram.`;
      emit();
    },
    play: () => {
      if (forceFallback) return;
      userPaused = false;
      statusAnnouncement = `${definition.title} animation playing.`;
      emit();
    },
    pause: () => {
      userPaused = true;
      statusAnnouncement = `${definition.title} animation paused.`;
      emit();
    },
    togglePlayPause: () => {
      if (computeStatus() === 'playing') controller.pause();
      else controller.play();
    },
    replay: () => {
      clock.reset(0);
      lastStage = resolveStage(definition, 0);
      userPaused = false;
      statusAnnouncement = `${definition.title} animation replaying from start.`;
      emit();
    },
    seek: (timeSec) => {
      clock.setTime(timeSec);
      lastStage = resolveStage(definition, clock.getTime());
      emit();
    },
    syncStageFromClock: () => {
      const next = resolveStage(definition, clock.getTime());
      if (next.index !== lastStage.index || next.label !== lastStage.label) {
        lastStage = next;
        emit();
      }
    },
    dispose: () => {
      disposed = true;
      listeners.clear();
    },
  };

  if (reducedMotion) {
    userPaused = true;
  }

  return controller;
}
