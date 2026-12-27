import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowRight, Crosshair, X } from 'lucide-react';
import { SectionChapter } from '@/components';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { STALL_DEMO_META } from './animation/demoMetadata';
import { getHotspotById, getHotspotsForTheme } from './config/exhibitionHotspots';
import { EXHIBITION_BRAND, EXHIBITION_PALETTE } from './config/exhibitionSceneConfig';
import { EXHIBITION_THEMES, getExhibitionThemeById } from './config/exhibitionThemes';
import { ExhibitionControls } from './controls/ExhibitionControls';
import { ExhibitionPlaybackBar } from './controls/ExhibitionPlaybackBar';
import { ExhibitionFallback } from './fallback/ExhibitionFallback';
import { useExhibitionController } from './hooks/useExhibitionController';
import { useExhibitionQuality } from './hooks/useExhibitionQuality';
import { useExhibitionVisibility } from './hooks/useExhibitionVisibility';
import { getGuidedTourEstimate } from './tour/guidedTourConfig';
import type { ExhibitionThemeId } from './types/exhibition.types';

const ExhibitionCanvas = lazy(() => import('./scene/ExhibitionCanvas'));

class ExhibitionErrorBoundary extends Component<
  { fallback: ReactNode; onError?: (err: Error) => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(error: Error): void {
    this.props.onError?.(error);
  }
  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/**
 * RRGI EXHIBITION 2026 — Interactive Seven-Discipline 3D Exhibition Experience.
 * Phase 03: Adds collision-safe spline transitions, multi-domain state controller,
 * premium playback bar, manual CameraControls orbit, ~76.8s guided tour, and
 * 30 accessible engineering hotspots synchronized with world-space pins.
 */
export function InteractiveExhibition() {
  const prefersReducedMotion = useReducedMotion();
  const { controller, snapshot } = useExhibitionController('computing-ai', 'overview');
  const qualityProfile = useExhibitionQuality();
  const tourEstimate = useMemo(() => getGuidedTourEstimate(), []);

  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);

  const [contextLost, setContextLost] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [showManualHint, setShowManualHint] = useState(true);

  const isAnyFullscreen = isFullscreen || isExpandedFallback;

  const canUseWebGL = qualityProfile.tier !== 'FALLBACK' && !contextLost;
  const isVisible = useExhibitionVisibility(viewportRef, canUseWebGL);

  const activeTheme = getExhibitionThemeById(snapshot.activeThemeId);
  const demoMeta = STALL_DEMO_META[activeTheme.id];
  const activeHotspots = useMemo(() => getHotspotsForTheme(activeTheme.id), [activeTheme.id]);
  const selectedHotspot = getHotspotById(snapshot.selectedHotspotId);
  const isOverview = snapshot.viewMode === 'overview';
  const demoTimeRef = controller.getDemoTimeRef();

  // Keep controller lifecycle aligned with fallback state
  useEffect(() => {
    if (!canUseWebGL) {
      controller.markFallback('Schematic architectural preview active');
    }
  }, [canUseWebGL, controller]);

  // Visibility suspension (viewport exit + document hidden)
  useEffect(() => {
    if (!isVisible) {
      controller.suspend();
    } else {
      controller.restore();
    }
  }, [isVisible, controller]);

  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden) controller.suspend();
      else controller.restore();
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, [controller]);

  // Lock page scroll only during in-page expanded fullscreen fallback (e.g., iOS Safari)
  useEffect(() => {
    if (!isExpandedFallback) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isExpandedFallback]);

  // Fullscreen state sync
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === viewportRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-scroll active theme pill into view on mobile/tablet horizontal rail
  useEffect(() => {
    const list = mobileListRef.current;
    if (!list) return;
    const btn = list.querySelector<HTMLButtonElement>(
      `[data-theme-pill="${snapshot.activeThemeId}"]`,
    );
    btn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [snapshot.activeThemeId]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = viewportRef.current;
    if (!el || typeof document === 'undefined') return;
    if (isExpandedFallback) {
      setIsExpandedFallback(false);
      return;
    }
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
      } else {
        setIsExpandedFallback(true);
      }
    } catch {
      // Fallback expanded in-page viewport for browsers rejecting element fullscreen (e.g. iOS Safari)
      setIsExpandedFallback(true);
    }
  }, [isExpandedFallback]);

  // Scoped viewer keyboard shortcuts (Space, Left/Right seek, R replay, F fullscreen, Esc exit)
  const handleSectionKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === ' ' && !isOverview && canUseWebGL) {
        e.preventDefault();
        if (snapshot.isTourActive) {
          if (snapshot.tourPaused) controller.resumeTour();
          else controller.pauseTour();
        } else if (snapshot.isDemoPlaying) {
          controller.pause();
        } else {
          controller.play();
        }
      } else if (e.key === 'ArrowRight' && !isOverview && canUseWebGL && tag !== 'BUTTON') {
        e.preventDefault();
        controller.seekSeconds(snapshot.demoTimeSec + 1);
      } else if (e.key === 'ArrowLeft' && !isOverview && canUseWebGL && tag !== 'BUTTON') {
        e.preventDefault();
        controller.seekSeconds(snapshot.demoTimeSec - 1);
      } else if ((e.key === 'r' || e.key === 'R') && canUseWebGL) {
        e.preventDefault();
        controller.replay();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void handleToggleFullscreen();
      } else if (e.key === 'Escape') {
        if (isExpandedFallback) setIsExpandedFallback(false);
        else if (snapshot.selectedHotspotId) controller.selectHotspot(null);
        else if (snapshot.isTourActive) controller.stopTour();
        else if (snapshot.isManualControl) controller.disableManualMode();
      }
    },
    [controller, snapshot, isOverview, isExpandedFallback, canUseWebGL, handleToggleFullscreen],
  );

  const handleSelectTheme = useCallback(
    (id: ExhibitionThemeId) => {
      controller.selectTheme(id);
    },
    [controller],
  );

  const handleToggleOverview = useCallback(() => {
    if (snapshot.viewMode === 'overview') {
      controller.focusTheme(snapshot.activeThemeId, 'stall');
    } else {
      controller.resetCamera();
    }
  }, [controller, snapshot.viewMode, snapshot.activeThemeId]);

  const handleToggleTour = useCallback(() => {
    if (snapshot.isTourActive) {
      controller.stopTour();
    } else {
      controller.startTour();
    }
  }, [controller, snapshot.isTourActive]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
    controller.markReady();
  }, [controller]);

  const handleTransitionComplete = useCallback(() => {
    controller.notifyTransitionComplete();
  }, [controller]);

  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        controller.nextTheme();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        controller.previousTheme();
      } else if (e.key === 'Home') {
        e.preventDefault();
        controller.selectTheme(EXHIBITION_THEMES[0].id);
      } else if (e.key === 'End') {
        e.preventDefault();
        controller.selectTheme(EXHIBITION_THEMES[EXHIBITION_THEMES.length - 1].id);
      }
    },
    [controller],
  );

  const fallbackNode = (
    <ExhibitionFallback
      activeTheme={activeTheme}
      mode={canUseWebGL && !sceneReady ? 'loading' : 'static'}
      message={
        canUseWebGL && !sceneReady
          ? 'Preparing exhibition...'
          : `${activeTheme.signage.zoneLabel} · ${activeTheme.title}`
      }
    />
  );
