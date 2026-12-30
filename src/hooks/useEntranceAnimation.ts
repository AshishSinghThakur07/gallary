import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  clearEntranceSession,
  isReloadNavigation,
  readEntranceSession,
  writeEntranceSession,
} from '@/components/motion/exhibition-entrance/utils/sessionStorageUtils';
import { ENTRANCE_POLICY } from '@/components/motion/exhibition-entrance/config/entrancePolicy';
import { isRouteEligibleForEntrance } from '@/components/motion/exhibition-entrance/hooks/useEntranceEligibility';
import { useReducedMotion } from './useReducedMotion';

export function useEntranceAnimation() {
  const reduced = useReducedMotion();
  const { pathname, hash } = useLocation();
  const eligible = ENTRANCE_POLICY.enabled && !hash && isRouteEligibleForEntrance(pathname);
  const [active, setActive] = useState(() => eligible && !reduced && !isReloadNavigation() && !readEntranceSession());

  const completeEntrance = useCallback(() => {
    if (!readEntranceSession()) writeEntranceSession('completed');
    setActive(false);
  }, []);

  const replayEntrance = useCallback(() => {
    if (reduced || !ENTRANCE_POLICY.enabled) return;
    clearEntranceSession();
    window.scrollTo({ top: 0, behavior: 'instant' });
    setActive(true);
  }, [reduced]);

  // Keep the controller mounted so it can settle a live change to reduced motion.
  return { shouldShowEntrance: active && eligible, completeEntrance, replayEntrance };
}
