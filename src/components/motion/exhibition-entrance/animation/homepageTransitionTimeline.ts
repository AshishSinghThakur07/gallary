import gsap from 'gsap';
import { TRANSITION_CONFIG } from '../config/transitionConfig';
import type {
  ArchitecturalMaskRefs,
  BrandingExitRefs,
  TransitionCompletionReason,
  TransitionPhase,
} from '../types/transition.types';

export interface HomepageTransitionTimelineOptions {
  /** Uses instant opacity settle instead of panel slide under reduced motion. */
  readonly reducedMotion?: boolean;
  /** Fired only when the transition phase changes. */
  readonly onPhaseChange?: (phase: TransitionPhase) => void;
  /**
   * Fired deterministically whenever the doors fully cover (true) or uncover
   * (false) the 3D WebGL canvas — scrub-safe in both directions.
   */
  readonly onCanvasConcealedChange?: (concealed: boolean) => void;
  /** Fired once when the transition timeline naturally completes. */
  readonly onComplete?: (reason: TransitionCompletionReason) => void;
}

export interface HomepageTransitionController {
  /** Child GSAP timeline plugged straight into MasterEntranceTimeline `transitionSlot`. */
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  destroy: () => void;
}

/**
 * Builds the scrub-safe AN-13 Seamless Cinematic Homepage Transition timeline
 * mapped 1:1 to `MASTER_TIMELINE_CONFIG.slots.transition` (`3.50–4.00s`).
 *
 * Choreography (single architectural sliding-gateway technique):
 *   0.00–0.16s  Branding wordmark exits quietly while camera enters gateway
 *   0.08–0.23s  Deep Navy left/right panels close with 1px Signature Orange seam
 *   0.23s       WebGL scene is safely concealed behind the closed panels
 *   0.24–0.46s  Panels part symmetrically outward revealing the Warm Ivory homepage
 *   0.42–0.50s  Mask fades cleanly and relinquishes all interaction
 */
export function createHomepageTransitionTimeline(
  maskRefs: ArchitecturalMaskRefs,
  brandingRefs: BrandingExitRefs | null,
  options: HomepageTransitionTimelineOptions = {},
): HomepageTransitionController {
  const { timing, easing } = TRANSITION_CONFIG;
  const reducedMotion = Boolean(options.reducedMotion);
  const concealRatio = timing.canvasConcealPointSec / timing.totalDurationSec;

  let lastPhase: TransitionPhase = 'IDLE';
  let lastConcealed: boolean | null = null;

  const emitPhase = (next: TransitionPhase) => {
    if (lastPhase !== next) {
      lastPhase = next;
      options.onPhaseChange?.(next);
    }
  };

  const emitConcealed = (concealed: boolean) => {
    if (lastConcealed !== concealed) {
      lastConcealed = concealed;
      options.onCanvasConcealedChange?.(concealed);
    }
  };

  const applyInitialState = () => {
    if (maskRefs.root) {
      gsap.set(maskRefs.root, { opacity: 1, visibility: 'visible' });
    }
    if (maskRefs.leftPanel) {
      gsap.set(maskRefs.leftPanel, { xPercent: -100 });
    }
    if (maskRefs.rightPanel) {
      gsap.set(maskRefs.rightPanel, { xPercent: 100 });
    }
    if (maskRefs.centerSeam) {
      gsap.set(maskRefs.centerSeam, {
        scaleY: 0,
        opacity: 0,
        transformOrigin: 'center center',
      });
    }
    emitConcealed(false);
    emitPhase('IDLE');
  };

  const applySettledState = () => {
    if (maskRefs.root) {
      gsap.set(maskRefs.root, { opacity: 0, visibility: 'hidden' });
    }
    if (maskRefs.leftPanel) {
      gsap.set(maskRefs.leftPanel, { xPercent: -100 });
    }
    if (maskRefs.rightPanel) {
      gsap.set(maskRefs.rightPanel, { xPercent: 100 });
    }
    if (maskRefs.centerSeam) {
      gsap.set(maskRefs.centerSeam, { scaleY: 0, opacity: 0 });
    }
    if (brandingRefs?.root) {
      gsap.set(brandingRefs.root, { opacity: 0 });
    }
    emitConcealed(true);
    emitPhase('SETTLED');
  };

  const syncDerivedState = (progress: number) => {
    const concealed = progress >= concealRatio;
    emitConcealed(concealed);

    if (progress <= 0.001) emitPhase('IDLE');
    else if (progress < timing.maskClose.start / timing.totalDurationSec) emitPhase('APPROACH');
    else if (progress < concealRatio) emitPhase('MASK_CLOSE');
    else if (progress < 0.999) emitPhase('REVEAL');
    else emitPhase('SETTLED');
  };

  // Master-composed child timeline (NOT paused; controlled strictly by MasterEntranceTimeline)
  const tl = gsap.timeline({
    onUpdate: () => {
      syncDerivedState(tl.progress());
    },
    onComplete: () => {
      applySettledState();
      options.onComplete?.(reducedMotion ? 'reduced-motion' : 'normal');
    },
  });

  applyInitialState();

  if (reducedMotion) {
    if (maskRefs.root) {
      tl.fromTo(
        maskRefs.root,
        { opacity: 1 },
        {
          opacity: 0,
          duration: timing.reducedMotionFadeSec,
          ease: easing.overlayFade,
          immediateRender: false,
        },
        0,
      );
    }
    if (brandingRefs?.root) {
      tl.fromTo(
        brandingRefs.root,
        { opacity: 1 },
        {
          opacity: 0,
          duration: timing.reducedMotionFadeSec,
          ease: easing.overlayFade,
          immediateRender: false,
        },
        0,
      );
    }
  } else {
    // 1. Restrained AN-12 branding exit synchronized with gateway approach
    if (brandingRefs?.wordmark) {
      tl.fromTo(
        brandingRefs.wordmark,
        { yPercent: 0, opacity: 1 },
        {
          yPercent: -14,
          opacity: 0,
          duration: timing.brandingExit.duration,
          ease: easing.brandingExit,
          immediateRender: false,
        },
        timing.brandingExit.start,
      );
    } else if (brandingRefs?.root) {
      tl.fromTo(
        brandingRefs.root,
        { opacity: 1 },
        {
          opacity: 0,
          duration: timing.brandingExit.duration,
          ease: easing.brandingExit,
          immediateRender: false,
        },
        timing.brandingExit.start,
      );
    }

    // 2. Architectural sliding gateway panels close across the WebGL scene
    if (maskRefs.leftPanel) {
      tl.fromTo(
        maskRefs.leftPanel,
        { xPercent: -100 },
        {
          xPercent: 0,
          duration: timing.maskClose.duration,
          ease: easing.maskClose,
          immediateRender: false,
        },
        timing.maskClose.start,
      );
    }
    if (maskRefs.rightPanel) {
      tl.fromTo(
        maskRefs.rightPanel,
        { xPercent: 100 },
        {
          xPercent: 0,
          duration: timing.maskClose.duration,
          ease: easing.maskClose,
          immediateRender: false,
        },
        timing.maskClose.start,
      );
    }
    if (maskRefs.centerSeam) {
      tl.fromTo(
        maskRefs.centerSeam,
        { scaleY: 0, opacity: 0 },
        {
          scaleY: 1,
          opacity: 1,
          duration: timing.maskClose.duration,
          ease: easing.seamFade,
          immediateRender: false,
        },
        timing.maskClose.start,
      );
    }

    // Ensure branding container is fully hidden right as panels seal
    if (brandingRefs?.root) {
      tl.set(brandingRefs.root, { opacity: 0 }, timing.canvasConcealPointSec);
    }

    // 3. Panels part symmetrically outward, unveiling the Warm Ivory homepage
    if (maskRefs.centerSeam) {
      tl.fromTo(
        maskRefs.centerSeam,
        { opacity: 1, scaleY: 1 },
        {
          opacity: 0,
          scaleY: 0.92,
          duration: 0.08,
          ease: easing.seamFade,
          immediateRender: false,
        },
        timing.maskOpen.start,
      );
    }
    if (maskRefs.leftPanel) {
      tl.fromTo(
        maskRefs.leftPanel,
        { xPercent: 0 },
        {
          xPercent: -100,
          duration: timing.maskOpen.duration,
          ease: easing.maskOpen,
          immediateRender: false,
        },
        timing.maskOpen.start,
      );
    }
    if (maskRefs.rightPanel) {
      tl.fromTo(
        maskRefs.rightPanel,
        { xPercent: 0 },
        {
          xPercent: 100,
          duration: timing.maskOpen.duration,
          ease: easing.maskOpen,
          immediateRender: false,
        },
        timing.maskOpen.start,
      );
    }

    // 4. Clean final fade + hide
    if (maskRefs.root) {
      tl.fromTo(
        maskRefs.root,
        { opacity: 1 },
        {
          opacity: 0,
          duration: timing.settleFade.duration,
          ease: easing.overlayFade,
          immediateRender: false,
        },
        timing.settleFade.start,
      );
    }
  }

  // Pad strictly to the 0.50s master transition slot
  tl.set({}, {}, timing.totalDurationSec);

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      applyInitialState();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => tl.pause(),
    reset: () => {
      tl.pause(0);
      applyInitialState();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      tl.pause();
      tl.progress(clamped);
      syncDerivedState(clamped);
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      applySettledState();
      options.onComplete?.(reducedMotion ? 'reduced-motion' : 'normal');
    },
    destroy: () => {
      tl.kill();
    },
  };
}
