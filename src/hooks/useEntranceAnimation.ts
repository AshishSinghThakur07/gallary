import { useCallback, useEffect, useState } from 'react';
import {
  clearEntranceSession,
  isReloadNavigation,
  readEntranceSession,
  writeEntranceSession,
} from '@/components/motion/exhibition-entrance/utils/sessionStorageUtils';
import { ENTRANCE_POLICY } from '@/components/motion/exhibition-entrance/config/entrancePolicy';
import { isRouteEligibleForEntrance } from '@/components/motion/exhibition-entrance/hooks/useEntranceEligibility';
import { useReducedMotion } from './useReducedMotion';

export interface UseEntranceAnimationResult {
  /** True when the branded first-visit entrance should currently play. */
  shouldShowEntrance: boolean;
  /** True if the visitor already completed/skipped the entrance in this session. */
  isReturnVisit: boolean;
  /** True once essential font/shell readiness settled (capped with timeout). */
  isAssetsReady: boolean;
  /** Callback invoked when the entrance concludes, skips, or fails open. */
  completeEntrance: () => void;
  /** Manual replay helper used by the internal Style Guide preview. */
  replayEntrance: () => void;
}

const FONT_READY_TIMEOUT_MS = 450;

/**
 * Coordinates first-visit vs return-visit entrance state, route eligibility,
 * reduced-motion bypass, and the single authoritative AN-16 versioned session
 * marker (`rrgi-exhibition-2026:entrance:v1`).
 */
export function useEntranceAnimation(): UseEntranceAnimationResult {
  const prefersReducedMotion = useReducedMotion();
  const [isReturnVisit] = useState<boolean>(() => Boolean(readEntranceSession()));
  const [shouldShowEntrance, setShouldShowEntrance] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (!ENTRANCE_POLICY.enabled) return false;
    if (!isRouteEligibleForEntrance(window.location.pathname)) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    if (isReloadNavigation()) {
      clearEntranceSession();
      return true;
    }
    return !readEntranceSession();
  });
  const [isAssetsReady, setIsAssetsReady] = useState<boolean>(() => {
    return typeof document === 'undefined' || !document.fonts;
  });

  // Bounded font readiness check (never stalls rendering)
  useEffect(() => {
    if (isAssetsReady) return;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      setIsAssetsReady(true);
    };

    const timer = window.setTimeout(finish, FONT_READY_TIMEOUT_MS);
    document.fonts.ready.then(finish).catch(finish);

    return () => {
      settled = true;
      window.clearTimeout(timer);
    };
  }, [isAssetsReady]);

  const activeShow = prefersReducedMotion ? false : shouldShowEntrance;

  const completeEntrance = useCallback(() => {
    if (!readEntranceSession()) {
      writeEntranceSession(
        prefersReducedMotion ? 'reduced-motion' : 'completed',
      );
    }
    setShouldShowEntrance(false);
  }, [prefersReducedMotion]);

  const replayEntrance = useCallback(() => {
    if (prefersReducedMotion || !ENTRANCE_POLICY.enabled) return;
    clearEntranceSession();
    setShouldShowEntrance(true);
  }, [prefersReducedMotion]);

  return {
    shouldShowEntrance: activeShow,
    isReturnVisit,
    isAssetsReady,
    completeEntrance,
    replayEntrance,
  };
}
