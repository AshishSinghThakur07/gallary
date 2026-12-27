/**
 * Centralized AN-17 accessibility policy for the RRGI EXHIBITION 2026 entrance.
 *
 * Focus Strategy Decision (Option A):
 * - Immediately accessible native `Skip intro` button (`>= 44×44px` target).
 * - Temporary `inert` isolation on underlying landmarks ONLY while actively
 *   blocking (restores exact prior state on terminal transition or unmount).
 * - No permanent focus trap, no forced focus onto decorative canvas/SVG.
 * - Safe `preventScroll: true` focus restoration to prior element or `#main-content`.
 * - Silent live-region policy: zero decorative stage/progress/robot announcements.
 */
export const ACCESSIBILITY_CONFIG = {
  focusStrategy: 'accessible-skip-with-inert-background' as const,
  inertSelectors: ['#main-content', 'header', 'footer'] as const,
  restoreFallbackSelector: '#main-content',
  liveRegionPolicy: 'silent' as const,
  escapeYieldsToDialogs: true,
  skipTargetMinPx: 44,
  contrastTargets: {
    normalText: 4.5,
    largeText: 3.0,
    uiBoundary: 3.0,
  },
} as const;

export type EntranceFocusStrategy = typeof ACCESSIBILITY_CONFIG.focusStrategy;
