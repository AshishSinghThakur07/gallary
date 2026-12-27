import gsap from 'gsap';
import { BRANDING_CONFIG } from '../config/brandingConfig';

export type BrandingRevealState = 'HIDDEN' | 'REVEALING' | 'SETTLED';

export interface BrandingTimelineRefs {
  readonly root: HTMLElement | null;
  readonly accent: HTMLElement | null;
  readonly primaryLines: readonly (HTMLElement | null)[];
  readonly year: HTMLElement | null;
  readonly tagline: HTMLElement | null;
}

export interface BrandingTimelineOptions {
  /** Uses restrained opacity-only settle with zero vertical masking travel. */
  readonly reducedMotion?: boolean;
  /** Includes the optional verified tagline line in the reveal choreography. */
  readonly showTagline?: boolean;
  /** Optional state observer (fires only on meaningful state transitions). */
  readonly onStateChange?: (state: BrandingRevealState) => void;
}

export interface BrandingAnimationController {
  /** Child GSAP timeline designed to plug into MasterEntranceTimeline `brandingSlot`. */
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  destroy: () => void;
}

/**
 * Builds the scrub-safe AN-12 Architectural Masked Typography Reveal timeline.
 *
 * Key design choices:
 * - GPU-composited properties only (`transform`, `opacity`) — zero layout thrash.
 * - `immediateRender: false` paired with explicit `applyInitialState()` so forward
 *   and backward scrubbing via AN-10's MasterEntranceTimeline stays deterministic.
 * - No autoplay on creation; controlled strictly by host or MasterEntranceTimeline.
 * - Leaves `root`, `wordmark`, and `accent` refs cleanly exposed for AN-13 exit
 *   choreography without implementing the exit animation prematurely.
 */
export function createBrandingTimeline(
  refs: BrandingTimelineRefs,
  options: BrandingTimelineOptions = {},
): BrandingAnimationController {
  const { timing, easing } = BRANDING_CONFIG;
  const reducedMotion = Boolean(options.reducedMotion);
  const showTagline = options.showTagline ?? false;
  const primaryEls = refs.primaryLines.filter((el): el is HTMLElement => el !== null);
  let lastState: BrandingRevealState = 'HIDDEN';

  const emitState = (next: BrandingRevealState) => {
    if (lastState !== next) {
      lastState = next;
      options.onStateChange?.(next);
    }
  };

  const applyInitialState = () => {
    if (refs.root) {
      gsap.set(refs.root, { opacity: 0 });
    }
    if (refs.accent) {
      gsap.set(
        refs.accent,
        reducedMotion
          ? { scaleX: 1, opacity: 0, transformOrigin: 'left center' }
          : { scaleX: 0, opacity: 1, transformOrigin: 'left center' },
      );
    }
    if (primaryEls.length > 0) {
      gsap.set(
        primaryEls,
        reducedMotion
          ? { yPercent: 0, opacity: 0 }
          : { yPercent: 112, opacity: 0 },
      );
    }
    if (refs.year) {
      gsap.set(
        refs.year,
        reducedMotion
          ? { yPercent: 0, opacity: 0 }
          : { yPercent: 112, opacity: 0 },
      );
    }
    if (refs.tagline && showTagline) {
      gsap.set(
        refs.tagline,
        reducedMotion
          ? { yPercent: 0, opacity: 0 }
          : { yPercent: 85, opacity: 0 },
      );
    }
    emitState('HIDDEN');
  };

  const applySettledState = () => {
    if (refs.root) gsap.set(refs.root, { opacity: 1 });
    if (refs.accent) gsap.set(refs.accent, { scaleX: 1, opacity: 1 });
    if (primaryEls.length > 0) gsap.set(primaryEls, { yPercent: 0, opacity: 1 });
    if (refs.year) gsap.set(refs.year, { yPercent: 0, opacity: 1 });
    if (refs.tagline && showTagline) gsap.set(refs.tagline, { yPercent: 0, opacity: 1 });
    emitState('SETTLED');
  };

  // Master-composed child timeline (NOT paused; MasterEntranceTimeline controls playhead)
  const tl = gsap.timeline({
    onUpdate: () => {
      const p = tl.progress();
      if (p <= 0.001) emitState('HIDDEN');
      else if (p >= 0.999) emitState('SETTLED');
      else emitState('REVEALING');
    },
    onComplete: () => emitState('SETTLED'),
  });

  // Always lock initial hidden visual frame cleanly before constructing tweens
  applyInitialState();

  if (refs.root) {
    tl.fromTo(
      refs.root,
      { opacity: 0 },
      { opacity: 1, duration: 0.06, ease: 'none', immediateRender: false },
      0,
    );
  }

  if (reducedMotion) {
    const targets = [
      refs.accent,
      ...primaryEls,
      refs.year,
      showTagline ? refs.tagline : null,
    ].filter((el): el is HTMLElement => el !== null);

    if (targets.length > 0) {
      tl.fromTo(
        targets,
        { opacity: 0 },
        {
          opacity: 1,
          duration: timing.reducedMotionFadeSec,
          ease: 'power1.out',
          immediateRender: false,
        },
        0,
      );
    }
  } else {
    // 1. Restrained Signature Orange architectural hairline
    if (refs.accent) {
      tl.fromTo(
        refs.accent,
        { scaleX: 0, opacity: 1 },
        {
          scaleX: 1,
          opacity: 1,
          duration: timing.accent.duration,
          ease: easing.accent,
          immediateRender: false,
        },
        timing.accent.start,
      );
    }

    // 2. Architectural masked rise for primary wordmark line(s)
    if (primaryEls.length > 0) {
      tl.fromTo(
        primaryEls,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: timing.primary.duration,
          stagger: 0.045,
          ease: easing.wordmark,
          immediateRender: false,
        },
        timing.primary.start,
      );
    }

    // 3. Settled tabular year reveal
    if (refs.year) {
      tl.fromTo(
        refs.year,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: timing.year.duration,
          ease: easing.wordmark,
          immediateRender: false,
        },
        timing.year.start,
      );
    }

    // 4. Optional quiet editorial tagline
    if (refs.tagline && showTagline) {
      tl.fromTo(
        refs.tagline,
        { yPercent: 85, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: timing.tagline.duration,
          ease: easing.tagline,
          immediateRender: false,
        },
        timing.tagline.start,
      );
    }
  }

  // Pad timeline strictly to the authoritative 0.50s master branding window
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
      if (clamped <= 0.001) emitState('HIDDEN');
      else if (clamped >= 0.999) emitState('SETTLED');
      else emitState('REVEALING');
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      applySettledState();
    },
    destroy: () => {
      tl.kill();
    },
  };
}
