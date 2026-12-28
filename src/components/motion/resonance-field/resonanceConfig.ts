/**
 * Resonance Field — Pure Configuration & Identity for RRGI EXHIBITION 2026 Hero.
 * Zero Three.js imports so entry bundles stay lean and deterministic.
 */

export type ResonanceMode = 'wave' | 'spiral' | 'pulse';

export const RESONANCE_IDENTITY = {
  frameStampLabel: 'RRGI · 2026',
  frameStampSublabel: 'Resonance Field',
  frameMetaRight: 'Interactive Sculpture',
  frameCaption:
    'Move across or tap the field to send ripples through 400 kinetic anodized rods.',
  accessibilityDescription:
    'Interactive three-dimensional kinetic sculpture composed of 400 machined anodized rods rising and falling in smooth interference waves across deep slate, warm ivory, and signature orange crests.',
} as const;

export const RESONANCE_CONFIG = {
  gridCount: 20, // 20 x 20 = 400 precision-machined rods
  spacing: 0.255, // tight architectural pitch
  shaftRadius: 0.098,
  capRadius: 0.101,
  capHeight: 0.042,
  minHeight: 0.24,
  maxHeight: 1.92,
  defaultMode: 'wave' as ResonanceMode,
  modes: [
    { id: 'wave' as ResonanceMode, label: 'Wave' },
    { id: 'spiral' as ResonanceMode, label: 'Spiral' },
    { id: 'pulse' as ResonanceMode, label: 'Pulse' },
  ],
  palette: {
    studioBg:
      'radial-gradient(ellipse 84% 78% at 50% 42%, #1E2E48 0%, #121D32 58%, #0A1120 100%)',
    trayColor: '#101A2C',
    shaftColor: '#36465F',
    capTrough: '#263650',
    capMid: '#9CA8B8',
    capIvory: '#F2EEE3',
    capCrest: '#FF8500',
    capImpulse: '#E14A2E',
  },
  lightPalette: {
    shaftColor: '#E3DDD0',
    capTrough: '#EDE7DA',
    capMid: '#CBC2B1',
    capIvory: '#B7AEA0',
    capCrest: '#FF8500',
    capImpulse: '#C93632',
  },
  physics: {
    rippleStiffness: 38,
    rippleDamping: 3.1,
    rippleSpread: 0.42,
    hoverImpulse: 0.24,
    clickImpulse: 1.15,
    maxRipple: 0.92,
  },
} as const;
