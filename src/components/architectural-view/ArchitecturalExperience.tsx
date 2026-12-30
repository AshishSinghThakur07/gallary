import { hasWebGLSupport } from '@/components/exhibition/interactive/config/exhibitionQualityConfig';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SVGExhibitionScene } from '@/components/motion/exhibition-entrance/fallback/SVGExhibitionScene';
import { usePageVisibility } from '@/components/motion/exhibition-entrance/hooks/usePageVisibility';
import { SceneSpinner } from '@/components/utility/SceneSpinner';
import { ARCHITECTURAL_EXPERIENCE_CONFIG } from '@/config/architecturalExperience';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { cn } from '@/lib/cn';

const LazyArchitecturalMedia = lazy(() => import('./ArchitecturalMedia'));

/**
 * Experience A — Permanent embedded host for the preserved RRGI TECHEXPO
 * isometric architectural assembly inside `#about`.
 *
 * - Auto-plays in a continuous loop with smooth camera zoom-in / zoom-out.
 * - Clean, button-free presentation (zero controls or bottom status strip).
 * - Pauses cleanly when scrolled out of view or tab-hidden to save GPU cycles.
 * - Respects `prefers-reduced-motion` (settled isometric SVG fallback).
 */
export function ArchitecturalExperience() {
  const prefersReducedMotion = useReducedMotion();
  const { isEntranceActive } = useRouteTransition();

  const hostRef = useRef<HTMLDivElement | null>(null);

  const [webglOk, setWebglOk] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [isInPlayView, setIsInPlayView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);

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
          if (hasWebGLSupport()) {
            setWebglOk(true);
          } else {
            setWebglFailed(true);
          }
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
        const visible =
          entry.isIntersecting &&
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

  const canUseWebGL = webglOk && !webglFailed;
  const shouldMountCanvas =
    canUseWebGL &&
    !isEntranceActive &&
    hasEntered &&
    !prefersReducedMotion;

  const shouldPlay =
    shouldMountCanvas &&
    isTabVisible &&
    isInPlayView;

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const handleFailure = useCallback(() => {
    setWebglFailed(true);
    setCanvasReady(false);
  }, []);

  return (
    <div
      ref={hostRef}
      role="region"
      aria-label={ARCHITECTURAL_EXPERIENCE_CONFIG.labels.region}
      className="relative w-full h-full overflow-hidden bg-transparent"
    >
      {/* Clean spinner while WebGL loads; static SVG reserved for reduced-motion / WebGL errors */}
      {prefersReducedMotion || webglFailed ? (
        <div className="absolute inset-0">
          <SVGExhibitionScene startCompleted />
        </div>
      ) : (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-300',
            shouldMountCanvas && canvasReady ? 'opacity-0 pointer-events-none' : 'opacity-100',
          )}
        >
          <SceneSpinner
            discipline="architectural"
            surface="transparent"
            label="Loading exhibition floor animation"
          />
        </div>
      )}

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
              onReady={handleReady}
              onFailure={handleFailure}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
