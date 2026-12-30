/**
 * Resonance Field — Pure Configuration & Identity for RRGI TECHEXPO Hero.
 * Strict white-and-orange architectural material palette (zero dark/grey pistons).
 */

export type ResonanceMode = 'wave';

export const RESONANCE_IDENTITY = {
  accessibilityDescription:
    'Interactive full-screen kinetic piston installation composed of matte white ceramic and satin orange anodized cylinders rising and falling in smooth coordinated waves.',
} as const;

export const RESONANCE_CONFIG = {
  gridCount: 20,
  spacing: 0.44,
  shaftRadius: 0.146,
  capRadius: 0.15,
  capHeight: 0.052,
  minHeight: 0.28,
  maxHeight: 1.95,
  defaultMode: 'wave' as ResonanceMode,
  /** Approved hero material palette — exclusively white & orange tones. */
  lightPalette: {
    primaryWhite: '#FFFFFF',
    warmWhite: '#FFFCF6',
    softIvory: '#F7F4EC',
    signatureOrange: '#FF8500',
    warmOrange: '#FF9828',
    lightOrange: '#FFB45C',
  },
  physics: {
    rippleStiffness: 34,
    rippleDamping: 3.6,
    rippleSpread: 0.38,
    hoverImpulse: 0.14,
    clickImpulse: 0.46,
    maxRipple: 0.38,
  },
} as const;
