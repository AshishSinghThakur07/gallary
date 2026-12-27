import { ENTRANCE_CONFIG } from '../config/entranceConfig';
import type {
  EntranceStageId,
  EntranceState,
  EntranceTerminalState,
  StageTiming,
} from '../types/entrance.types';

/**
 * Permitted finite-state transitions for the exhibition entrance lifecycle.
 * Terminal states (`COMPLETED`, `SKIPPED`, `FALLBACK`) admit no outgoing edges
 * except explicit `IDLE` reset for intentional replays (e.g., Style Guide).
 */
export const PERMITTED_ENTRANCE_TRANSITIONS: Readonly<
  Record<EntranceState, readonly EntranceState[]>
> = {
  IDLE: ['INITIALISING', 'COMPLETED', 'SKIPPED', 'FALLBACK'],
  INITIALISING: ['READY', 'SKIPPED', 'FALLBACK', 'COMPLETED'],
  READY: ['ASSEMBLING', 'SKIPPED', 'FALLBACK', 'COMPLETED'],
  ASSEMBLING: ['BRANDING', 'TRANSITIONING', 'SKIPPED', 'FALLBACK', 'COMPLETED'],
  BRANDING: ['TRANSITIONING', 'SKIPPED', 'FALLBACK', 'COMPLETED'],
  TRANSITIONING: ['COMPLETED', 'SKIPPED', 'FALLBACK'],
  COMPLETED: ['IDLE'],
  SKIPPED: ['IDLE'],
  FALLBACK: ['IDLE', 'COMPLETED'],
} as const;

export function isTerminalEntranceState(
  state: EntranceState,
): state is EntranceTerminalState {
  return state === 'COMPLETED' || state === 'SKIPPED' || state === 'FALLBACK';
}

export function canTransitionEntrance(
  from: EntranceState,
  to: EntranceState,
): boolean {
  if (from === to) return false;
  return PERMITTED_ENTRANCE_TRANSITIONS[from].includes(to);
}

export function getStageTiming(
  id: EntranceStageId,
  stages: readonly StageTiming[] = ENTRANCE_CONFIG.stages,
): StageTiming | undefined {
  return stages.find((stage) => stage.id === id);
}

export function getScaledStageTiming(
  stage: StageTiming,
  durationScale: number,
): StageTiming {
  const factor = Math.max(0, durationScale);
  const start = Number((stage.start * factor).toFixed(3));
  const end = Number((stage.end * factor).toFixed(3));
  return {
    ...stage,
    start,
    end,
    duration: Number((end - start).toFixed(3)),
  };
}

export function getTotalStagesDuration(
  stages: readonly StageTiming[] = ENTRANCE_CONFIG.stages,
): number {
  if (stages.length === 0) return 0;
  return stages.reduce((maxEnd, stage) => Math.max(maxEnd, stage.end), 0);
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function isRouteEligible(
  pathname: string,
  eligibleRoutes: readonly string[] = ENTRANCE_CONFIG.eligibleRoutes,
): boolean {
  if (eligibleRoutes.includes('*')) return true;
  return eligibleRoutes.includes(pathname);
}

export function readSessionEntranceFlag(
  key: string = ENTRANCE_CONFIG.sessionKey,
): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return false;
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeSessionEntranceFlag(
  key: string = ENTRANCE_CONFIG.sessionKey,
): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Gracefully ignore restricted privacy storage modes
  }
}
