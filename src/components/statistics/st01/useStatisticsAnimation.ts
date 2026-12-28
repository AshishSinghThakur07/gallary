import { useCallback, useEffect, useRef, useState } from 'react';

export type StatAnimState =
  | 'IDLE'
  | 'INITIAL_REVEAL'
  | 'COMPLETE'
  | 'REWINDING'
  | 'REPLAYING'
  | 'PAUSED';

export interface StatVisualHandle {
  /** Initial scroll-into-view forward reveal from 0 -> target. */
  reveal: () => void;
  /** Rewind smoothly from current progress -> 0, hold briefly, then replay -> target. */
  rewindAndReplay: () => void;
  /** Cancel in-flight timelines cleanly and snap to exact final verified value. */
  settle: () => void;
}

export const ST01_TIMING = {
  rewindSec: 0.3,
  pauseSec: 0.07,
  gaugeForwardSec: 0.98,
  chartForwardSec: 1.05,
  radarForwardSec: 1.02,
  classesRewindSec: 0.36,
  classesForwardSec: 1.55,
  stallsRewindSec: 0.38,
  stallsForwardSec: 1.68,
  staggerMs: 100,
} as const;

export function isReducedMotionActive(propFlag: boolean): boolean {
  if (propFlag) return true;
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Shared GSAP timeline lifecycle helper guaranteeing:
 * - Zero duplicate / overlapping timelines per card
 * - Cancellable rewind -> brief hold -> forward replay cycle
 * - Clean unmount disposal
 */
export function useCardTimeline(
  onStateChange?: (state: StatAnimState) => void,
) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const progressRef = useRef<number>(1);
  const stateRef = useRef<StatAnimState>('IDLE');
  const cbRef = useRef(onStateChange);

  useEffect(() => {
    cbRef.current = onStateChange;
  });

  const setState = useCallback((next: StatAnimState) => {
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
      build: (
        startRatio: number,
        isRewind: boolean,
        done: () => void,
      ) => gsap.core.Timeline,
      kind: 'reveal' | 'rewind',
    ) => {
      kill();
      const startRatio =
        kind === 'reveal' ? 0 : Math.max(0.05, Math.min(1, progressRef.current));
      setState(kind === 'reveal' ? 'INITIAL_REVEAL' : 'REWINDING');
      const tl = build(startRatio, kind === 'rewind', () => {
        progressRef.current = 1;
        setState('COMPLETE');
        tlRef.current = null;
      });
      tlRef.current = tl;
    },
    [kill, setState],
  );

  return { tlRef, progressRef, stateRef, setState, kill, runCycle };
}

/**
 * Global staggered Replay button controller (0, 100, 200, 300, 400 ms).
 * Cancels pending stagger timers cleanly whenever Replay is re-triggered.
 */
export function useStatisticsReplay(count: number, reducedMotion: boolean) {
  const [replayNonce, setReplayNonce] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const triggerGlobalReplay = useCallback(
    (handles: (StatVisualHandle | null)[]) => {
      clearTimers();
      setReplayNonce((n) => n + 1);
      if (reducedMotion) return;

      setSpinning(true);
      timersRef.current.push(window.setTimeout(() => setSpinning(false), 540));

      for (let i = 0; i < count; i++) {
        const handle = handles[i];
        if (!handle) continue;
        const tid = window.setTimeout(() => {
          handle.rewindAndReplay();
        }, i * ST01_TIMING.staggerMs);
        timersRef.current.push(tid);
      }
    },
    [clearTimers, count, reducedMotion],
  );

  return { replayNonce, spinning, triggerGlobalReplay, clearTimers };
}
