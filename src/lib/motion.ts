/**
 * Unified motion constants mirroring CSS custom properties in src/styles/tokens.css.
 * Single JS/TS contract for GSAP timelines, ScrollTrigger sequences, entrances,
 * and route transitions. Avoids duplicate timing values across components.
 */

export const MOTION_DURATION_MS = {
  // Global baseline tokens
  instant: 100,
  microFast: 180,
  button: 210,
  icon: 240,
  hoverUi: 300,
  card: 400,
  content: 620,
  section: 720,
  ambient: 8000,
  // Preserved legacy aliases (kept in sync with src/styles/tokens.css)
  hoverFast: 160,
  hover: 200,
  hoverSlow: 240,
  micro: 280,
  microSlow: 340,
  page: 450,
  reveal: 750,
  revealSlow: 880,
  cinematic: 1050,
  cinematicSlow: 1180,
  entranceDesktop: 1120,
  entranceMobile: 840,
} as const;

export const MOTION_DURATION_SEC = {
  instant: MOTION_DURATION_MS.instant / 1000,
  microFast: MOTION_DURATION_MS.microFast / 1000,
  button: MOTION_DURATION_MS.button / 1000,
  icon: MOTION_DURATION_MS.icon / 1000,
  hoverUi: MOTION_DURATION_MS.hoverUi / 1000,
  card: MOTION_DURATION_MS.card / 1000,
  page: MOTION_DURATION_MS.page / 1000,
  content: MOTION_DURATION_MS.content / 1000,
  section: MOTION_DURATION_MS.section / 1000,
  reveal: MOTION_DURATION_MS.reveal / 1000,
  cinematic: MOTION_DURATION_MS.cinematic / 1000,
  ambient: MOTION_DURATION_MS.ambient / 1000,
} as const;

export const MOTION_STAGGER_MS = {
  tight: 50,
  base: 70,
  tile: 80,
  wide: 90,
} as const;

export const MOTION_EASING = {
  standard: [0.4, 0, 0.2, 1] as const,
  entrance: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  natural: [0.22, 1, 0.36, 1] as const,
  symmetrical: [0.65, 0, 0.35, 1] as const,
  // Preserved aliases
  editorial: [0.22, 1, 0.36, 1] as const,
  sharp: [0.16, 1, 0.3, 1] as const,
} as const;

export const MOTION_EASING_CSS = {
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  entrance: 'cubic-bezier(0.16, 1, 0.3, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  natural: 'cubic-bezier(0.22, 1, 0.36, 1)',
  symmetrical: 'cubic-bezier(0.65, 0, 0.35, 1)',
  // Preserved aliases
  editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sharp: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const;

/**
 * Shared GSAP easing language (no elastic, bounce, or gimmicky springs).
 * `expo.out` closely mirrors cubic-bezier(0.16, 1, 0.3, 1) premium entrance.
 */
export const GSAP_EASE = {
  content: 'power2.out',
  natural: 'power2.out',
  entrance: 'expo.out',
  exit: 'power2.in',
  panel: 'power2.inOut',
  symmetrical: 'power3.inOut',
  linear: 'none',
} as const;

/** Uniform main section heading reveal contract. */
export const HEADING_REVEAL = {
  durationMs: MOTION_DURATION_MS.section,
  distancePx: 20,
  easing: MOTION_EASING_CSS.entrance,
  threshold: 0.1,
} as const;

/** Shared project tile interaction contract. */
export const TILE_MOTION = {
  entranceDurationMs: 680,
  entranceOffsetY: 24,
  entranceScale: 0.985,
  staggerMs: MOTION_STAGGER_MS.tile,
  hoverLiftPx: -6,
  hoverScale: 1.015,
  hoverDurationMs: 360,
  imageScale: 1.045,
  imageShiftPx: 3,
  imageDurationMs: 520,
  maxTiltXDeg: 3,
  maxTiltYDeg: 4,
  perspectivePx: 1200,
  touchActiveScale: 0.99,
  touchActiveDurationMs: 130,
} as const;

/**
 * Storage helpers wrapped safely so restricted privacy modes or disabled
 * sessionStorage never throw runtime exceptions.
 */
export const ENTRANCE_SESSION_KEY = 'exhibition_entrance_seen_v1';

export function hasSeenEntrance(): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return false;
    return window.sessionStorage.getItem(ENTRANCE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markEntranceSeen(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(ENTRANCE_SESSION_KEY, '1');
  } catch {
    // Gracefully ignore unavailable sessionStorage
  }
}

export function clearEntranceSeen(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(ENTRANCE_SESSION_KEY);
  } catch {
    // Gracefully ignore unavailable sessionStorage
  }
}
