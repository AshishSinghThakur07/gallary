import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';

export type ProgrammeAnimState =
  | 'RESTING'
  | 'REVEALING'
  | 'COMPLETE'
  | 'REWINDING'
  | 'REPLAYING'
  | 'SUSPENDED';

export interface ProgrammeActivityHandle {
  reveal: () => void;
  rewindAndReplay: () => void;
  settle: () => void;
}

export const PROGRAMME_TIMING = {
  rewindSec: 0.36,
  holdSec: 0.08,
  activitySec: 2.1,
  heroSceneSec: 6.0,
} as const;

export function isProgrammeReducedMotion(flag?: boolean): boolean {
  if (flag) return true;
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canUseWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

/**
 * Reusable hover rewind & replay timeline controller for PG-02 activity visualizations.
 * Guarantees zero duplicate/overlapping GSAP timelines, cancellable transitions,
 * reduced-motion immediate settlement, and clean unmount disposal.
 */
export function useProgrammeAnimation(
  onStateChange?: (state: ProgrammeAnimState) => void,
) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const progressRef = useRef<number>(1);
  const stateRef = useRef<ProgrammeAnimState>('RESTING');
  const cbRef = useRef(onStateChange);

  useEffect(() => {
    cbRef.current = onStateChange;
  });

  const setState = useCallback((next: ProgrammeAnimState) => {
    if (stateRef.current === next) return;
    stateRef.current = next;
    cbRef.current?.(next);
  }, []);

  const kill = useCallback(() => {
    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }
  }, []);

  useEffect(() => kill, [kill]);

  const runCycle = useCallback(
    (
      applyProgress: (p: number) => void,
      options: {
        kind: 'reveal' | 'rewind';
        forwardSec?: number;
        rewindSec?: number;
        reducedMotion?: boolean;
        onDone?: () => void;
      },
    ) => {
      kill();
      if (isProgrammeReducedMotion(options.reducedMotion)) {
        progressRef.current = 1;
        applyProgress(1);
        setState('COMPLETE');
        options.onDone?.();
        return;
      }

      const forwardSec = options.forwardSec ?? PROGRAMME_TIMING.activitySec;
      const rewindSec = options.rewindSec ?? PROGRAMME_TIMING.rewindSec;
      const startP =
        options.kind === 'reveal'
          ? 0
          : Math.max(0.08, Math.min(1, progressRef.current));

      const proxy = { p: startP };
      const tl = gsap.timeline({
        onComplete: () => {
          progressRef.current = 1;
          applyProgress(1);
          setState('COMPLETE');
          tlRef.current = null;
          options.onDone?.();
        },
      });

      if (options.kind === 'reveal') {
        setState('REVEALING');
        applyProgress(0);
        tl.to(proxy, {
          p: 1,
          duration: forwardSec,
          ease: 'power2.out',
          onUpdate: () => {
            progressRef.current = proxy.p;
            applyProgress(proxy.p);
          },
        });
      } else {
        setState('REWINDING');
        tl.to(proxy, {
          p: 0,
          duration: rewindSec,
          ease: 'power2.in',
          onUpdate: () => {
            progressRef.current = proxy.p;
            applyProgress(proxy.p);
          },
        })
          .to({}, { duration: PROGRAMME_TIMING.holdSec })
          .call(() => setState('REPLAYING'))
          .to(proxy, {
            p: 1,
            duration: forwardSec,
            ease: 'power2.out',
            onUpdate: () => {
              progressRef.current = proxy.p;
              applyProgress(proxy.p);
            },
          });
      }

      tlRef.current = tl;
    },
    [kill, setState],
  );

  const settle = useCallback(
    (applyProgress: (p: number) => void) => {
      kill();
      progressRef.current = 1;
      applyProgress(1);
      setState('COMPLETE');
    },
    [kill, setState],
  );

  return { progressRef, stateRef, setState, kill, runCycle, settle };
}

/**
 * Tracks whether a section/scene is near or inside the viewport so expensive
 * WebGL scenes lazy-mount once and suspend their animation loops offscreen.
 */
export function useViewportPresence(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '180px 0px',
) {
  const [hasEntered, setHasEntered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const intersecting = entry.isIntersecting;
        setIsVisible(intersecting);
        if (intersecting) setHasEntered(true);
      },
      { rootMargin, threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return { hasEntered, isVisible };
}
