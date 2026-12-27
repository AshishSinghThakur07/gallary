import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ENTRANCE_POLICY } from './exhibition-entrance/config/entrancePolicy';
import { EntranceController } from './exhibition-entrance/controller/EntranceController';
import { StaticEntrance } from './exhibition-entrance/fallback/StaticEntrance';
import { LegacyBrandedEntrance } from './LegacyBrandedEntrance';

/**
 * Lazy subpath imports ensure returning visitors, internal routes, reduced-motion
 * users, and SVG fallbacks NEVER download Three.js / R3F / Drei eagerly.
 */
const LazyCinematic3D = lazy(
  () => import('./exhibition-entrance/runtime/CinematicEntrance3D'),
);
const LazyCinematicSVG = lazy(
  () => import('./exhibition-entrance/runtime/CinematicEntranceSVG'),
);

export interface BrandedEntranceProps {
  /** Controls whether the entrance storyboard runs. */
  active: boolean;
  /** Called once the entrance finishes, skips, bypasses, or fails open. */
  onComplete: () => void;
}

/**
 * Public integration boundary for the RRGI EXHIBITION 2026 entrance.
 *
 * Preserves the exact original `BrandedEntranceProps` contract while delegating
 * to the AN-16/17 `EntranceController` and lazy-loaded AN-03 → AN-15 runtimes.
 *
 * Controlled rollback flags live in `config/entrancePolicy.ts`:
 * - `enabled: false`       -> immediate homepage bypass (zero overlay)
 * - `legacyFallback: true` -> restores `LegacyBrandedEntrance` safely
 */
export function BrandedEntrance({ active, onComplete }: BrandedEntranceProps) {
  const { pathname } = useLocation();
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  // Reset idempotency guard whenever a fresh active run begins (e.g. Style Guide replay)
  useEffect(() => {
    if (active) {
      completedRef.current = false;
    }
  }, [active]);

  // Instant rollback bypass when feature flag is disabled
  useEffect(() => {
    if (active && !ENTRANCE_POLICY.enabled) {
      finishOnce();
    }
  }, [active, finishOnce]);

  if (!active || !ENTRANCE_POLICY.enabled) return null;

  // One-flag rollback to legacy short entrance
  if (ENTRANCE_POLICY.legacyFallback) {
    return <LegacyBrandedEntrance active={active} onComplete={finishOnce} />;
  }

  return (
    <EntranceController
      pathname={pathname}
      lockScroll
      render3D={
        <Suspense fallback={null}>
          <LazyCinematic3D />
        </Suspense>
      }
      renderSVG={
        <Suspense fallback={null}>
          <LazyCinematicSVG />
        </Suspense>
      }
      renderStatic={<StaticEntrance />}
      onTerminate={finishOnce}
    />
  );
}
