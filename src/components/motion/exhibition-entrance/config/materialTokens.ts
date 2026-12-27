import type { MaterialPreset, MaterialTokenId } from '../types/scene.types';

/**
 * Semantic animation color tokens extracted strictly from src/styles/tokens.css.
 * Zero arbitrary replacement hues and zero GPU resource allocation on import.
 */
export const ENTRANCE_COLOR_TOKENS = {
  sceneBackground: '#101B35',      // --palette-navy
  blueprintLines: '#F7F4EC',       // --palette-ivory (subtle opacity in material)
  blueprintAccent: '#FF8500',      // --palette-orange
  exhibitionBase: '#1A2847',       // --palette-navy-elevated
  platformSurface: '#F7F4EC',      // --palette-ivory
  boothStructure: '#FFFFFF',       // --palette-white
  exhibitPedestal: '#EFEAE0',      // --palette-ivory-subtle
  scientificModel: '#101B35',      // --palette-navy
  roboticComponent: '#243354',     // --palette-navy-muted
  roboticHighlight: '#68717D',     // --palette-slate
  accentDetail: '#FF8500',         // --palette-orange
  secondaryAccent: '#C93632',      // --palette-red (sparingly)
  activeIllumination: '#FF8500',   // --palette-orange
  secondaryIllumination: '#F7F4EC', // --palette-ivory
  brandingPrimary: '#F7F4EC',      // --palette-ivory
  brandingAccent: '#FF8500',       // --palette-orange
  shadowTone: '#101B35',           // --palette-navy
  ruleTone: '#2B3B5E',             // --palette-navy-rule
} as const;

/**
 * Conservative architectural PBR material presets for procedural Three.js geometry.
 * Designed for crisp miniature gallery realism without expensive transmission or
 * excessive emissive glow.
 */
export const ENTRANCE_MATERIAL_TOKENS: Readonly<Record<MaterialTokenId, MaterialPreset>> = {
  architecturalMatte: {
    id: 'architecturalMatte',
    label: 'Architectural Matte',
    color: ENTRANCE_COLOR_TOKENS.boothStructure,
    roughness: 0.88,
    metalness: 0.04,
    opacity: 1,
    transparent: false,
    emissive: '#000000',
    emissiveIntensity: 0,
  },
  premiumIvory: {
    id: 'premiumIvory',
    label: 'Premium Ivory Surface',
    color: ENTRANCE_COLOR_TOKENS.platformSurface,
    roughness: 0.78,
    metalness: 0.05,
    opacity: 1,
    transparent: false,
    emissive: '#000000',
    emissiveIntensity: 0,
  },
  brushedMetal: {
    id: 'brushedMetal',
    label: 'Brushed Metal',
    color: ENTRANCE_COLOR_TOKENS.roboticHighlight,
    roughness: 0.34,
    metalness: 0.78,
    opacity: 1,
    transparent: false,
    emissive: '#000000',
    emissiveIntensity: 0,
  },
  darkIndustrial: {
    id: 'darkIndustrial',
    label: 'Dark Industrial',
    color: ENTRANCE_COLOR_TOKENS.roboticComponent,
    roughness: 0.56,
    metalness: 0.42,
    opacity: 1,
    transparent: false,
    emissive: '#000000',
    emissiveIntensity: 0,
  },
  signatureOrangeAccent: {
    id: 'signatureOrangeAccent',
    label: 'Signature Orange Accent',
    color: ENTRANCE_COLOR_TOKENS.accentDetail,
    roughness: 0.42,
    metalness: 0.12,
    opacity: 1,
    transparent: false,
    emissive: ENTRANCE_COLOR_TOKENS.activeIllumination,
    emissiveIntensity: 0.14,
  },
  scientificDisplay: {
    id: 'scientificDisplay',
    label: 'Scientific Display',
    color: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
    roughness: 0.18,
    metalness: 0.08,
    opacity: 0.38,
    transparent: true,
    emissive: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
    emissiveIntensity: 0.08,
  },
  blueprintLine: {
    id: 'blueprintLine',
    label: 'Blueprint Material',
    color: ENTRANCE_COLOR_TOKENS.blueprintLines,
    roughness: 1,
    metalness: 0,
    opacity: 0.42,
    transparent: true,
    emissive: ENTRANCE_COLOR_TOKENS.blueprintLines,
    emissiveIntensity: 0.25,
    toneMapped: false,
  },
  emissiveIndicator: {
    id: 'emissiveIndicator',
    label: 'Emissive Indicator',
    color: ENTRANCE_COLOR_TOKENS.activeIllumination,
    roughness: 0.28,
    metalness: 0,
    opacity: 1,
    transparent: false,
    emissive: ENTRANCE_COLOR_TOKENS.activeIllumination,
    emissiveIntensity: 0.9,
    toneMapped: false,
  },
} as const;
