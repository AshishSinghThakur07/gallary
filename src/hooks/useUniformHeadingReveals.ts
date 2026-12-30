import { useEffect } from 'react';
import { HEADING_REVEAL } from '@/lib/motion';

/**
 * Single lightweight observer coordinating the uniform main section heading
 * reveal (`opacity 0 -> 1`, `y 20px -> 0`, `720ms`, `cubic-bezier(0.16, 1, 0.3, 1)`)
 * across all equivalent main section headings (`.type-section-arch`,
 * `.type-directory`).
 *
 * Guarantees:
 * - Above-the-fold and scrolled-past headings remain visible immediately
 *   (fast anchor jumps or quick scrolls never strand a heading at opacity 0).
 * - Headings with their own masked reveal (`[data-mf-line]`) are untouched.
 * - Each heading animates strictly once per route visit (no scroll replay).
 * - Honors `prefers-reduced-motion` and leaves content visible if JS observers
 *   are unavailable.
 */
export function useUniformHeadingReveals(routeKey: string): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const candidates = Array.from(
      document.querySelectorAll<HTMLElement>('.type-section-arch, .type-directory'),
    ).filter(
      (el) =>
        !el.hasAttribute('data-mf-line') &&
        !el.closest('[data-manifesto-band]') &&
        !el.closest('.printed-programme'),
    );

    if (candidates.length === 0) return;

    const pending = new Set<HTMLElement>();

    const reveal = (el: HTMLElement, observer?: IntersectionObserver) => {
      el.setAttribute('data-heading-reveal', 'visible');
      pending.delete(el);
      observer?.unobserve(el);
    };

    const viewportH = window.innerHeight || 900;
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportH * 0.94) {
        reveal(el);
      } else {
        el.setAttribute('data-heading-reveal', 'pending');
        pending.add(el);
      }
    }

    if (pending.size === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target as HTMLElement, observer);
        }
      },
      {
        threshold: HEADING_REVEAL.threshold,
        rootMargin: '0px 0px -6% 0px',
      },
    );

    for (const el of pending) observer.observe(el);

    // Passive rAF-throttled sweep ensures headings jumped over via instant
    // scrolling or hash links never stay trapped at opacity: 0.
    let rafId = 0;
    const sweepAbove = () => {
      rafId = 0;
      const vh = window.innerHeight || 900;
      for (const el of Array.from(pending)) {
        if (el.getBoundingClientRect().top < vh * 0.94) {
          reveal(el, observer);
        }
      }
      if (pending.size === 0) {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('hashchange', onScroll);
      }
    };
    const onScroll = () => {
      if (!rafId && pending.size > 0) {
        rafId = window.requestAnimationFrame(sweepAbove);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onScroll);
      observer.disconnect();
    };
  }, [routeKey]);
}
