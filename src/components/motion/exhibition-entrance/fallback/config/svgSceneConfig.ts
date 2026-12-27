import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import { ENTRANCE_EASING } from '../../config/motionTokens';

/**
 * Pure TypeScript configuration for the AN-15 Lightweight SVG Exhibition
 * Assembly Fallback.
 *
 * Strictly zero Three.js imports so this module can be lazy-loaded in its own
 * minimal bundle whenever WebGL is unavailable or disabled.
 */
export const SVG_SCENE_CONFIG = {
  viewBox: {
    width: 960,
    height: 620,
    originX: 480,
    originY: 368,
    /** Pixels per world unit along isometric axes (true 2:1 drafting ratio). */
    isoScaleX: 34,
    isoScaleY: 17,
    elevationScale: 34,
  },

  /**
   * Restrained architectural tonal palette strictly derived from the official
   * Deep Navy, Warm Ivory, Signature Orange, and Editorial Red brand tokens.
   * Face shades simulate directional sunlight without heavy SVG blur filters.
   */
  palette: {
    bg: ENTRANCE_COLOR_TOKENS.sceneBackground,        // #101B35 Deep Navy
    blueprintGrid: 'rgba(247, 244, 236, 0.08)',
    blueprintLine: 'rgba(247, 244, 236, 0.42)',
    blueprintAccent: ENTRANCE_COLOR_TOKENS.accentDetail, // #FF8500

    plinthTop: '#243354',
    plinthLeft: '#1A2847',
    plinthRight: '#0C152A',

    deckTop: ENTRANCE_COLOR_TOKENS.platformSurface,   // #F7F4EC Warm Ivory
    deckLeft: '#E6E0D3',
    deckRight: '#D2CBBC',
    walkwayTop: '#EFEAE0',
    walkwayAccent: ENTRANCE_COLOR_TOKENS.accentDetail,

    boothWallFront: '#FFFFFF',
    boothWallLeft: '#EDE8DC',
    boothWallRight: '#D8D2C5',
    boothBeam: '#1A2847',
    boothBeamTop: '#2B3B5E',
    pedestalTop: '#EFEAE0',
    pedestalLeft: '#DDD6C7',
    pedestalRight: '#C8C0B0',

    metalTop: '#8C95A1',
    metalLeft: '#68717D',
    metalRight: '#4B5460',

    darkTop: '#2B3B5E',
    darkLeft: '#1A2847',
    darkRight: '#101B35',

    orangeTop: '#FF9B2E',
    orangeMain: ENTRANCE_COLOR_TOKENS.accentDetail,   // #FF8500
    orangeDark: '#CC6A00',

    redAccent: ENTRANCE_COLOR_TOKENS.secondaryAccent, // #C93632
    ivoryGlow: 'rgba(247, 244, 236, 0.24)',
    orangeGlow: 'rgba(255, 133, 0, 0.22)',
  },

  /**
   * Lightweight SVG fallback schedule (~3.40s total — mirrors the enhanced
   * robotic CPU pickup & transfer story while staying well below svgDeadlineMs).
   */
  timing: {
    totalDurationSec: 3.4,
    devSlowTimeScale: 0.35,
    blueprint: { start: 0.0, duration: 0.3 },
    platform: { start: 0.25, duration: 0.35 },
    stalls: { start: 0.5, duration: 0.45 },
    exhibits: { start: 0.8, duration: 0.45 },
    robotics: { start: 1.1, duration: 1.0 },
    lighting: { start: 2.0, duration: 0.35 },
    branding: { start: 2.3, duration: 0.6 },
    transition: { start: 2.9, duration: 0.5 },
  },

  easing: {
    blueprint: 'power2.inOut',
    platform: ENTRANCE_EASING.architecturalEmerge,
    stalls: ENTRANCE_EASING.componentPlacement,
    exhibits: ENTRANCE_EASING.componentPlacement,
    robotics: ENTRANCE_EASING.mechanicalMove,
    lighting: 'power1.out',
    camera: 'sine.inOut',
  },
} as const;

export type SvgEntranceStage =
  | 'IDLE'
  | 'BLUEPRINT'
  | 'PLATFORM'
  | 'STALLS'
  | 'EXHIBITS'
  | 'ROBOTICS'
  | 'LIGHTING'
  | 'BRANDING'
  | 'TRANSITION'
  | 'COMPLETED';

export type EntranceRendererMode =
  | 'FULL_3D'
  | 'OPTIMIZED_3D'
  | 'SVG'
  | 'STATIC'
  | 'BYPASS';
