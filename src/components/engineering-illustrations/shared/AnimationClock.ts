import { ILLUSTRATION_TIMING } from '../config/illustrationConfig';
import type { IllustrationClock } from '../types/illustration.types';

/**
 * Single authoritative deterministic clock for an engineering illustration.
 * When `idleLoopSec > 0`, plays `0 -> durationSec` once and then loops
 * seamlessly inside `[durationSec, durationSec + idleLoopSec)` until
 * explicitly reset via `reset(0)`.
 */
export function createAnimationClock(
  durationSec = ILLUSTRATION_TIMING.defaultDurationMs / 1000,
  initialTimeSec = 0,
  idleLoopSec = 0,
): IllustrationClock {
  const safeDuration = Math.max(0.1, durationSec);
  const safeIdle = Math.max(0, idleLoopSec);

  const normalize = (value: number): number => {
    if (!Number.isFinite(value)) return 0;
    if (safeIdle > 0) {
      if (value < 0) return 0;
      if (value < safeDuration) return value;
      return safeDuration + ((value - safeDuration) % safeIdle);
    }
    const mod = value % safeDuration;
    return mod < 0 ? mod + safeDuration : mod;
  };

  let rate = 1;
  let current = normalize(initialTimeSec);

  return {
    durationSec: safeDuration,
    getTime: () => current,
    setTime: (timeSec: number) => {
      current = normalize(timeSec);
    },
    setRate: (next) => { rate = next; },
    advance: (deltaSec: number) => {
      const clampedDelta = Math.max(
        0,
        Math.min(deltaSec, ILLUSTRATION_TIMING.maxFrameDeltaSec),
      );
      current = normalize(current + clampedDelta * rate);
      return current;
    },
    reset: (timeSec = 0) => {
      current = normalize(timeSec);
    },
  };
}
