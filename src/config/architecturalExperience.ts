import type { EmbeddedTimelineSchedule } from '@/components/motion/exhibition-entrance/animation/masterEntranceTimeline';

/**
 * Configuration for Experience A — the preserved exhibition assembly embedded
 * inside the existing Architectural View / Scale Model card (`#about`).
 *
 * Strictly independent of the global preloader session key, skip controls, and
 * fullscreen entrance transitions.
 */
export const ARCHITECTURAL_EXPERIENCE_CONFIG = {
  /** Total sequential playback duration (seconds) across all assembly stages. */
  totalDurationSec: 6.6,

  /** Brief hold (seconds) on the assembled hall before automatically looping. */
  loopHoldSec: 1.8,

  /** Continuous orthographic zoom-in / zoom-out multiplier range around fit zoom. */
  zoomPulse: {
    minScale: 0.88,
    maxScale: 1.12,
    periodSec: 8.4,
  },

  /** Sequential stage windows: Blueprint -> Platform -> Booths -> Exhibits -> Robotics -> Lighting. */
  schedule: {
    lighting: { start: 0.0, duration: 6.2 },
    blueprint: { start: 0.0, duration: 1.05 },
    blueprintFadeStart: 1.0,
    blueprintFadeDuration: 0.35,
    platform: { start: 0.95, duration: 1.05 },
    stalls: { start: 1.95, duration: 1.2 },
    exhibits: { start: 3.1, duration: 1.05 },
    robotics: { start: 4.1, duration: 2.35 },
    totalDurationSec: 6.6,
  } satisfies EmbeddedTimelineSchedule,

  /** IntersectionObserver configuration for lazy mount and viewport-gated playback. */
  visibility: {
    /** Preload lazy 3D chunk slightly before entering the viewport. */
    preloadRootMargin: '180px 0px 180px 0px',
    /** Begin playback / pause playback when >= 20% of the card is visible. */
    playThreshold: 0.2,
  },

  /** Accessible control copy matching the site's concise editorial tone. */
  labels: {
    region: 'Interactive architectural exhibition assembly',
    play: 'Play assembly animation',
    pause: 'Pause assembly animation',
    replay: 'Replay assembly animation',
    enterFullscreen: 'View architectural model fullscreen',
    exitFullscreen: 'Exit fullscreen view',
    posterAlt: 'Isometric conceptual architectural layout of RRGI TECHEXPO',
  },
} as const;
