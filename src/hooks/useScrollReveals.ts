import { useEffect, type RefObject } from 'react';
import { MOTION_EASING_CSS } from '@/lib/motion';
import { useReducedMotion } from './useReducedMotion';

// Leave content visible until it enters from below. Deep links, fast scrolling
// and browsers without observers should never encounter a hidden heading or tile.
export function useScrollReveals(key: string, list?: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !window.IntersectionObserver || !Element.prototype.animate) return;
    const root = list ? list.current : document;
    if (!root) return;

    const selector = list ? '[data-tile-reveal]' : 'main .type-section-arch, main .type-directory';
    const playing = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      let delay = 0;
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (boundingClientRect.top < window.innerHeight * 0.5 || target.matches(':focus-within')) continue;
        const animation = target.animate(
          [{ opacity: 0.55, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 520, easing: MOTION_EASING_CSS.entrance, delay, fill: 'backwards' },
        );
        playing.add(animation);
        animation.onfinish = () => playing.delete(animation);
        if (list) delay = Math.min(delay + 50, 150);
      }
    });
    for (const el of root.querySelectorAll(selector)) {
      if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el);
    }
    return () => {
      observer.disconnect();
      playing.forEach(animation => animation.cancel());
    };
  }, [key, list, reduced]);
}
