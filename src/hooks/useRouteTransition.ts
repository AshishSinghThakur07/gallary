import { createContext, useContext } from 'react';

export const RouteTransitionContext = createContext({
  isEntranceActive: false,
  hasEntranceSettled: true,
  replayEntrance: () => {},
});

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}
