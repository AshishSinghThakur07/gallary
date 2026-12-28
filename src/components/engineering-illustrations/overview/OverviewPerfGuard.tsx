import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { IllustrationQualityTier } from '../types/illustration.types';

export interface OverviewPerfGuardProps {
  active: boolean;
  currentTier: IllustrationQualityTier;
  onDegrade: (nextTier: IllustrationQualityTier) => void;
}

const DEGRADE_THRESHOLD_SEC = 0.028; // ~35.7 FPS sustained average triggers step-down
const WINDOW_FRAMES = 45;
const COOLDOWN_MS = 4500;

/**
 * Lightweight zero-allocation frame-time watchdog with hysteresis & cooldown.
 * Smoothly degrades HIGH -> BALANCED -> LOW on sustained slow frames without
 * oscillating or interrupting mechanical animations.
 */
export function OverviewPerfGuard({
  active,
  currentTier,
  onDegrade,
}: OverviewPerfGuardProps) {
  const sumRef = useRef(0);
  const countRef = useRef(0);
  const lastDropMsRef = useRef(0);

  useFrame((_, delta) => {
    if (!active || currentTier === 'LOW' || currentTier === 'FALLBACK') {
      sumRef.current = 0;
      countRef.current = 0;
      return;
    }

    // Ignore tab-resume spike frames
    if (delta > 0.2) return;
    sumRef.current += delta;
    countRef.current += 1;

    if (countRef.current < WINDOW_FRAMES) return;

    const avg = sumRef.current / countRef.current;
    sumRef.current = 0;
    countRef.current = 0;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastDropMsRef.current < COOLDOWN_MS) return;

    if (avg > DEGRADE_THRESHOLD_SEC) {
      lastDropMsRef.current = now;
      const next: IllustrationQualityTier = currentTier === 'HIGH' ? 'BALANCED' : 'LOW';
      onDegrade(next);
    }
  });

  return null;
}
