/**
 * Read-only visual design language reverse-engineered from the finalized
 * RRGI EXHIBITION 2026 preloader (isolated copy — zero runtime coupling).
 */
export const INTERNAL_SCENE_TOKENS = {
  eventName: 'RRGI EXHIBITION 2026',
  institution: 'RRGI',
  year: '2026',

  palette: {
    deepNavy: '#101B35',
    navyPlate: '#1A2847',
    industrialNavy: '#243354',
    warmIvory: '#F7F4EC',
    ivorySubtle: '#EFEAE0',
    ivoryRule: '#D9D3C4',
    signatureOrange: '#FF8500',
    editorialRed: '#C93632',
    brushedMetal: '#9BA4B0',
    slateMetal: '#68717D',
    charcoal: '#171A20',
    pcbEmerald: '#18312B',
    warmTimber: '#B99364',
    warmLight: '#FFF9F0',
    coolRim: '#CFE0FA',
  },

  materials: {
    ivory: { color: '#F7F4EC', roughness: 0.78, metalness: 0.04 },
    ivoryWall: { color: '#F4F0E6', roughness: 0.86, metalness: 0.02 },
    navyFrame: { color: '#1A2847', roughness: 0.56, metalness: 0.34 },
    industrialNavy: { color: '#243354', roughness: 0.48, metalness: 0.45 },
    charcoal: { color: '#171A20', roughness: 0.38, metalness: 0.68 },
    brushedMetal: { color: '#9BA4B0', roughness: 0.24, metalness: 0.88 },
    timber: { color: '#B99364', roughness: 0.72, metalness: 0.04 },
    emerald: { color: '#18312B', roughness: 0.58, metalness: 0.14 },
    orange: { color: '#FF8500', roughness: 0.34, metalness: 0.18 },
  },

  lighting: {
    exposure: 1.22,
    keyPosition: [11, 16, 10] as const,
    rimPosition: [-10, 8, -9] as const,
    keyIntensity: 2.1,
    rimIntensity: 0.85,
    hemiIntensity: 0.72,
    ambientIntensity: 0.34,
  },

  fonts: {
    display:
      '"Space Grotesk Variable", "Space Grotesk", "Manrope Variable", system-ui, sans-serif',
    body: '"Manrope Variable", "Manrope", system-ui, sans-serif',
  },
} as const;
