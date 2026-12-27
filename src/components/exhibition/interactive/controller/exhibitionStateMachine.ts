import type { ExhibitionLifecycleState } from '../types/exhibition.types';

/**
 * Deterministic allowed state transition graph for the Interactive Exhibition
 * state machine. Prevents invalid sequences such as playing before ready,
 * resuming a destroyed/uninitialized controller, or conflicting simultaneous demos.
 */
export const ALLOWED_EXHIBITION_TRANSITIONS: Readonly<
  Record<ExhibitionLifecycleState, readonly ExhibitionLifecycleState[]>
> = {
  IDLE: ['INITIALIZING', 'FALLBACK', 'ERROR'],
  INITIALIZING: ['READY', 'FALLBACK', 'ERROR', 'IDLE'],
  READY: ['TRANSITIONING', 'PLAYING', 'MANUAL_MODE', 'TOUR_MODE', 'RESETTING', 'FALLBACK', 'ERROR'],
  TRANSITIONING: ['READY', 'PLAYING', 'MANUAL_MODE', 'TOUR_MODE', 'RESETTING', 'TRANSITIONING', 'FALLBACK', 'ERROR'],
  PLAYING: ['PAUSED', 'COMPLETED', 'TRANSITIONING', 'MANUAL_MODE', 'TOUR_MODE', 'RESETTING', 'FALLBACK', 'ERROR'],
  PAUSED: ['PLAYING', 'TRANSITIONING', 'MANUAL_MODE', 'RESETTING', 'READY', 'FALLBACK', 'ERROR'],
  COMPLETED: ['PLAYING', 'TRANSITIONING', 'MANUAL_MODE', 'TOUR_MODE', 'RESETTING', 'READY', 'FALLBACK', 'ERROR'],
  MANUAL_MODE: ['TRANSITIONING', 'RESETTING', 'READY', 'PLAYING', 'FALLBACK', 'ERROR'],
  TOUR_MODE: ['TRANSITIONING', 'PAUSED', 'COMPLETED', 'READY', 'MANUAL_MODE', 'FALLBACK', 'ERROR'],
  RESETTING: ['READY', 'TRANSITIONING', 'FALLBACK', 'ERROR'],
  FALLBACK: ['INITIALIZING', 'READY'],
  ERROR: ['INITIALIZING', 'FALLBACK'],
} as const;

export function canTransitionExhibitionState(
  from: ExhibitionLifecycleState,
  to: ExhibitionLifecycleState,
): boolean {
  if (from === to) return true;
  return ALLOWED_EXHIBITION_TRANSITIONS[from].includes(to);
}

export function transitionExhibitionState(
  from: ExhibitionLifecycleState,
  to: ExhibitionLifecycleState,
): ExhibitionLifecycleState {
  if (!canTransitionExhibitionState(from, to)) {
    return from;
  }
  return to;
}
