import { useMemo, type ReactNode } from 'react';
import { useEntranceAnimation } from '@/hooks/useEntranceAnimation';
import { RouteTransitionContext } from '@/hooks/useRouteTransition';
import { BrandedEntrance } from './BrandedEntrance';

export interface RouteTransitionProviderProps {
  children: ReactNode;
}

export function RouteTransitionProvider({ children }: RouteTransitionProviderProps) {
  const { shouldShowEntrance, completeEntrance, replayEntrance } = useEntranceAnimation();
  const value = useMemo(() => ({
    isEntranceActive: shouldShowEntrance,
    hasEntranceSettled: !shouldShowEntrance,
    replayEntrance,
  }), [shouldShowEntrance, replayEntrance]);

  return (
    <RouteTransitionContext.Provider value={value}>
      {children}
      <BrandedEntrance active={shouldShowEntrance} onComplete={completeEntrance} />
    </RouteTransitionContext.Provider>
  );
}
