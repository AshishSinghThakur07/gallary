import { useEffect, useRef } from 'react';
import {
  createHomepageTransitionTimeline,
  type HomepageTransitionController,
} from '../animation/homepageTransitionTimeline';
import { ArchitecturalMask } from './ArchitecturalMask';
import type {
  ArchitecturalMaskRefs,
  BrandingExitRefs,
  TransitionCompletionReason,
  TransitionPhase,
} from '../types/transition.types';

export interface TransitionHandoffHandle {
  readonly timeline: gsap.core.Timeline;
  readonly play: (timeScale?: number) => void;
  readonly pause: () => void;
  readonly reset: () => void;
  readonly seek: (normalizedProgress: number) => void;
  readonly completeImmediately: () => void;
}

export interface EntranceTransitionProps {
  /** Connects AN-12 branding elements for synchronized exit during gateway approach. */
  brandingRefs?: BrandingExitRefs | null;
  /** Respects prefers-reduced-motion or dev override. */
  reducedMotion?: boolean;
  /** Fired on meaningful transition phase transitions. */
  onPhaseChange?: (phase: TransitionPhase) => void;
  /**
   * Fired deterministically when sliding panels conceal (true) or uncover
   * (false) the 3D WebGL canvas — safe WebGL teardown / hide point.
   */
  onCanvasConcealedChange?: (concealed: boolean) => void;
  /** Fired once the transition reaches its settled state. */
  onComplete?: (reason: TransitionCompletionReason) => void;
  /** Exposes composable handle for MasterEntranceTimeline `transitionSlot`. */
  onControllerReady?: (handle: TransitionHandoffHandle | null) => void;
  className?: string;
}

/**
 * Composable AN-13 Seamless Cinematic Homepage Transition layer.
 * Connects AN-11's `entranceApproach` endpoint and AN-12's branding exit to
 * the real Warm Ivory homepage via a single architectural sliding-panel mask.
 */
export function EntranceTransition({
  brandingRefs = null,
  reducedMotion = false,
  onPhaseChange,
  onCanvasConcealedChange,
  onComplete,
  onControllerReady,
  className,
}: EntranceTransitionProps) {
  const maskRef = useRef<ArchitecturalMaskRefs | null>(null);
  const controllerRef = useRef<HomepageTransitionController | null>(null);
  const phaseCbRef = useRef(onPhaseChange);
  const concealCbRef = useRef(onCanvasConcealedChange);
  const completeCbRef = useRef(onComplete);
  const readyCbRef = useRef(onControllerReady);

  useEffect(() => {
    phaseCbRef.current = onPhaseChange;
    concealCbRef.current = onCanvasConcealedChange;
    completeCbRef.current = onComplete;
    readyCbRef.current = onControllerReady;
  });

  useEffect(() => {
    if (!maskRef.current) return;

    const controller = createHomepageTransitionTimeline(
      maskRef.current,
      brandingRefs,
      {
        reducedMotion,
        onPhaseChange: (phase) => phaseCbRef.current?.(phase),
        onCanvasConcealedChange: (concealed) => concealCbRef.current?.(concealed),
        onComplete: (reason) => completeCbRef.current?.(reason),
      },
    );
    controllerRef.current = controller;

    readyCbRef.current?.({
      timeline: controller.timeline,
      play: (scale) => controller.play(scale),
      pause: () => controller.pause(),
      reset: () => controller.reset(),
      seek: (progress) => controller.seek(progress),
      completeImmediately: () => controller.completeImmediately(),
    });

    return () => {
      readyCbRef.current?.(null);
      controller.destroy();
      controllerRef.current = null;
    };
  }, [brandingRefs, reducedMotion]);

  return <ArchitecturalMask ref={maskRef} className={className} />;
}
