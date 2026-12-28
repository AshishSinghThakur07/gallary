import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ENGINEERING_INTRO_CONFIG,
  recordIntroSession,
  selectEngineeringVideoSource,
  shouldBypassForDataSaver,
} from '@/config/engineeringIntro';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface EngineeringJourneyPreloaderProps {
  active: boolean;
  onComplete: () => void;
}

/**
 * EI-29 production-ready HTML5 video preloader overlay.
 *
 * Key guarantees:
 * - Single-source responsive selection (never downloads both desktop & mobile MP4s).
 * - Actual playback progress derived strictly from `currentTime / duration`.
 * - Immediate accessible Skip intro button & Escape key support from frame 1.
 * - Safe fail-open on autoplay rejection, stall, error, init timeout, Save-Data, or reduced motion.
 * - Never traps users behind an overlay; records `rrgi-exhibition-2026-intro-v1` safely.
 */
export function EngineeringJourneyPreloader({
  active,
  onComplete,
}: EngineeringJourneyPreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(false);
  const [exiting, setExiting] = useState(false);

  const media = useMemo(
    () => selectEngineeringVideoSource(ENGINEERING_INTRO_CONFIG.sources.intro),
    [],
  );

  const finish = useCallback(
    (outcome: 'completed' | 'skipped' | 'fallback', immediate = false) => {
      if (doneRef.current) return;
      doneRef.current = true;
      recordIntroSession(outcome);

      const v = videoRef.current;
      if (v) {
        try {
          v.pause();
        } catch {
          // Ignore pause failures during teardown
        }
      }

      if (immediate || prefersReducedMotion) {
        onComplete();
        return;
      }

      setExiting(true);
      window.setTimeout(() => {
        onComplete();
      }, 480);
    },
    [onComplete, prefersReducedMotion],
  );

  // Automatic bypass when media absent, Save-Data active, or reduced motion preferred
  useEffect(() => {
    if (!active) return;
    doneRef.current = false;

    if (
      !media.src ||
      prefersReducedMotion ||
      shouldBypassForDataSaver()
    ) {
      const bypassTimer = window.setTimeout(() => finish('fallback', true), 0);
      return () => window.clearTimeout(bypassTimer);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const initTimer = window.setTimeout(() => {
      finish('fallback', true);
    }, ENGINEERING_INTRO_CONFIG.initTimeoutMs);

    let stallTimer: number | null = null;
    const resetStall = () => {
      if (stallTimer !== null) window.clearTimeout(stallTimer);
      stallTimer = window.setTimeout(
        () => finish('fallback', true),
        ENGINEERING_INTRO_CONFIG.stallTimeoutMs,
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (ENGINEERING_INTRO_CONFIG.allowEscapeKeyDismiss && e.key === 'Escape') {
        e.preventDefault();
        finish('skipped', true);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const v = videoRef.current;
    if (v) {
      const handlePlaying = () => {
        window.clearTimeout(initTimer);
        resetStall();
      };
      const handleTimeUpdate = () => {
        resetStall();
        if (progressRef.current && v.duration > 0 && Number.isFinite(v.duration)) {
          const pct = Math.max(0, Math.min(1, v.currentTime / v.duration));
          progressRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
        }
      };
      const handleEnded = () => finish('completed');
      const handleError = () => finish('fallback', true);

      v.addEventListener('playing', handlePlaying);
      v.addEventListener('timeupdate', handleTimeUpdate);
      v.addEventListener('ended', handleEnded);
      v.addEventListener('error', handleError);

      v.play().catch(() => {
        finish('fallback', true);
      });

      return () => {
        document.body.style.overflow = prevOverflow;
        window.clearTimeout(initTimer);
        if (stallTimer !== null) window.clearTimeout(stallTimer);
        window.removeEventListener('keydown', onKeyDown);
        v.removeEventListener('playing', handlePlaying);
        v.removeEventListener('timeupdate', handleTimeUpdate);
        v.removeEventListener('ended', handleEnded);
        v.removeEventListener('error', handleError);
      };
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(initTimer);
      if (stallTimer !== null) window.clearTimeout(stallTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, finish, media.src, prefersReducedMotion]);

  if (!active || !media.src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${ENGINEERING_INTRO_CONFIG.eventName} cinematic introduction`}
      className={`fixed inset-0 h-[100dvh] w-full z-[120] bg-navy flex items-center justify-center transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <p className="sr-only">{ENGINEERING_INTRO_CONFIG.narrativeDescription}</p>

      <video
        ref={videoRef}
        src={media.src}
        poster={media.poster ?? undefined}
        muted
        playsInline
        preload="auto"
        className="w-full h-full object-cover"
      />

      {/* Thin Signature Orange video playback progress line (strictly real currentTime / duration) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-ivory/15"
      >
        <div
          ref={progressRef}
          className="h-full w-full bg-orange origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Minimal persistent institutional label */}
      <div className="pointer-events-none absolute top-[max(1rem,env(safe-area-inset-top))] left-[max(1.25rem,env(safe-area-inset-left))] font-mono text-[11px] tracking-[0.2em] uppercase text-ivory/80">
        {ENGINEERING_INTRO_CONFIG.eventName}
      </div>

      {/* Permanently available accessible Skip Intro control */}
      <button
        type="button"
        onClick={() => finish('skipped', true)}
        aria-label={ENGINEERING_INTRO_CONFIG.skipButtonLabel}
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] min-h-[44px] min-w-[44px] px-4 py-2 border border-ivory/40 bg-navy/80 text-ivory font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-150 active:scale-[0.98] hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange cursor-pointer"
      >
        {ENGINEERING_INTRO_CONFIG.skipButtonLabel}
      </button>
    </div>
  );
}
