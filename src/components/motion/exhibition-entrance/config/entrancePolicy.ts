/**
 * Authoritative operational policy for the RRGI EXHIBITION 2026 entrance
 * lifecycle, session persistence, route eligibility, and fail-open budgets.
 *
 * Strictly zero Three.js imports so eligibility & bypass decisions execute
 * before any heavy 3D chunk is loaded.
 */
export const ENTRANCE_POLICY = {
  /** Controlled rollout flag — flip `false` for instant homepage bypass rollback. */
  enabled: true,

  /** Controlled rollback flag — flip `true` to restore legacy short intro safely. */
  legacyFallback: false,

  /** Versioned non-personal sessionStorage marker key. */
  sessionKey: 'rrgi-exhibition-2026:entrance:v1',
  sessionSchemaVersion: 1,

  /**
   * Routes eligible for automatic first-visit playback.
   * All internal routes (/about, /exhibition, /projects, /projects/:projectId,
   * /programme, /gallery, /visit, /style-guide, 404) receive immediate access.
   */
  eligibleRoutes: ['/'] as const,

  /**
   * Provisional initialization budget (ms) — NOT an artificial minimum wait.
   * If WebGL cannot become ready within 750ms, fall back or fail open cleanly.
   */
  initTimeoutMs: 750,

  /**
   * Hard fail-open total entrance ceiling (ms) covering initialization +
   * ~4.0s cinematic sequence + transition safety margin.
   */
  totalDeadlineMs: 5200,

  /** Hard fail-open ceiling (ms) for lightweight SVG fallback playback. */
  svgDeadlineMs: 3400,

  /** Default reduced-motion behavior: bypass directly to homepage. */
  bypassOnReducedMotion: true,

  /** Required accessible visible skip control copy. */
  skipButtonLabel: 'Skip intro',

  /** Optional non-conflicting keyboard shortcut (only when no modal/menu open). */
  allowEscapeKeyDismiss: true,
} as const;

export type SessionOutcome =
  | 'completed'
  | 'skipped'
  | 'reduced-motion'
  | 'fallback-completed'
  | 'bypassed'
  | 'failed-open';

export interface EntranceSessionRecord {
  readonly version: typeof ENTRANCE_POLICY.sessionSchemaVersion;
  readonly outcome: SessionOutcome;
  readonly completedAt: number;
}
