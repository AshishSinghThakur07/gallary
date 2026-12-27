/**
 * Strongly typed lifecycle, readiness, and handoff contracts for the AN-13
 * Seamless Cinematic Homepage Transition.
 */

export type TransitionCompletionReason =
  | 'normal'
  | 'skipped'
  | 'reduced-motion'
  | 'initialization-failure'
  | 'rendering-failure'
  | 'readiness-timeout';

export type TransitionPhase =
  | 'IDLE'
  | 'APPROACH'
  | 'MASK_CLOSE'
  | 'REVEAL'
  | 'SETTLED';

export type HeroCoordinationStrategy =
  | 'settled-under-mask'
  | 'coordinated-short';

export interface HomepageReadinessSnapshot {
  readonly mainMounted: boolean;
  readonly headerMounted: boolean;
  readonly heroMounted: boolean;
  readonly surfaceReady: boolean;
  readonly isReady: boolean;
  readonly timedOut: boolean;
}

export interface EntranceTransitionResult {
  readonly reason: TransitionCompletionReason;
  readonly completedAtMs: number;
}

export interface ArchitecturalMaskRefs {
  readonly root: HTMLElement | null;
  readonly leftPanel: HTMLElement | null;
  readonly rightPanel: HTMLElement | null;
  readonly centerSeam: HTMLElement | null;
}

export interface BrandingExitRefs {
  readonly root: HTMLElement | null;
  readonly wordmark: HTMLElement | null;
  readonly accent: HTMLElement | null;
}
