import { useEffect, useState, type RefObject } from 'react';

/**
 * IntersectionObserver-based visibility gate ensuring the interactive 3D
 * exhibition only initializes WebGL near the viewport and pauses rendering
 * when significantly scrolled off-screen.
 * When `latch` is true, stays `true` after first intersection and disconnects
 * the observer so already-loaded scenes never unmount on scroll excursions.
 */
export function useExhibitionVisibility(
  hostRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  rootMargin = '200px 0px 200px 0px',
  latch = false,
): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !enabled || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (latch) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            io.disconnect();
          }
        } else {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [hostRef, enabled, rootMargin, latch]);

  return enabled ? isVisible : false;
}
