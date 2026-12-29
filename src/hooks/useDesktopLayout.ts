import { useSyncExternalStore } from 'react';

const query = '(min-width: 64rem)';
function subscribe(callback: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
const isDesktop = () => window.matchMedia(query).matches;

export function useDesktopLayout() {
  return useSyncExternalStore(subscribe, isDesktop, () => false);
}
