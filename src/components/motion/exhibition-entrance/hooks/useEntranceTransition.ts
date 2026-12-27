import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  EntranceTransitionResult,
  TransitionCompletionReason,
  TransitionPhase,
} from '../types/transition.types';

export interface UseEntranceTransitionOptions {
  /** Whether the entrance overlay is currently active. */
  readonly active: boolean;
  /** True when user prefers reduced motion or reduced-motion override is enabled. */
  readonly reducedMotion: boolean;
  /** Optional scroll lock while active (saves and safely restores previous overflow). */
  readonly lockScroll?: boolean;
  /** Authoritative once-only completion callback. */
  readonly onComplete?: (result: EntranceTransitionResult) => void;
}

export interface UseEntranceTransitionReturn {
  readonly phase: TransitionPhase;
  readonly isCompleted: boolean;
  readonly isCanvasConcealed: boolean;
  readonly result: EntranceTransitionResult | null;
  readonly setPhase: (next: TransitionPhase) => void;
  readonly markCanvasConcealed: () => void;
  readonly complete: (reason: TransitionCompletionReason) => void;
  readonly skip: () => void;
  readonly fail: (reason?: 'initialization-failure' | 'rendering-failure' | 'readiness-timeout') => void;
  readonly reset: () => void;
}

/**
 * Authoritative AN-13 entrance-to-homepage lifecycle hook.
 *
 * Guarantees:
 * - Completion fires strictly ONCE per run with a typed reason.
 * - Safe scroll-lock restoration (never leaves body locked on unmount/skip/error).
 * - Immediate non-blocking handoff on reduced motion, skip, or failure.
 * - Zero sessionStorage/localStorage writes here (reserved for AN-16).
 */
export function useEntranceTransition({
  active,
  reducedMotion,
  lockScroll = false,
  onComplete,
}: UseEntranceTransitionOptions): UseEntranceTransitionReturn {
  const [phase, setPhaseState] = useState<TransitionPhase>('IDLE');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isCanvasConcealed, setIsCanvasConcealed] = useState(false);
  const [result, setResult] = useState<EntranceTransitionResult | null>(null);

  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const prevOverflowRef = useRef<string | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const restoreScroll = useCallback(() => {
    if (typeof document === 'undefined' || prevOverflowRef.current === null) return;
    document.body.style.overflow = prevOverflowRef.current;
    prevOverflowRef.current = null;
  }, []);

  // Safe scroll-lock lifecycle only while active and not yet completed
  useEffect(() => {
    if (!lockScroll || !active || isCompleted || reducedMotion) {
      restoreScroll();
      return;
    }
    if (typeof document !== 'undefined' && prevOverflowRef.current === null) {
      prevOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      restoreScroll();
    };
  }, [lockScroll, active, isCompleted, reducedMotion, restoreScroll]);

  const complete = useCallback(
    (reason: TransitionCompletionReason) => {
      if (completedRef.current) return;
      completedRef.current = true;
      const payload: EntranceTransitionResult = {
        reason,
        completedAtMs: Date.now(),
      };
      restoreScroll();
      setIsCanvasConcealed(true);
      setIsCompleted(true);
      setPhaseState('SETTLED');
      setResult(payload);
      onCompleteRef.current?.(payload);
    },
    [restoreScroll],
  );

  const skip = useCallback(() => {
    complete('skipped');
  }, [complete]);

  const fail = useCallback(
    (reason: 'initialization-failure' | 'rendering-failure' | 'readiness-timeout' = 'rendering-failure') => {
      complete(reason);
    },
    [complete],
  );

  const markCanvasConcealed = useCallback(() => {
    setIsCanvasConcealed(true);
  }, []);

  const setPhase = useCallback((next: TransitionPhase) => {
    if (completedRef.current && next !== 'SETTLED') return;
    setPhaseState(next);
  }, []);

  const reset = useCallback(() => {
    completedRef.current = false;
    setIsCompleted(false);
    setIsCanvasConcealed(false);
    setPhaseState('IDLE');
    setResult(null);
  }, []);

  // Immediate accessible bypass when reduced motion is active
  useEffect(() => {
    if (!active || !reducedMotion || completedRef.current) return;
    const id = window.requestAnimationFrame(() => {
      complete('reduced-motion');
    });
    return () => window.cancelAnimationFrame(id);
  }, [active, reducedMotion, complete]);

  return {
    phase,
    isCompleted,
    isCanvasConcealed,
    result,
    setPhase,
    markCanvasConcealed,
    complete,
    skip,
    fail,
    reset,
  };
}
