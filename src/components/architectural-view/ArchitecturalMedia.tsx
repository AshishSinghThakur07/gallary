import { useCallback, useEffect, useRef } from 'react';
import type { MasterEntranceController } from '@/components/motion/exhibition-entrance/animation/masterEntranceTimeline';
import { ENTRANCE_CONFIG } from '@/components/motion/exhibition-entrance/config/entranceConfig';
import { ExhibitionCanvas } from '@/components/motion/exhibition-entrance/ExhibitionCanvas';
import { ARCHITECTURAL_EXPERIENCE_CONFIG } from '@/config/architecturalExperience';

export interface ArchitecturalMediaProps {
  /** True when the animation and camera zoom loop should run. */
  shouldPlay: boolean;
  /** Fires on first WebGL frame painted. */
  onReady: () => void;
  /** Fires if WebGL is unavailable, throws, or loses context. */
  onFailure: () => void;
}

/**
 * Lazy-loaded embedded WebGL adapter reusing the preserved exhibition assembly
 * (`src/components/motion/exhibition-entrance/`) in `experienceMode="embedded"`.
 *
 * - Plays continuously in a seamless loop with smooth zoom-in / zoom-out camera motion.
 * - Switches to `frameloop="demand"` when offscreen or tab-hidden so GPU drops idle.
 */
export default function ArchitecturalMedia({
  shouldPlay,
  onReady,
  onFailure,
}: ArchitecturalMediaProps) {
  const controllerRef = useRef<MasterEntranceController | null>(null);
  const startedRef = useRef(false);
  const awaitingLoopRef = useRef(false);
  const loopTimerRef = useRef<number | null>(null);
  const shouldPlayRef = useRef(shouldPlay);

  useEffect(() => {
    shouldPlayRef.current = shouldPlay;
  });

  const clearLoopTimer = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  const scheduleNextLoop = useCallback(() => {
    clearLoopTimer();
    if (!shouldPlayRef.current) return;
    loopTimerRef.current = window.setTimeout(() => {
      loopTimerRef.current = null;
      const ctrl = controllerRef.current;
      if (!ctrl || !shouldPlayRef.current) return;
      awaitingLoopRef.current = false;
      ctrl.play(1);
    }, ARCHITECTURAL_EXPERIENCE_CONFIG.loopHoldSec * 1000);
  }, [clearLoopTimer]);

  const handleControllerReady = useCallback(
    (controller: MasterEntranceController) => {
      controllerRef.current = controller;
      awaitingLoopRef.current = false;

      if (shouldPlayRef.current) {
        startedRef.current = true;
        controller.play(1);
      } else {
        controller.reset();
      }
    },
    [],
  );

  // Sync play / pause cleanly when scrolled offscreen or tab hidden
  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;

    if (shouldPlay) {
      if (!startedRef.current) {
        startedRef.current = true;
        awaitingLoopRef.current = false;
        ctrl.play(1);
      } else if (awaitingLoopRef.current) {
        scheduleNextLoop();
      } else {
        ctrl.resume();
      }
    } else {
      clearLoopTimer();
      ctrl.pause();
    }
  }, [shouldPlay, scheduleNextLoop, clearLoopTimer]);

  useEffect(() => {
    return () => {
      clearLoopTimer();
      controllerRef.current = null;
    };
  }, [clearLoopTimer]);

  const handleComplete = useCallback(() => {
    awaitingLoopRef.current = true;
    scheduleNextLoop();
  }, [scheduleNextLoop]);

  return (
    <ExhibitionCanvas
      profile={ENTRANCE_CONFIG.qualityProfiles.BALANCED}
      experienceMode="embedded"
      embeddedSchedule={ARCHITECTURAL_EXPERIENCE_CONFIG.schedule}
      embeddedFit
      embeddedZoomPulse
      cameraPresetId="establishing"
      frameloop={shouldPlay ? 'always' : 'demand'}
      showBoundaries={false}
      showValidationObjects={false}
      showBlueprint
      showPlatform
      showStalls
      showExhibits
      showRobotics
      useCinematicLighting
      enableMasterTimeline
      transparentBackground
      onReady={onReady}
      onFailure={onFailure}
      onMasterComplete={handleComplete}
      onMasterControllerReady={handleControllerReady}
    />
  );
}
