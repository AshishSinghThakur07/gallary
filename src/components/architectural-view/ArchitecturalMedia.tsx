import { useCallback, useEffect, useRef } from 'react';
import type { MasterEntranceController } from '@/components/motion/exhibition-entrance/animation/masterEntranceTimeline';
import { ENTRANCE_CONFIG } from '@/components/motion/exhibition-entrance/config/entranceConfig';
import type { MasterStageName } from '@/components/motion/exhibition-entrance/config/timelineConfig';
import { ExhibitionCanvas } from '@/components/motion/exhibition-entrance/ExhibitionCanvas';
import { ARCHITECTURAL_EXPERIENCE_CONFIG } from '@/config/architecturalExperience';

export interface ArchitecturalMediaProps {
  /** True when the animation should currently be playing. */
  shouldPlay: boolean;
  /** True when the animation has finished once and should hold its completed frame. */
  hasCompleted: boolean;
  /** Incremented whenever the user clicks Replay. */
  replayToken: number;
  /** Fires on first WebGL frame painted. */
  onReady: () => void;
  /** Fires if WebGL is unavailable, throws, or loses context. */
  onFailure: () => void;
  /** Fires on meaningful stage transitions (never per frame). */
  onStageChange: (stage: MasterStageName) => void;
  /** Fires when playback completes one full assembly run. */
  onComplete: () => void;
  /** Imperative progress bar element ref updated without React re-renders. */
  progressBarRef: { current: HTMLDivElement | null };
}

/**
 * Lazy-loaded embedded WebGL adapter reusing the preserved exhibition assembly
 * (`src/components/motion/exhibition-entrance/`) in `experienceMode="embedded"`.
 *
 * - Uses `frameloop="demand"` so the GPU drops completely idle after completion or pause.
 * - Zero fullscreen wordmark, sliding doors, session markers, scroll locks, or inert traps.
 */
export default function ArchitecturalMedia({
  shouldPlay,
  hasCompleted,
  replayToken,
  onReady,
  onFailure,
  onStageChange,
  onComplete,
  progressBarRef,
}: ArchitecturalMediaProps) {
  const controllerRef = useRef<MasterEntranceController | null>(null);
  const startedRef = useRef(false);
  const lastReplayRef = useRef(replayToken);
  const rafRef = useRef<number | null>(null);

  const shouldPlayRef = useRef(shouldPlay);
  const hasCompletedRef = useRef(hasCompleted);
  const onStageRef = useRef(onStageChange);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    shouldPlayRef.current = shouldPlay;
    hasCompletedRef.current = hasCompleted;
    onStageRef.current = onStageChange;
    onCompleteRef.current = onComplete;
  });

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startProgressLoop = useCallback(
    (ctrl: MasterEntranceController) => {
      stopRaf();
      const tick = () => {
        if (controllerRef.current !== ctrl) return;
        const p = ctrl.getProgress();
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
        if (p < 1 && shouldPlayRef.current && !hasCompletedRef.current) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };
      rafRef.current = window.requestAnimationFrame(tick);
    },
    [progressBarRef, stopRaf],
  );

  const handleControllerReady = useCallback(
    (controller: MasterEntranceController) => {
      controllerRef.current = controller;

      if (hasCompletedRef.current) {
        controller.completeImmediately();
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(1)';
        }
        return;
      }

      if (shouldPlayRef.current) {
        startedRef.current = true;
        controller.play(1);
        startProgressLoop(controller);
      } else {
        controller.reset();
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(0)';
        }
      }
    },
    [progressBarRef, startProgressLoop],
  );

  // Sync play / pause cleanly without destroying or remounting the canvas
  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl || hasCompleted) {
      stopRaf();
      return;
    }

    if (shouldPlay) {
      if (!startedRef.current) {
        startedRef.current = true;
        ctrl.play(1);
      } else {
        ctrl.resume();
      }
      startProgressLoop(ctrl);
    } else {
      ctrl.pause();
      stopRaf();
    }
  }, [shouldPlay, hasCompleted, startProgressLoop, stopRaf]);

  // Explicit Replay resets every stage in-place inside the same single canvas
  useEffect(() => {
    if (replayToken === lastReplayRef.current) return;
    lastReplayRef.current = replayToken;

    const ctrl = controllerRef.current;
    if (!ctrl) return;

    startedRef.current = true;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    ctrl.play(1);
    startProgressLoop(ctrl);
  }, [replayToken, progressBarRef, startProgressLoop]);

  useEffect(() => {
    return () => {
      stopRaf();
      controllerRef.current = null;
    };
  }, [stopRaf]);

  const handleComplete = useCallback(() => {
    stopRaf();
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(1)';
    }
    onCompleteRef.current();
  }, [progressBarRef, stopRaf]);

  const handleStage = useCallback((stage: MasterStageName) => {
    onStageRef.current(stage);
  }, []);

  return (
    <ExhibitionCanvas
      profile={ENTRANCE_CONFIG.qualityProfiles.BALANCED}
      experienceMode="embedded"
      embeddedSchedule={ARCHITECTURAL_EXPERIENCE_CONFIG.schedule}
      embeddedFit
      cameraPresetId="establishing"
      frameloop="demand"
      showBoundaries={false}
      showValidationObjects={false}
      showBlueprint
      showPlatform
      showStalls
      showExhibits
      showRobotics
      useCinematicLighting
      enableMasterTimeline
      onReady={onReady}
      onFailure={onFailure}
      onMasterStageChange={handleStage}
      onMasterComplete={handleComplete}
      onMasterControllerReady={handleControllerReady}
    />
  );
}
