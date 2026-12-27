import { useEffect, useState } from 'react';
import { TRANSITION_CONFIG } from '../config/transitionConfig';
import type { HomepageReadinessSnapshot } from '../types/transition.types';

const INITIAL_SNAPSHOT: HomepageReadinessSnapshot = {
  mainMounted: false,
  headerMounted: false,
  heroMounted: false,
  surfaceReady: false,
  isReady: false,
  timedOut: false,
};

/**
 * Lightweight, non-blocking homepage readiness contract.
 * Checks only essential structural mount signals (`#main-content`, `<header>`,
 * hero section/headline, and computed surface background) — never waits for
 * gallery images, analytics, or secondary sections.
 */
export function useHomepageReadiness(
  enabled = true,
  timeoutMs: number = TRANSITION_CONFIG.homepageReadinessTimeoutMs,
): HomepageReadinessSnapshot {
  const [snapshot, setSnapshot] = useState<HomepageReadinessSnapshot>(INITIAL_SNAPSHOT);

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    let active = true;
    let rafId: number | null = null;
    let timerId: number | null = null;

    const probe = (timedOut = false): boolean => {
      const mainEl = document.getElementById('main-content');
      const headerEl = document.querySelector('header');
      const heroEl =
        document.querySelector('[aria-labelledby="hero-headline"]') ??
        document.getElementById('hero-headline');

      const mainMounted = Boolean(mainEl);
      const headerMounted = Boolean(headerEl);
      const heroMounted = Boolean(heroEl);

      let surfaceReady = false;
      if (heroEl instanceof HTMLElement) {
        const bg = window.getComputedStyle(heroEl).backgroundColor;
        surfaceReady = bg !== '' && bg !== 'transparent';
      } else if (mainEl instanceof HTMLElement) {
        surfaceReady = Boolean(window.getComputedStyle(mainEl).backgroundColor);
      }

      const isReady = mainMounted && headerMounted && (heroMounted || timedOut);
      if (active) {
        setSnapshot({
          mainMounted,
          headerMounted,
          heroMounted,
          surfaceReady,
          isReady: isReady || timedOut,
          timedOut,
        });
      }
      return isReady;
    };

    const tick = () => {
      if (!active) return;
      if (probe(false)) {
        if (timerId !== null) window.clearTimeout(timerId);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (!probe(false)) {
      rafId = window.requestAnimationFrame(tick);
      timerId = window.setTimeout(() => {
        if (!active) return;
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        probe(true);
      }, timeoutMs);
    }

    return () => {
      active = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [enabled, timeoutMs]);

  return snapshot;
}
