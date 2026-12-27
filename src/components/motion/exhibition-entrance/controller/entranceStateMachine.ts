import type { EntranceRendererMode } from '../fallback/config/svgSceneConfig';
import type { RenderingQualityTier } from '../types/entrance.types';

/**
 * Deterministic finite lifecycle states for AN-16 EntranceController.
 * Zero external state-machine dependencies.
 */
export type ControllerLifecycleState =
  | 'IDLE'
  | 'CHECKING_ELIGIBILITY'
  | 'SELECTING_RENDERER'
  | 'INITIALISING'
  | 'READY'
  | 'PLAYING'
  | 'TRANSITIONING'
  | 'COMPLETED'
  | 'SKIPPED'
  | 'BYPASSED'
  | 'FALLBACK'
  | 'FAILED_OPEN';

export type ControllerTerminalState =
  | 'COMPLETED'
  | 'SKIPPED'
  | 'BYPASSED'
  | 'FAILED_OPEN';

const TERMINAL_STATES = new Set<ControllerLifecycleState>([
  'COMPLETED',
  'SKIPPED',
  'BYPASSED',
  'FAILED_OPEN',
]);

const ALLOWED_TRANSITIONS: Readonly<
  Record<ControllerLifecycleState, readonly ControllerLifecycleState[]>
> = {
  IDLE: ['CHECKING_ELIGIBILITY', 'BYPASSED', 'SKIPPED', 'FAILED_OPEN'],
  CHECKING_ELIGIBILITY: ['SELECTING_RENDERER', 'BYPASSED', 'SKIPPED', 'FAILED_OPEN'],
  SELECTING_RENDERER: ['INITIALISING', 'FALLBACK', 'BYPASSED', 'SKIPPED', 'FAILED_OPEN'],
  INITIALISING: ['READY', 'PLAYING', 'FALLBACK', 'SKIPPED', 'FAILED_OPEN'],
  READY: ['PLAYING', 'FALLBACK', 'SKIPPED', 'FAILED_OPEN'],
  PLAYING: ['TRANSITIONING', 'COMPLETED', 'FALLBACK', 'SKIPPED', 'FAILED_OPEN'],
  TRANSITIONING: ['COMPLETED', 'SKIPPED', 'FAILED_OPEN'],
  COMPLETED: [],
  SKIPPED: [],
  BYPASSED: [],
  FALLBACK: ['PLAYING', 'TRANSITIONING', 'COMPLETED', 'SKIPPED', 'FAILED_OPEN'],
  FAILED_OPEN: [],
};

export function isControllerTerminal(
  state: ControllerLifecycleState,
): state is ControllerTerminalState {
  return TERMINAL_STATES.has(state);
}

export function canControllerTransition(
  from: ControllerLifecycleState,
  to: ControllerLifecycleState,
): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export interface RendererSelectionInput {
  readonly routeEligible: boolean;
  readonly hasSessionMarker: boolean;
  readonly reducedMotion: boolean;
  readonly webglSupported: boolean;
  readonly qualityTier: RenderingQualityTier;
  readonly forceMode?: EntranceRendererMode | null;
}

export interface RendererSelectionResult {
  readonly mode: EntranceRendererMode;
  readonly reason:
    | 'eligible-full-3d'
    | 'eligible-optimized-3d'
    | 'webgl-unavailable'
    | 'low-capability'
    | 'reduced-motion'
    | 'already-completed-session'
    | 'ineligible-route'
    | 'dev-override';
}

/**
 * Pure progressive-enhancement decision sequence (zero Three.js imports).
 * Order: route eligibility -> session marker -> reduced motion -> capability.
 */
export function selectEntranceRenderer(
  input: RendererSelectionInput,
): RendererSelectionResult {
  if (input.forceMode) {
    return { mode: input.forceMode, reason: 'dev-override' };
  }
  if (!input.routeEligible) {
    return { mode: 'BYPASS', reason: 'ineligible-route' };
  }
  if (input.hasSessionMarker) {
    return { mode: 'BYPASS', reason: 'already-completed-session' };
  }
  if (input.reducedMotion) {
    return { mode: 'BYPASS', reason: 'reduced-motion' };
  }
  if (!input.webglSupported) {
    return { mode: 'SVG', reason: 'webgl-unavailable' };
  }
  if (input.qualityTier === 'LOW') {
    return { mode: 'SVG', reason: 'low-capability' };
  }
  if (input.qualityTier === 'BALANCED') {
    return { mode: 'OPTIMIZED_3D', reason: 'eligible-optimized-3d' };
  }
  return { mode: 'FULL_3D', reason: 'eligible-full-3d' };
}

/**
 * Finite one-way fallback escalation chain — prevents fallback cycles.
 */
export function getNextFallbackMode(
  current: EntranceRendererMode,
  remainingBudgetMs: number,
): EntranceRendererMode {
  if (remainingBudgetMs < 900) return 'BYPASS';
  if (current === 'FULL_3D' || current === 'OPTIMIZED_3D') return 'SVG';
  if (current === 'SVG') return 'STATIC';
  return 'BYPASS';
}
