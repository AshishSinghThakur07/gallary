import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ENTRANCE_POLICY } from '../exhibition-entrance/config/entrancePolicy';
import { writeEntranceSession } from '../exhibition-entrance/utils/sessionStorageUtils';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOBILE_GEAR_TRAIN } from './gearPaths';
import './mobilePreloader.css';

export interface MobilePreloaderProps {
  active: boolean;
  onComplete: () => void;
}

type MobilePreloaderPhase = 'playing' | 'closing' | 'opening';

const MIN_PLAY_MS = 2250;
const FONT_READY_CAP_MS = 900;
const ASSET_READY_CAP_MS = 2400;
const FAIL_OPEN_CEILING_MS = 3800;
const CLOSE_PANEL_MS = 260;
const OPEN_PANEL_MS = 440;

/**
 * Dedicated portrait-first mobile preloader inspired by the desktop
 * Exhibition Assembly preloader (deep navy studio, brushed metals, warm
 * ivory surfaces, copper/blue/orange semiconductor system, white wordmark
 * plate, hairline progress bar, and sliding gateway exit).
 *
 * Strictly isolated from the desktop preloader: loaded lazily only below
 * 768px so desktop never downloads or executes any mobile preloader code.
 */
export default function MobilePreloader({
  active,
  onComplete,
}: MobilePreloaderProps) {
  const uid = useId().replace(/:/g, '');
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<MobilePreloaderPhase>('playing');

  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(false);
  const exitingRef = useRef(false);
  const readyRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const finalize = useCallback(
    (outcome: 'completed' | 'skipped' | 'reduced-motion' | 'failed-open') => {
      if (doneRef.current) return;
      doneRef.current = true;
      writeEntranceSession(outcome);
      onCompleteRef.current();
    },
    [],
  );

  // Mid-run reduced-motion toggle bypasses immediately
  useEffect(() => {
    if (active && reducedMotion && ENTRANCE_POLICY.bypassOnReducedMotion) {
      finalize('reduced-motion');
    }
  }, [active, reducedMotion, finalize]);

  useEffect(() => {
    if (!active || reducedMotion) return;
    doneRef.current = false;
    exitingRef.current = false;
    readyRef.current = false;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const startTime = performance.now();
    let rafId: number | null = null;
    let closeTimer: number | null = null;
    let openTimer: number | null = null;

    const triggerExit = (outcome: 'completed' | 'failed-open' = 'completed') => {
      if (exitingRef.current || doneRef.current) return;
      exitingRef.current = true;
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = 'scaleX(1)';
      }
      setPhase('closing');
      closeTimer = window.setTimeout(() => {
        setPhase('opening');
        openTimer = window.setTimeout(() => {
          finalize(outcome);
        }, OPEN_PANEL_MS);
      }, CLOSE_PANEL_MS);
    };

    // Essential readiness check (fonts + document load), bounded so slow assets never block
    let fontsDone = typeof document === 'undefined' || !('fonts' in document);
    let docDone = typeof document === 'undefined' || document.readyState === 'complete';

    const checkReady = () => {
      if (fontsDone && docDone) {
        readyRef.current = true;
      }
    };
    checkReady();

    let fontCap: number | null = null;
    if (!fontsDone) {
      fontCap = window.setTimeout(() => {
        fontsDone = true;
        checkReady();
      }, FONT_READY_CAP_MS);
      document.fonts.ready.then(
        () => {
          if (fontCap !== null) window.clearTimeout(fontCap);
          fontsDone = true;
          checkReady();
        },
        () => {
          if (fontCap !== null) window.clearTimeout(fontCap);
          fontsDone = true;
          checkReady();
        },
      );
    }

    const onLoad = () => {
      docDone = true;
      checkReady();
    };
    let assetCap: number | null = null;
    if (!docDone) {
      window.addEventListener('load', onLoad, { once: true });
      assetCap = window.setTimeout(() => {
        docDone = true;
        checkReady();
      }, ASSET_READY_CAP_MS);
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (ENTRANCE_POLICY.allowEscapeKeyDismiss && event.key === 'Escape') {
        event.preventDefault();
        finalize('skipped');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const failOpenTimer = window.setTimeout(() => {
      triggerExit('failed-open');
    }, FAIL_OPEN_CEILING_MS);

    const tick = (now: number) => {
      if (exitingRef.current || doneRef.current) return;
      const elapsed = now - startTime;
      const timelinePct = Math.min(readyRef.current ? 1 : 0.92, elapsed / MIN_PLAY_MS);
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${timelinePct.toFixed(4)})`;
      }
      if (elapsed >= MIN_PLAY_MS && readyRef.current) {
        triggerExit('completed');
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      if (openTimer !== null) window.clearTimeout(openTimer);
      if (fontCap !== null) window.clearTimeout(fontCap);
      if (assetCap !== null) window.clearTimeout(assetCap);
      window.clearTimeout(failOpenTimer);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, reducedMotion, finalize]);

  if (!active) return null;

  const { main, right, left } = MOBILE_GEAR_TRAIN;

  const metalMain = `${uid}-mm`;
  const metalPinion = `${uid}-mp`;
  const ihsGrad = `${uid}-ihs`;
  const pcbGrad = `${uid}-pcb`;
  const copperGrad = `${uid}-cu`;
  const shadowSoft = `${uid}-ao`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RRGI TECHEXPO loading introduction"
      data-mobile-preloader
      data-phase={phase}
      className="mpre-root"
    >
      <div aria-hidden="true" className="mpre-grid" />
      <div aria-hidden="true" className="mpre-vignette" />

      <div className="mpre-stage">
        {/* Portrait mechanical drive + semiconductor PCB system */}
        <div className="mpre-svg-wrap" aria-hidden="true">
          <svg
            className="mpre-svg"
            viewBox="0 0 320 350"
            fill="none"
          >
            <defs>
              {/* Brushed machined steel gradient (main wheel) */}
              <linearGradient id={metalMain} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d8dee8" />
                <stop offset="28%" stopColor="#939ead" />
                <stop offset="56%" stopColor="#eef2f6" />
                <stop offset="82%" stopColor="#6c7686" />
                <stop offset="100%" stopColor="#a9b3c1" />
              </linearGradient>
              {/* Darker anodized industrial steel (flanking pinions) */}
              <linearGradient id={metalPinion} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8b96a8" />
                <stop offset="44%" stopColor="#465267" />
                <stop offset="72%" stopColor="#758094" />
                <stop offset="100%" stopColor="#263248" />
              </linearGradient>
              {/* Matte semiconductor PCB substrate */}
              <linearGradient id={pcbGrad} x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#1d2c4b" />
                <stop offset="52%" stopColor="#15223c" />
                <stop offset="100%" stopColor="#0f1a30" />
              </linearGradient>
              {/* Matte brushed heat spreader (IHS) */}
              <linearGradient id={ihsGrad} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3c4962" />
                <stop offset="42%" stopColor="#253149" />
                <stop offset="75%" stopColor="#354159" />
                <stop offset="100%" stopColor="#1c263b" />
              </linearGradient>
              {/* Realistic warm etched copper traces */}
              <linearGradient id={copperGrad} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d39260" />
                <stop offset="50%" stopColor="#b06f42" />
                <stop offset="100%" stopColor="#8d5632" />
              </linearGradient>
              <radialGradient id={shadowSoft} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#060b16" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#060b16" stopOpacity="0" />
              </radialGradient>
            </defs>

