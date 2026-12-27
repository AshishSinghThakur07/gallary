import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ENTRANCE_CONFIG } from '../config/entranceConfig';
import type {
  EntranceCompletionReason,
  EntranceFallbackReason,
  EntranceState,
} from '../types/entrance.types';
import {
  canTransitionEntrance,
  isTerminalEntranceState,
  writeSessionEntranceFlag,
} from '../utils/animationUtils';

export interface UseEntranceLifecycleOptions {
  /** Initial state (defaults to 'IDLE' — not connected to RootLayout until AN-03+). */
  initialState?: EntranceState;
  /** Optional callback fired once when entering a terminal state. */
  onTerminate?: (
    state: 'COMPLETED' | 'SKIPPED' | 'FALLBACK',
    reason: EntranceCompletionReason,
    fallbackReason: EntranceFallbackReason,
  ) => void;
  /** Optional callback invoked when document visibility changes during active playback. */
  onVisibilityChange?: (isHidden: boolean) => void;
  /** Persist completion to sessionStorage (defaults to ENTRANCE_CONFIG.playOncePerSession). */
  persistSession?: boolean;
}

export interface UseEntranceLifecycleResult {
  state: EntranceState;
  completionReason: EntranceCompletionReason | null;
  fallbackReason: EntranceFallbackReason;
  isDocumentHidden: boolean;
  isTerminal: boolean;
  transition: (next: EntranceState) => boolean;
  complete: (reason?: EntranceCompletionReason) => void;
  skip: (source?: 'user-skip-button' | 'user-skip-keyboard') => void;
  triggerFallback: (reason: EntranceFallbackReason) => void;
  reset: () => void;
}

/**
 * Idempotent finite-state lifecycle hook prepared for the future
 * Cinematic Isometric Exhibition Assembly (not mounted in RootLayout during AN-02).
 */
export function useEntranceLifecycle(
  options: UseEntranceLifecycleOptions = {},
): UseEntranceLifecycleResult {
  const {
    initialState = 'IDLE',
    onTerminate,
    onVisibilityChange,
    persistSession = ENTRANCE_CONFIG.playOncePerSession,
  } = options;

  const prefersReducedMotion = useReducedMotion();
  const [state, setState] = useState<EntranceState>(initialState);
  const [completionReason, setCompletionReason] =
    useState<EntranceCompletionReason | null>(null);
  const [fallbackReason, setFallbackReason] =
    useState<EntranceFallbackReason>('none');
  const [isDocumentHidden, setIsDocumentHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const stateRef = useRef<EntranceState>(initialState);
  const terminatedRef = useRef<boolean>(isTerminalEntranceState(initialState));
  const onTerminateRef = useRef(onTerminate);
  const onVisibilityRef = useRef(onVisibilityChange);

  useEffect(() => {
    onTerminateRef.current = onTerminate;
    onVisibilityRef.current = onVisibilityChange;
  });

  const finalize = useCallback(
    (
      terminal: 'COMPLETED' | 'SKIPPED' | 'FALLBACK',
      reason: EntranceCompletionReason,
      fbReason: EntranceFallbackReason = 'none',
    ) => {
      if (terminatedRef.current) return;
      terminatedRef.current = true;
      stateRef.current = terminal;
      setState(terminal);
      setCompletionReason(reason);
      setFallbackReason(fbReason);

      if (persistSession) {
        writeSessionEntranceFlag(ENTRANCE_CONFIG.sessionKey);
      }
      onTerminateRef.current?.(terminal, reason, fbReason);
    },
    [persistSession],
  );

  const transition = useCallback((next: EntranceState): boolean => {
    const current = stateRef.current;
    if (!canTransitionEntrance(current, next)) return false;
    stateRef.current = next;
    setState(next);
    return true;
  }, []);

  const complete = useCallback(
    (reason: EntranceCompletionReason = 'sequence-finished') => {
      finalize('COMPLETED', reason, 'none');
    },
    [finalize],
  );

  const skip = useCallback(
    (source: 'user-skip-button' | 'user-skip-keyboard' = 'user-skip-button') => {
      finalize('SKIPPED', source, 'none');
    },
    [finalize],
  );

  const triggerFallback = useCallback(
    (reason: EntranceFallbackReason) => {
      finalize('FALLBACK', 'timeout', reason);
    },
    [finalize],
  );

  const reset = useCallback(() => {
    terminatedRef.current = false;
    stateRef.current = 'IDLE';
    setState('IDLE');
    setCompletionReason(null);
    setFallbackReason('none');
  }, []);

  // Immediately bypass to accessible fallback if user enables reduced motion mid-visit
  useEffect(() => {
    if (
      prefersReducedMotion &&
      ENTRANCE_CONFIG.bypassOnReducedMotion &&
      stateRef.current !== 'IDLE' &&
      !terminatedRef.current
    ) {
      finalize('FALLBACK', 'reduced-motion', 'reduced-motion');
    }
  }, [prefersReducedMotion, finalize]);

  // Track tab visibility changes so future timelines can pause/resume safely
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      const hidden = document.hidden;
      setIsDocumentHidden(hidden);
      onVisibilityRef.current?.(hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return {
    state,
    completionReason,
    fallbackReason,
    isDocumentHidden,
    isTerminal: isTerminalEntranceState(state),
    transition,
    complete,
    skip,
    triggerFallback,
    reset,
  };
}
