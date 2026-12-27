import { createContext, useContext } from 'react';

export interface RouteTransitionContextValue {
  /** True while the first-visit branded entrance overlay is visible. */
  isEntranceActive: boolean;
  /** True once the entrance finished or was skipped (signals hero reveal). */
  hasEntranceSettled: boolean;
  /** True during an active inter-route curtain transition. */
  isTransitioning: boolean;
  /** True if the user already saw the entrance earlier in this session. */
  isReturnVisit: boolean;
  /** Replay the branded entrance on demand (used in the Style Guide). */
  replayEntrance: () => void;
  /** Internal callback invoked when the entrance finishes. */
  markEntranceComplete: () => void;
}

export const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  isEntranceActive: false,
  hasEntranceSettled: true,
  isTransitioning: false,
  isReturnVisit: false,
  replayEntrance: () => {},
  markEntranceComplete: () => {},
});

/**
 * Consumes coordinated entrance and inter-route transition state from
 * RouteTransitionProvider.
 */
export function useRouteTransition(): RouteTransitionContextValue {
  return useContext(RouteTransitionContext);
}
