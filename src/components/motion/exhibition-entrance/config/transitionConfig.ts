import { ENTRANCE_COLOR_TOKENS } from './materialTokens';
import { MASTER_TIMELINE_CONFIG } from './timelineConfig';
import type { HeroCoordinationStrategy } from '../types/transition.types';

/**
 * Authoritative configuration for the AN-13 Seamless Cinematic Homepage
 * Transition.
 *
 * Masking decision: Single horizontal architectural sliding-panel gateway
 * (left + right Deep Navy panels with a razor-thin 1px Signature Orange seam)
 * that closes at the end of AN-11 Shot 05 (`entranceApproach`) to conceal the
 * WebGL scene safely, then parts outward over the Warm Ivory homepage hero.
 *
 * Hero coordination decision: `settled-under-mask` — keeps HeroSection's
 * existing design untouched without forcing visitors to watch two consecutive
 * full entrance sequences.
 */
export const TRANSITION_CONFIG = {
  maskTechnique: 'sliding-gateway-panels' as const,
  heroStrategy: 'settled-under-mask' as HeroCoordinationStrategy,

  /**
   * Relative 0.00–0.60s schedule mapped 1:1 to
   * `MASTER_TIMELINE_CONFIG.slots.transition` (11.40–12.00s).
   */
  timing: {
    masterStartSec: MASTER_TIMELINE_CONFIG.slots.transition.start,
    totalDurationSec: MASTER_TIMELINE_CONFIG.slots.transition.duration,
    approach: { start: 0.0, duration: 0.18 },
    brandingExit: { start: 0.0, duration: 0.18 },
    maskClose: { start: 0.08, duration: 0.18 },
    canvasConcealPointSec: 0.26,
    maskOpen: { start: 0.28, duration: 0.25 },
    settleFade: { start: 0.5, duration: 0.1 },
    reducedMotionFadeSec: 0.12,
  },

  easing: {
    maskClose: 'power2.inOut',
    maskOpen: 'power3.inOut',
    brandingExit: 'power2.out',
    seamFade: 'power2.out',
    overlayFade: 'sine.out',
  },

  /**
   * Surface colors sourced strictly from ENTRANCE_COLOR_TOKENS / tokens.css.
   * Deep Navy closes over the 3D scene; Warm Ivory matches HeroSection's real
   * background (`data-surface="ivory"`).
   */
  colors: {
    panelSurface: ENTRANCE_COLOR_TOKENS.sceneBackground,   // #101B35 Deep Navy
    seamAccent: ENTRANCE_COLOR_TOKENS.accentDetail,        // #FF8500 Signature Orange
    homepageSurface: ENTRANCE_COLOR_TOKENS.platformSurface, // #F7F4EC Warm Ivory
  },

  /**
   * Local stacking order inside the `--z-entrance` (90) shell, keeping
   * SkipLink (100) above and GlobalHeader (40) / PageTransition (55) below.
   */
  layers: {
    canvas: 1,
    branding: 2,
    mask: 3,
    controls: 4,
  },

  /** Non-blocking readiness cap so missing optional assets never stall access. */
  homepageReadinessTimeoutMs: 650,
} as const;
