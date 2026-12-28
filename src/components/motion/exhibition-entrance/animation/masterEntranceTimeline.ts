import gsap from 'gsap';
import { ROBOTICS_TIMING } from '../config/roboticsConfig';
import {
  MASTER_TIMELINE_CONFIG,
  type MasterStageName,
} from '../config/timelineConfig';
import { TIMELINE_LABELS } from './timelineLabels';

export type ExperienceMode = 'construction' | 'cinematic10s' | 'embedded';

export interface EmbeddedStageWindow {
  readonly start: number;
  readonly duration: number;
}

export interface EmbeddedTimelineSchedule {
  readonly lighting: EmbeddedStageWindow;
  readonly blueprint: EmbeddedStageWindow;
  readonly blueprintFadeStart: number;
  readonly blueprintFadeDuration: number;
  readonly platform: EmbeddedStageWindow;
  readonly stalls: EmbeddedStageWindow;
  readonly exhibits: EmbeddedStageWindow;
  readonly robotics: EmbeddedStageWindow;
  readonly totalDurationSec: number;
}

const DEFAULT_EMBEDDED_SCHEDULE: EmbeddedTimelineSchedule = {
  lighting: { start: 0.0, duration: 6.2 },
  blueprint: { start: 0.0, duration: 1.05 },
  blueprintFadeStart: 1.0,
  blueprintFadeDuration: 0.35,
  platform: { start: 0.95, duration: 1.05 },
  stalls: { start: 1.95, duration: 1.2 },
  exhibits: { start: 3.1, duration: 1.05 },
  robotics: { start: 4.1, duration: 2.35 },
  totalDurationSec: 6.6,
};

export interface StageControllerSlot {
  play?: (timeScale?: number) => void;
  pause?: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
  fadeForPlatformHandoff?: (durationSec?: number) => void;
}

export interface MasterTimelineStages {
  readonly blueprint?: StageControllerSlot | null;
  readonly platform?: StageControllerSlot | null;
  readonly stalls?: StageControllerSlot | null;
  readonly exhibits?: StageControllerSlot | null;
  readonly robotics?: StageControllerSlot | null;
  readonly lighting?: StageControllerSlot | null;
  /** Reserved extension slots for AN-11, AN-12 & AN-13. */
  readonly cameraSlot?: gsap.core.Timeline | null;
  readonly brandingSlot?: gsap.core.Timeline | null;
  readonly transitionSlot?: gsap.core.Timeline | null;
}

export interface MasterEntranceController {
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  jumpToStage: (stage: Exclude<MasterStageName, 'IDLE' | 'COMPLETED'>) => void;
  completeImmediately: () => void;
  cancel: () => void;
  getProgress: () => number;
  dispose: () => void;
}

/**
 * Single authoritative GSAP Master Entrance Timeline synchronizing blueprint,
 * platform, stalls, scientific exhibits, robotic pick-and-place, and cinematic
 * lighting into one deterministic scrub-safe playhead.
 *
 * Uses normalized progress proxies per stage controller so seeking backward or
 * forward across robotic pickup/release events ALWAYS stays 100% deterministic.
 */
export function createMasterEntranceTimeline(
  stages: MasterTimelineStages,
  options: {
    experienceMode?: ExperienceMode;
    embeddedSchedule?: EmbeddedTimelineSchedule;
    onStageChange?: (stage: MasterStageName) => void;
    onComplete?: () => void;
    invalidate?: () => void;
  } = {},
): MasterEntranceController {
  const { slots } = MASTER_TIMELINE_CONFIG;
  const isCinematic10s = options.experienceMode === 'cinematic10s';
  const isEmbedded = options.experienceMode === 'embedded';
  const embedded = options.embeddedSchedule ?? DEFAULT_EMBEDDED_SCHEDULE;
  let lastStage: MasterStageName = 'IDLE';

  const emitStage = (next: MasterStageName) => {
    if (lastStage !== next) {
      lastStage = next;
      options.onStageChange?.(next);
    }
  };

  const progressState = {
    blueprint: isCinematic10s ? 1 : 0,
    platform: isCinematic10s ? 1 : 0,
    stalls: isCinematic10s ? 1 : 0,
    exhibits: isCinematic10s ? 1 : 0,
    robotics: 0,
    lighting: isCinematic10s ? 1 : 0,
  };

  const syncAll = () => {
    if (!isCinematic10s) {
      stages.blueprint?.seek(progressState.blueprint);
      stages.platform?.seek(progressState.platform);
      stages.stalls?.seek(progressState.stalls);
      stages.exhibits?.seek(progressState.exhibits);
      stages.lighting?.seek(progressState.lighting);
    }
    stages.robotics?.seek(progressState.robotics);
    options.invalidate?.();
  };

  const resetState = () => {
    if (isCinematic10s) {
      progressState.blueprint = 1;
      progressState.platform = 1;
      progressState.stalls = 1;
      progressState.exhibits = 1;
      progressState.lighting = 1;
      stages.blueprint?.fadeForPlatformHandoff?.(0.01);
      stages.platform?.completeImmediately();
      stages.stalls?.completeImmediately();
      stages.exhibits?.completeImmediately();
      stages.lighting?.completeImmediately();
    } else {
      progressState.blueprint = 0;
      progressState.platform = 0;
      progressState.stalls = 0;
      progressState.exhibits = 0;
      progressState.lighting = 0;
      stages.blueprint?.reset();
      stages.platform?.reset();
      stages.stalls?.reset();
      stages.exhibits?.reset();
      stages.lighting?.reset();
    }
    progressState.robotics = 0;
    stages.robotics?.reset();
    stages.cameraSlot?.progress(0);
    stages.brandingSlot?.progress(0);
    stages.transitionSlot?.progress(0);
    emitStage('IDLE');
    options.invalidate?.();
  };

  const completeAllState = () => {
    progressState.blueprint = 1;
    progressState.platform = 1;
    progressState.stalls = 1;
    progressState.exhibits = 1;
    progressState.robotics = 1;
    progressState.lighting = 1;
    stages.blueprint?.completeImmediately();
    stages.blueprint?.fadeForPlatformHandoff?.(0.01);
    stages.platform?.completeImmediately();
    stages.stalls?.completeImmediately();
    stages.exhibits?.completeImmediately();
    stages.robotics?.completeImmediately();
    stages.lighting?.completeImmediately();
    stages.cameraSlot?.progress(1);
    stages.brandingSlot?.progress(1);
    stages.transitionSlot?.progress(1);
    emitStage('COMPLETED');
    options.invalidate?.();
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: syncAll,
    onComplete: () => {
      completeAllState();
      options.onComplete?.();
    },
  });

  // Authoritative named labels (robot phases derived directly from ROBOTICS_TIMING)
  tl.addLabel(TIMELINE_LABELS.entranceStart, 0);
  tl.addLabel(TIMELINE_LABELS.blueprintStart, slots.blueprint.start);
  tl.addLabel(TIMELINE_LABELS.blueprintComplete, slots.blueprint.start + slots.blueprint.duration);
  tl.addLabel(TIMELINE_LABELS.platformStart, slots.platform.start);
  tl.addLabel(TIMELINE_LABELS.platformComplete, slots.platform.start + slots.platform.duration);
  tl.addLabel(TIMELINE_LABELS.stallsStart, slots.stalls.start);
  tl.addLabel(TIMELINE_LABELS.stallsComplete, slots.stalls.start + slots.stalls.duration);
  tl.addLabel(TIMELINE_LABELS.robotApproach, slots.robotics.start);
  tl.addLabel(TIMELINE_LABELS.robotGrip, slots.robotics.start + ROBOTICS_TIMING.phases.grip.start);
  tl.addLabel(TIMELINE_LABELS.robotTransfer, slots.robotics.start + ROBOTICS_TIMING.phases.transfer.start);
  tl.addLabel(TIMELINE_LABELS.robotRelease, slots.robotics.start + ROBOTICS_TIMING.phases.release.start);
  tl.addLabel(TIMELINE_LABELS.robotComplete, slots.robotics.start + slots.robotics.duration);
  tl.addLabel(TIMELINE_LABELS.exhibitsStart, slots.exhibits.start);
  tl.addLabel(TIMELINE_LABELS.exhibitsComplete, slots.exhibits.start + slots.exhibits.duration);
  tl.addLabel(TIMELINE_LABELS.lightingStart, slots.lighting.start);
  tl.addLabel(TIMELINE_LABELS.lightingComplete, slots.lighting.start + slots.lighting.duration);
  tl.addLabel(TIMELINE_LABELS.brandingStart, slots.branding.start);
  tl.addLabel(TIMELINE_LABELS.brandingComplete, slots.branding.start + slots.branding.duration);
  tl.addLabel(TIMELINE_LABELS.transitionStart, slots.transition.start);
  tl.addLabel(TIMELINE_LABELS.transitionComplete, slots.transition.start + slots.transition.duration);
  tl.addLabel(TIMELINE_LABELS.entranceComplete, MASTER_TIMELINE_CONFIG.totalDurationSec);

  if (isCinematic10s) {
    // Hall starts fully constructed & lit at t = 0.00s; animate robotics hero sequence only.
    tl.call(() => emitStage('ROBOTICS'), [], slots.robotics.start).to(
      progressState,
      { robotics: 1, duration: slots.robotics.duration, ease: 'none' },
      slots.robotics.start,
    );
  } else if (isEmbedded) {
    // Clean sequential architectural assembly for embedded Architectural View (no doors/wordmark)
    tl.call(() => emitStage('BLUEPRINT'), [], embedded.blueprint.start)
      .to(
        progressState,
        { blueprint: 1, duration: embedded.blueprint.duration, ease: 'none' },
        embedded.blueprint.start,
      )
      .call(
        () => {
          stages.blueprint?.fadeForPlatformHandoff?.(embedded.blueprintFadeDuration);
        },
        [],
        embedded.blueprintFadeStart,
      )
      .call(() => emitStage('PLATFORM'), [], embedded.platform.start)
      .to(
        progressState,
        { platform: 1, duration: embedded.platform.duration, ease: 'none' },
        embedded.platform.start,
      )
      .call(() => emitStage('STALLS'), [], embedded.stalls.start)
      .to(
        progressState,
        { stalls: 1, duration: embedded.stalls.duration, ease: 'none' },
        embedded.stalls.start,
      )
      .call(() => emitStage('EXHIBITS'), [], embedded.exhibits.start)
      .to(
        progressState,
        { exhibits: 1, duration: embedded.exhibits.duration, ease: 'none' },
        embedded.exhibits.start,
      )
      .call(() => emitStage('ROBOTICS'), [], embedded.robotics.start)
      .to(
        progressState,
        { robotics: 1, duration: embedded.robotics.duration, ease: 'none' },
        embedded.robotics.start,
      )
      .to(
        progressState,
        { lighting: 1, duration: embedded.lighting.duration, ease: 'none' },
        embedded.lighting.start,
      );
    // Guarantee exact terminal duration even if stage tails end earlier
    tl.set({}, {}, embedded.totalDurationSec);
  } else {
    // Legacy construction mode preserved for dev inspector comparisons
    tl.call(() => emitStage('BLUEPRINT'), [], slots.blueprint.start)
      .to(
        progressState,
        { blueprint: 1, duration: slots.blueprint.duration, ease: 'none' },
        slots.blueprint.start,
      )
      .call(() => emitStage('PLATFORM'), [], slots.platform.start)
      .call(
        () => {
          stages.blueprint?.fadeForPlatformHandoff?.(0.32);
        },
        [],
        slots.platform.start,
      )
      .to(
        progressState,
        { platform: 1, duration: slots.platform.duration, ease: 'none' },
        slots.platform.start,
      )
      .call(() => emitStage('STALLS'), [], slots.stalls.start)
      .to(
        progressState,
        { stalls: 1, duration: slots.stalls.duration, ease: 'none' },
        slots.stalls.start,
      )
      .to(
        progressState,
        { robotics: 1, duration: slots.robotics.duration, ease: 'none' },
        slots.robotics.start,
      )
      .call(() => emitStage('EXHIBITS'), [], slots.exhibits.start)
      .to(
        progressState,
        { exhibits: 1, duration: slots.exhibits.duration, ease: 'none' },
        slots.exhibits.start,
      )
      .call(() => emitStage('LIGHTING'), [], slots.lighting.start)
      .to(
        progressState,
        { lighting: 1, duration: slots.lighting.duration, ease: 'none' },
        slots.lighting.start,
      );
  }

  // Optional future extension slots (AN-11 camera, AN-12 branding, AN-13 transition)
  if (stages.cameraSlot) {
    tl.add(stages.cameraSlot, 0);
  }
  if (stages.brandingSlot) {
    tl.call(() => emitStage('BRANDING'), [], slots.branding.start);
    tl.add(stages.brandingSlot, slots.branding.start);
  }
  if (stages.transitionSlot) {
    tl.call(() => emitStage('TRANSITION'), [], slots.transition.start);
    tl.add(stages.transitionSlot, slots.transition.start);
  }

  // Ensure initial visual state matches progress 0 before any playback
  resetState();

  const stageLabelMap: Record<Exclude<MasterStageName, 'IDLE' | 'COMPLETED'>, string> = {
    BLUEPRINT: TIMELINE_LABELS.blueprintStart,
    PLATFORM: TIMELINE_LABELS.platformStart,
    STALLS: TIMELINE_LABELS.stallsStart,
    EXHIBITS: TIMELINE_LABELS.exhibitsStart,
    ROBOTICS: TIMELINE_LABELS.robotApproach,
    LIGHTING: TIMELINE_LABELS.lightingStart,
    BRANDING: TIMELINE_LABELS.brandingStart,
    TRANSITION: TIMELINE_LABELS.transitionStart,
  };

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      resetState();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => tl.pause(),
    resume: () => tl.resume(),
    reset: () => {
      tl.pause(0);
      resetState();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      tl.pause();
      tl.progress(clamped);
      syncAll();
    },
    jumpToStage: (stage) => {
      const label = stageLabelMap[stage];
      tl.pause();
      tl.seek(label, false);
      syncAll();
      emitStage(stage);
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      completeAllState();
    },
    cancel: () => {
      tl.pause();
    },
    getProgress: () => tl.progress(),
    dispose: () => {
      // Detach externally owned slot timelines so killing the master timeline
      // never permanently destroys live camera or branding controllers.
      if (stages.cameraSlot) {
        tl.remove(stages.cameraSlot);
      }
      if (stages.brandingSlot) {
        tl.remove(stages.brandingSlot);
      }
      if (stages.transitionSlot) {
        tl.remove(stages.transitionSlot);
      }
      tl.kill();
    },
  };
}
