/**
 * Unified motion constants mirroring CSS custom properties in src/styles/tokens.css.
 * Single JS/TS contract for GSAP timelines, ScrollTrigger sequences, entrances,
 * and route transitions. Avoids duplicate timing values across components.
 */

export const MOTION_DURATION_MS = {
  hoverFast: 160,
  hover: 200,
  hoverSlow: 240,
  micro: 280,
  microSlow: 340,
  page: 400,
  reveal: 750,
  revealSlow: 880,
  cinematic: 1000,
  cinematicSlow: 1180,
  entranceDesktop: 1120,
  entranceMobile: 840,
} as const;

export const MOTION_STAGGER_MS = {
  tight: 50,
  base: 70,
  wide: 90,
} as const;

export const MOTION_EASING = {
  standard: [0.4, 0, 0.2, 1] as const,
  editorial: [0.22, 1, 0.36, 1] as const,
  sharp: [0.16, 1, 0.3, 1] as const,
  exit: [0.55, 0, 1, 0.45] as const,
} as const;

export const MOTION_EASING_CSS = {
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sharp: 'cubic-bezier(0.16, 1, 0.3, 1)',
  exit: 'cubic-bezier(0.55, 0, 1, 0.45)',
} as const;

/**
 * Shared GSAP easing language (no elastic, bounce, or gimmicky springs).
 */
export const GSAP_EASE = {
  content: 'power2.out',
  entrance: 'power3.out',
  panel: 'power2.inOut',
  linear: 'none',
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
