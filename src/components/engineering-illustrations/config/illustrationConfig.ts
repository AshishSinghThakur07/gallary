/**
 * Institutional palette & studio configuration shared across all seven
 * engineering illustrations (IA-01 through IA-07).
 */
export const ILLUSTRATION_PALETTE = {
  // Institutional identity
  navy: '#101B35',
  ivory: '#F7F4EC',
  orange: '#FF8500',
  orangeSoft: '#FFB15C',
  // Industrial hardware materials (IA-15 calibrated PBR palette)
  brushedAluminum: '#B7C1CD',
  aluminumLight: '#CFD7E1',
  graphite: '#303A48',
  graphiteDark: '#1E2531',
  copper: '#BC8052',
  copperBright: '#D59866',
  technicalBlue: '#526C91',
  pcbSubstrate: '#162235',
  pcbEdge: '#23324A',
  siliconBase: '#283448',
  siliconMid: '#3C516F',
  signalWhite: '#E4E7EA',
  // Seamless atmospheric navy studio background (IA-15 warm-vs-cool depth)
  bgOuter: '#0D1422',
  bgMid: '#162236',
  bgHorizon: '#3B4D64',
} as const;

export const ILLUSTRATION_TIMING = {
  themeTransitionMs: 460,
  maxFrameDeltaSec: 0.05,
  defaultDurationMs: 7000,
  progressUiSyncMs: 66,
} as const;
