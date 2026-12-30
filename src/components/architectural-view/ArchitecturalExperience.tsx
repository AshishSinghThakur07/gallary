import { hasWebGLSupport } from '@/components/exhibition/interactive/config/exhibitionQualityConfig';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { MasterStageName } from '@/components/motion/exhibition-entrance/config/timelineConfig';
import { SVGExhibitionScene } from '@/components/motion/exhibition-entrance/fallback/SVGExhibitionScene';
import { usePageVisibility } from '@/components/motion/exhibition-entrance/hooks/usePageVisibility';
import { ARCHITECTURAL_EXPERIENCE_CONFIG } from '@/config/architecturalExperience';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { cn } from '@/lib/cn';
import { ArchitecturalControls } from './ArchitecturalControls';

const LazyArchitecturalMedia = lazy(() => import('./ArchitecturalMedia'));

const STAGE_LABEL_MAP: Readonly<Record<MasterStageName, string>> = {
  IDLE: 'Scale Model',
  BLUEPRINT: '01 · Blueprint',
  PLATFORM: '02 · Platform',
  STALLS: '03 · Exhibition Stalls',
  EXHIBITS: '04 · Scientific Exhibits',
  ROBOTICS: '05 · Robotic Assembly',
  LIGHTING: '06 · Lighting',
  BRANDING: 'Exhibition Hall',
  TRANSITION: 'Exhibition Hall',
  COMPLETED: 'Complete · Architectural View',
};

/**
 * Experience A — Permanent embedded host for the preserved RRGI EXHIBITION 2026
 * isometric architectural assembly inside `PaperSceneFrame` (`#about`).
 *
 * Key guarantees:
 * - Never mounts/autoplays while the global preloader (`isEntranceActive`) runs.
 * - Plays once on first meaningful visibility, holds completed state thereafter.
 * - Pauses cleanly when scrolled out of view or tab-hidden; stops GPU frames when idle.
 * - Respects `prefers-reduced-motion` (settled isometric SVG poster; manual Replay allowed).
 * - Supports optional Replay & Fullscreen controls without duplicating canvases.
 */
export function ArchitecturalExperience() {
  const prefersReducedMotion = useReducedMotion();
  const { isEntranceActive } = useRouteTransition();

  const hostRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [webglOk, setWebglOk] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [isInPlayView, setIsInPlayView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);

  const [userRequestedPlayback, setUserRequestedPlayback] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const [stageLabel, setStageLabel] = useState<string>('Scale Model');

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenEnabled),
  );

  usePageVisibility((hidden) => {
    setIsTabVisible(!hidden);
  });

  // Two lightweight observers: preload margin vs. active playback threshold
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setWebglOk(hasWebGLSupport());

          preloadObserver.disconnect();
        }
      },
      {
        rootMargin: ARCHITECTURAL_EXPERIENCE_CONFIG.visibility.preloadRootMargin,
        threshold: 0.01,
      },
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = entry.isIntersecting &&
          entry.intersectionRatio >= ARCHITECTURAL_EXPERIENCE_CONFIG.visibility.playThreshold;
        setIsInPlayView(visible);
        if (visible) setHasEntered(true);
      },
      {
        rootMargin: '0px',
        threshold: ARCHITECTURAL_EXPERIENCE_CONFIG.visibility.playThreshold,
      },
    );

    preloadObserver.observe(el);
    playObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  // Track Fullscreen API state & native Escape exit
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleFsChange = () => {
      setIsFullscreen(document.fullscreenElement === hostRef.current);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const canUseWebGL = webglOk && !webglFailed;
  const shouldMountCanvas =
    canUseWebGL &&
    !isEntranceActive &&
    (hasEntered || userRequestedPlayback || isFullscreen) &&
    (!prefersReducedMotion || userRequestedPlayback);

  const shouldPlay =
    shouldMountCanvas &&
    !hasCompleted &&
    !manuallyPaused &&
    isTabVisible &&
    (isInPlayView || isFullscreen) &&
    (!prefersReducedMotion || userRequestedPlayback);

  const isSvgFallbackCompleted = hasCompleted || prefersReducedMotion || !canUseWebGL;

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const handleFailure = useCallback(() => {
    setWebglFailed(true);
    setCanvasReady(false);
  }, []);

  const handleStageChange = useCallback((stage: MasterStageName) => {
    setStageLabel(STAGE_LABEL_MAP[stage]);
  }, []);

  const handleComplete = useCallback(() => {
    setHasCompleted(true);
    setManuallyPaused(false);
    setStageLabel(STAGE_LABEL_MAP.COMPLETED);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (!canUseWebGL) return;
    if (prefersReducedMotion && !userRequestedPlayback) {
      setUserRequestedPlayback(true);
      setHasCompleted(false);
      setManuallyPaused(false);
      return;
    }
    setManuallyPaused((prev) => !prev);
  }, [canUseWebGL, prefersReducedMotion, userRequestedPlayback]);

  const handleReplay = useCallback(() => {
    if (!canUseWebGL) return;
    setUserRequestedPlayback(true);
    setHasCompleted(false);
    setManuallyPaused(false);
    setStageLabel(STAGE_LABEL_MAP.BLUEPRINT);
    setReplayToken((n) => n + 1);
  }, [canUseWebGL]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = hostRef.current;
    if (!el || !fullscreenSupported) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Browser declined fullscreen — leave embedded view intact without error
    }
  }, [fullscreenSupported]);

  const effectiveStageLabel =
    !canUseWebGL || (prefersReducedMotion && !userRequestedPlayback)
      ? 'Architectural View'
      : stageLabel;

  return (
    <div
      ref={hostRef}
      role="region"
      aria-label={ARCHITECTURAL_EXPERIENCE_CONFIG.labels.region}
      className={cn(
        'relative w-full h-full overflow-hidden bg-[#101B35]',
        isFullscreen && 'flex items-center justify-center',
      )}
    >
      {/* Authentic isometric SVG poster underneath (prevents blank frame & serves reduced-motion / WebGL fallback) */}
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-300',
          shouldMountCanvas && canvasReady ? 'opacity-0 pointer-events-none' : 'opacity-100',
        )}
      >
        <SVGExhibitionScene startCompleted={isSvgFallbackCompleted || !shouldMountCanvas} />
      </div>

      {/* Lazy-mounted preserved WebGL exhibition assembly (`experienceMode="embedded"`) */}
      {shouldMountCanvas && (
        <div
          className={cn(
            'relative w-full h-full transition-opacity duration-300',
            canvasReady ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Suspense fallback={null}>
            <LazyArchitecturalMedia
              shouldPlay={shouldPlay}
              hasCompleted={hasCompleted}
              replayToken={replayToken}
              onReady={handleReady}
              onFailure={handleFailure}
              onStageChange={handleStageChange}
              onComplete={handleComplete}
              progressBarRef={progressBarRef}
            />
          </Suspense>
        </div>
      )}

      <ArchitecturalControls
        canPlay={canUseWebGL}
        isPlaying={shouldPlay}
        hasCompleted={
          hasCompleted || (prefersReducedMotion && !userRequestedPlayback && canUseWebGL)
        }
        isFullscreen={isFullscreen}
        fullscreenSupported={fullscreenSupported}
        stageLabel={effectiveStageLabel}
        progressBarRef={progressBarRef}
        onTogglePlay={handleTogglePlay}
        onReplay={handleReplay}
        onToggleFullscreen={handleToggleFullscreen}
      />
    </div>
  );
}
