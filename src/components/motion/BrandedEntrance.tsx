import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ENGINEERING_INTRO_CONFIG } from '@/config/engineeringIntro';
import { EngineeringJourneyPreloader } from './engineering-journey';
import { ENTRANCE_POLICY } from './exhibition-entrance/config/entrancePolicy';
import { EntranceController } from './exhibition-entrance/controller/EntranceController';
import { useEntranceSlot } from './exhibition-entrance/controller/entranceSlotContext';
import { StaticEntrance } from './exhibition-entrance/fallback/StaticEntrance';
import { LegacyBrandedEntrance } from './LegacyBrandedEntrance';

/**
 * Lazy subpath imports ensure returning visitors, internal routes, reduced-motion
 * users, static placeholders, and SVG fallbacks NEVER download Three.js eagerly.
 */
const LazyCinematic3D = lazy(
  () => import('./exhibition-entrance/runtime/CinematicEntrance3D'),
);
const LazyCinematicSVG = lazy(
  () => import('./exhibition-entrance/runtime/CinematicEntranceSVG'),
);

/**
 * Safe static branding placeholder shown while Experience B (Engineering Journey)
 * is being built through EI-03 -> EI-28. Dismisses cleanly after a short beat
 * and supports immediate Skip intro / Escape with zero Three.js or video download.
 */
function StaticPlaceholderSlot() {
  const slot = useEntranceSlot();
  const slotRef = useRef(slot);

  useEffect(() => {
    slotRef.current = slot;
  });

  useEffect(() => {
    const api = slotRef.current;
    if (!api) return;
    api.markReady();
    api.markPlaying();
    const timer = window.setTimeout(() => {
      slotRef.current?.complete();
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  return <StaticEntrance />;
}

export interface BrandedEntranceProps {
  /** Controls whether the entrance storyboard runs. */
  active: boolean;
  /** Called once the entrance finishes, skips, bypasses, or fails open. */
  onComplete: () => void;
}

/**
 * Global entrance integration boundary for RRGI EXHIBITION 2026.
 *
 * Controlled rollout modes live in `exhibition-entrance/config/entrancePolicy.ts`:
 * - `'static-placeholder'`  -> default safe static branding until EI-29
 * - `'engineering-journey'` -> reserved for EI-29 finished preloader
 * - `'exhibition-assembly'` -> one-flag rollback to preserved CinematicEntrance3D
 * - `'legacy'`              -> one-flag rollback to LegacyBrandedEntrance
 * - `'disabled'`            -> immediate homepage bypass (zero overlay)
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

  const effectiveMode =
    !ENTRANCE_POLICY.enabled || ENTRANCE_POLICY.experienceMode === 'disabled'
      ? 'disabled'
      : ENTRANCE_POLICY.legacyFallback || ENTRANCE_POLICY.experienceMode === 'legacy'
        ? 'legacy'
        : ENTRANCE_POLICY.experienceMode;

  // Instant rollback bypass when disabled
  useEffect(() => {
    if (active && effectiveMode === 'disabled') {
      finishOnce();
    }
  }, [active, effectiveMode, finishOnce]);

  if (!active || effectiveMode === 'disabled') return null;

  // One-flag rollback to legacy short entrance
  if (effectiveMode === 'legacy') {
    return <LegacyBrandedEntrance active={active} onComplete={finishOnce} />;
  }

  // Preserved rollback to the original exhibition assembly 3D preloader
  if (effectiveMode === 'exhibition-assembly') {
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

  // EI-29: HTML5 Engineering Journey preloader (activates ONLY when real media exists!)
  if (
    effectiveMode === 'engineering-journey' &&
    ENGINEERING_INTRO_CONFIG.enabled &&
    ENGINEERING_INTRO_CONFIG.hasAvailableMedia &&
    ENGINEERING_INTRO_CONFIG.sources.intro.desktopMp4
  ) {
    return (
      <EngineeringJourneyPreloader active={active} onComplete={finishOnce} />
    );
  }

  // Default during EI-02 -> EI-28 (or while video exports pending): zero-Three.js static branding
  return (
    <EntranceController
      pathname={pathname}
      forceMode="STATIC"
      lockScroll
      renderStatic={<StaticPlaceholderSlot />}
      onTerminate={finishOnce}
    />
  );
}
