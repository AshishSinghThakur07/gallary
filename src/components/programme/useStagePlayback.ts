import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export type ProgrammeQualityTier = 'ultra' | 'balanced' | 'lite' | 'static';

const REPLAY_DEBOUNCE_MS = 320;

/**
 * Capability-aware rendering quality profile selector (Batch G06).
 * Uses graceful fallbacks when browser hints (`deviceMemory`, `hardwareConcurrency`)
 * are unavailable or redacted. Never relies solely on viewport width.
 */
export function detectProgrammeQuality(): ProgrammeQualityTier {
  if (typeof window === 'undefined') return 'balanced';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 'static';
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;

  if ((cores !== null && cores <= 2) || (mem !== null && mem <= 2)) {
    return 'lite';
  }
  if ((cores !== null && cores >= 8) && (mem === null || mem >= 6)) {
    return 'ultra';
  }
  return 'balanced';
}

export interface StagePlaybackState {
  ref: React.RefObject<HTMLDivElement | null>;
  reduced: boolean;
  hasEntered: boolean;
  inView: boolean;
  playSeed: number;
  replay: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * Unified playback hook for all 12 Event Programme stages & transitions (G01/G02/G07/G08).
 * - Starts on meaningful entry (`threshold`).
 * - Pauses offscreen and when the browser tab becomes hidden (`visibilitychange`).
 * - Debounces rapid hover/tap replay so timelines never stack or flicker.
 * - Supports accessible Enter/Space keyboard replay without moving focus.
 */
export function useStagePlayback(threshold = 0.2): StagePlaybackState {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const lastReplayRef = useRef(-Infinity);
  const [hasEntered, setHasEntered] = useState(false);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible',
  );
  const [playSeed, setPlaySeed] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= threshold;
        setIsIntersecting(visible);
        if (visible) setHasEntered(true);
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const replay = useCallback(() => {
    if (reduced) return;
    const now = performance.now();
    if (now - lastReplayRef.current < REPLAY_DEBOUNCE_MS) return;
    lastReplayRef.current = now;
    setHasEntered(true);
    setPlaySeed((n) => n + 1);
  }, [reduced]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        replay();
      }
    },
    [replay],
  );

  return {
    ref,
    reduced,
    hasEntered: reduced || hasEntered,
    inView: isIntersecting && isTabVisible,
    playSeed,
    replay,
    onKeyDown,
  };
}
