import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { useEntranceAnimation } from '@/hooks/useEntranceAnimation';
import { RouteTransitionContext } from '@/hooks/useRouteTransition';
import { BrandedEntrance } from './BrandedEntrance';
import { PageTransition } from './PageTransition';

export interface RouteTransitionProviderProps {
  children: ReactNode;
}

/**
 * Coordinates the first-visit BrandedEntrance, inter-route PageTransition curtain,
 * and hero reveal readiness across the application without duplicating state or
 * conflicting with the independent FullscreenMenu timeline.
 */
export function RouteTransitionProvider({ children }: RouteTransitionProviderProps) {
  const {
    shouldShowEntrance,
    isReturnVisit,
    completeEntrance,
    replayEntrance,
  } = useEntranceAnimation();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleTransitionChange = useCallback((next: boolean) => {
    setIsTransitioning(next);
  }, []);

  const value = useMemo(
    () => ({
      isEntranceActive: shouldShowEntrance,
      hasEntranceSettled: !shouldShowEntrance,
      isTransitioning,
      isReturnVisit,
      replayEntrance,
      markEntranceComplete: completeEntrance,
    }),
    [shouldShowEntrance, isTransitioning, isReturnVisit, replayEntrance, completeEntrance],
  );

  return (
    <RouteTransitionContext.Provider value={value}>
      {children}
      <BrandedEntrance active={shouldShowEntrance} onComplete={completeEntrance} />
      <PageTransition onTransitionChange={handleTransitionChange} />
    </RouteTransitionContext.Provider>
  );
}
