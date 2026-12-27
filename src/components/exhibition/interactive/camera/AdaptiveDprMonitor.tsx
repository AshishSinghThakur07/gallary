import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

export interface AdaptiveDprMonitorProps {
  minDpr?: number;
  maxDpr: number;
  enabled: boolean;
}

/**
 * Lightweight hysteresis-based adaptive DPR controller (IE-19).
 * - Zero React state updates per frame.
 * - Steps DPR down smoothly only after sustained frame times exceed 28ms (~35 FPS)
 *   across 45 frames, and steps back up after sustained <= 18ms (~55 FPS).
 * - Cooldown prevents rapid resolution oscillation during precision demonstrations.
 */
export function AdaptiveDprMonitor({
  minDpr = 0.85,
  maxDpr,
  enabled,
}: AdaptiveDprMonitorProps) {
  const { setDpr } = useThree();
  const accumTimeRef = useRef(0);
  const frameCountRef = useRef(0);
  const currentDprRef = useRef(maxDpr);
  const lastAdjustTsRef = useRef(0);

  useEffect(() => {
    currentDprRef.current = maxDpr;
  }, [maxDpr]);

  useFrame((_state, delta) => {
    if (!enabled) return;
    // Ignore huge background-tab wake spikes
    if (delta <= 0 || delta > 0.25) return;

    accumTimeRef.current += delta;
    frameCountRef.current += 1;

    if (frameCountRef.current < 45) return;

    const avgMs = (accumTimeRef.current / frameCountRef.current) * 1000;
    accumTimeRef.current = 0;
    frameCountRef.current = 0;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastAdjustTsRef.current < 2600) return;

    if (avgMs > 28 && currentDprRef.current > minDpr + 0.05) {
      const next = Math.max(minDpr, Number((currentDprRef.current - 0.2).toFixed(2)));
      currentDprRef.current = next;
      lastAdjustTsRef.current = now;
      setDpr(next);
    } else if (avgMs < 18 && currentDprRef.current < maxDpr - 0.05) {
      const next = Math.min(maxDpr, Number((currentDprRef.current + 0.15).toFixed(2)));
      currentDprRef.current = next;
      lastAdjustTsRef.current = now;
      setDpr(next);
    }
  });

  return null;
}
