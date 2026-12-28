/**
 * Authoritative operational policy for the RRGI EXHIBITION 2026 entrance
 * lifecycle, session persistence, route eligibility, and fail-open budgets.
 *
 * Strictly zero Three.js imports so eligibility & bypass decisions execute
 * before any heavy 3D chunk is loaded.
 */
export type EntranceExperienceMode =
  | 'static-placeholder'
  | 'engineering-journey'
  | 'exhibition-assembly'
  | 'legacy'
  | 'disabled';

export const ENTRANCE_POLICY = {
  /** Controlled rollout flag — flip `false` for instant homepage bypass rollback. */
  enabled: true,

  /**
   * Authoritative active preloader experience (EI-02 separation):
   * - 'static-placeholder' : safe static branding while Engineering Journey is built
   * - 'engineering-journey': reserved for EI-29 finished preloader
   * - 'exhibition-assembly': one-flag rollback to preserved CinematicEntrance3D
   * - 'legacy'             : one-flag rollback to LegacyBrandedEntrance
   * - 'disabled'           : instant direct homepage access
   */
  experienceMode: 'exhibition-assembly' as EntranceExperienceMode,

  /** Controlled rollback flag — flip `true` to restore legacy short intro safely. */
  legacyFallback: false,

  /** Versioned non-personal sessionStorage marker key (bumped for new themes). */
  sessionKey: 'rrgi-exhibition-2026:entrance:v4',
  sessionSchemaVersion: 1,

  /**
   * Routes eligible for automatic first-visit playback.
   * All internal routes (/about, /exhibition, /projects, /projects/:projectId,
   * /programme, /gallery, /visit, /style-guide, 404) receive immediate access.
   */
  eligibleRoutes: ['/'] as const,

  /**
   * Bounded initialization budget (ms) — NOT an artificial minimum wait.
   * Covers lazy 3D chunk load, shader compile, and procedural PMREM bake.
   */
  initTimeoutMs: 6500,

  /**
   * Bounded total fail-open deadline (ms) covering initialization +
   * 12.00s cinematic sequence + transition safety margin.
   */
  totalDeadlineMs: 22000,

  /** Bounded fail-open ceiling (ms) for lightweight SVG fallback playback. */
  svgDeadlineMs: 4800,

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
