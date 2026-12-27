import { useCallback, useEffect, useMemo, useRef } from 'react';
import { ENTRANCE_POLICY } from '../config/entrancePolicy';

export interface UseEntranceTimeoutOptions {
  /** Active initialization timeout budget in ms (defaults to 750ms). */
  readonly initTimeoutMs?: number;
  /** Hard overall entrance fail-open ceiling in ms (defaults to 5200ms). */
  readonly totalDeadlineMs?: number;
  readonly onInitTimeout?: () => void;
  readonly onTotalDeadline?: () => void;
}

export interface EntranceTimeoutHandle {
  readonly startInitTimer: () => void;
  readonly clearInitTimer: () => void;
  readonly startTotalDeadline: (overrideMs?: number) => void;
  readonly clearAllTimers: () => void;
  readonly getRemainingBudgetMs: () => number;
}

/**
 * Single authoritative timer manager coordinating initialization budget and
 * overall fail-open entrance deadline (prevents competing timers & infinite loaders).
 */
export function useEntranceTimeout({
  initTimeoutMs = ENTRANCE_POLICY.initTimeoutMs,
  totalDeadlineMs = ENTRANCE_POLICY.totalDeadlineMs,
  onInitTimeout,
  onTotalDeadline,
}: UseEntranceTimeoutOptions): EntranceTimeoutHandle {
  const initTimerRef = useRef<number | null>(null);
  const deadlineTimerRef = useRef<number | null>(null);
  const deadlineAtRef = useRef<number | null>(null);
  const initCbRef = useRef(onInitTimeout);
  const totalCbRef = useRef(onTotalDeadline);

  useEffect(() => {
    initCbRef.current = onInitTimeout;
    totalCbRef.current = onTotalDeadline;
  });

  const clearInitTimer = useCallback(() => {
    if (initTimerRef.current !== null) {
      window.clearTimeout(initTimerRef.current);
      initTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearInitTimer();
    if (deadlineTimerRef.current !== null) {
      window.clearTimeout(deadlineTimerRef.current);
      deadlineTimerRef.current = null;
    }
    deadlineAtRef.current = null;
  }, [clearInitTimer]);

  const startInitTimer = useCallback(() => {
    clearInitTimer();
    initTimerRef.current = window.setTimeout(() => {
      initTimerRef.current = null;
      initCbRef.current?.();
    }, initTimeoutMs);
  }, [clearInitTimer, initTimeoutMs]);

  const startTotalDeadline = useCallback(
    (overrideMs?: number) => {
      if (deadlineTimerRef.current !== null) {
        window.clearTimeout(deadlineTimerRef.current);
      }
      const budget = overrideMs ?? totalDeadlineMs;
      deadlineAtRef.current = Date.now() + budget;
      deadlineTimerRef.current = window.setTimeout(() => {
        deadlineTimerRef.current = null;
        deadlineAtRef.current = null;
        totalCbRef.current?.();
      }, budget);
    },
    [totalDeadlineMs],
  );

  const getRemainingBudgetMs = useCallback(() => {
    if (deadlineAtRef.current === null) return totalDeadlineMs;
    return Math.max(0, deadlineAtRef.current - Date.now());
  }, [totalDeadlineMs]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  return useMemo(
    () => ({
      startInitTimer,
      clearInitTimer,
      startTotalDeadline,
      clearAllTimers,
      getRemainingBudgetMs,
    }),
    [
      startInitTimer,
      clearInitTimer,
      startTotalDeadline,
      clearAllTimers,
      getRemainingBudgetMs,
    ],
  );
}
