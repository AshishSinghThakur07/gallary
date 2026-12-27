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

  return (
    <div
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={handleSectionKeyDown}
      className="flex flex-col gap-8 lg:gap-10 outline-none"
    >
      {/* Screen-reader polite announcer (meaningful state transitions only — never per-frame time) */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {snapshot.statusMessage}
      </span>

      {/* SECTION HEADER */}
      <div className="editorial-grid items-end gap-y-5 pb-8 lg:pb-10 border-b border-navy/20">
        <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-4 min-w-0">
          <SectionChapter index="03" label={EXHIBITION_BRAND.eyebrow} />
          <h2
            id="explore-exhibition-heading"
            className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4vw,5.25rem)]"
          >
            {EXHIBITION_BRAND.heading.line1}{' '}
            <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
              {EXHIBITION_BRAND.heading.line2Emphasis}
            </span>
            {EXHIBITION_BRAND.heading.line2Rest}
          </h2>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-2 lg:items-end lg:text-right">
          <p className="type-body text-slate-ink max-w-sm lg:ml-auto m-0">
            {EXHIBITION_BRAND.description}
          </p>
        </div>
      </div>

      {/* MOBILE / TABLET HORIZONTAL THEME NAVIGATION */}
      <div
        ref={mobileListRef}
        role="tablist"
        aria-label="Engineering exhibition disciplines"
        onKeyDown={handleTabKeyDown}
        className="flex lg:hidden gap-2 overflow-x-auto pb-4 border-b border-ivory-rule -mx-[var(--grid-margin)] px-[var(--grid-margin)] snap-x snap-mandatory"
      >
        {EXHIBITION_THEMES.map((theme) => {
          const isSelected = theme.id === activeTheme.id && !isOverview;
          return (
            <button
              key={theme.id}
              type="button"
              role="tab"
              data-theme-pill={theme.id}
              aria-selected={isSelected}
              onClick={() => handleSelectTheme(theme.id)}
              className={cn(
                'shrink-0 snap-center min-h-[44px] inline-flex items-center gap-2 px-4 py-2 border rounded-[2px] type-label type-tabular cursor-pointer whitespace-nowrap transition-colors duration-200',
                'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
                isSelected
                  ? 'bg-navy text-ivory border-navy font-bold'
                  : 'bg-ivory text-navy border-navy/20 hover:border-navy',
              )}
            >
              <span className={isSelected ? 'text-orange' : 'text-red'}>
                {theme.code}
              </span>
              <span>{theme.title}</span>
            </button>
          );
        })}
      </div>

      {/* MAIN TWO-COLUMN INTERACTIVE GALLERY (≈ 33% nav / 67% viewport) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN — Desktop Seven-Discipline Navigation */}
        <div
          role="tablist"
          aria-label="Engineering exhibition disciplines directory"
          aria-orientation="vertical"
          onKeyDown={handleTabKeyDown}
          className="hidden lg:flex lg:col-span-4 flex-col divide-y divide-ivory-rule border-y border-navy/20"
        >
          {EXHIBITION_THEMES.map((theme) => {
            const isSelected = theme.id === activeTheme.id && !isOverview;
            return (
              <button
                key={theme.id}
                type="button"
                role="tab"
                id={`ie-tab-${theme.id}`}
                aria-selected={isSelected}
                aria-controls={`ie-panel-${theme.id}`}
                aria-label={theme.accessibilityDescription}
                onClick={() => handleSelectTheme(theme.id)}
                className={cn(
                  'group relative w-full flex items-center justify-between gap-3 py-4 px-3.5 text-left border-l-[3px] rounded-none cursor-pointer bg-transparent',
                  'transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-orange focus-visible:-outline-offset-2',
                  isSelected
                    ? 'border-l-orange bg-ivory/80 text-navy'
                    : 'border-l-transparent text-slate-ink hover:text-navy hover:bg-ivory/40',
                )}
              >
                <span className="flex items-baseline gap-3.5 min-w-0">
                  <span
                    className={cn(
                      'type-label type-tabular text-[0.75rem] shrink-0 transition-colors',
                      isSelected ? 'text-orange font-bold' : 'text-slate-ink group-hover:text-navy',
                    )}
                  >
                    {theme.code}
                  </span>
                  <span
                    className={cn(
                      'font-display leading-tight tracking-[-0.02em] text-[clamp(1.02rem,0.9rem+0.42vw,1.25rem)] transition-all duration-200',
                      isSelected ? 'font-bold text-navy' : 'font-medium text-navy/75 group-hover:text-navy',
                    )}
                  >
                    {theme.title}
                  </span>
                </span>
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className={cn(
                    'shrink-0 transition-transform duration-200',
                    isSelected
                      ? 'text-orange translate-x-0.5'
                      : 'text-navy/25 group-hover:text-navy group-hover:translate-x-0.5',
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN — Cinematic Viewport, Playback Bar, Component Inspector & Info */}
        <div
          role="tabpanel"
          id={`ie-panel-${activeTheme.id}`}
          aria-labelledby={`ie-tab-${activeTheme.id}`}
          className="lg:col-span-8 flex flex-col gap-4 min-w-0"
        >
          {/* Cinematic 3D Viewport Frame (pan-y outside manual orbit keeps mobile scrolling free) */}
          <div
            ref={viewportRef}
            className={cn(
              'relative w-full h-[330px] sm:h-[400px] md:h-[440px] lg:h-auto lg:aspect-[16/10] lg:min-h-[480px] xl:min-h-[530px] overflow-hidden border border-navy/20 rounded-[2px]',
              snapshot.isManualControl ? 'touch-none' : 'touch-pan-y',
              isAnyFullscreen &&
                'fixed inset-0 z-50 h-[100dvh] w-screen aspect-auto rounded-none border-0 p-[env(safe-area-inset-top)_env(safe-area-inset-right)_env(safe-area-inset-bottom)_env(safe-area-inset-left)]',
            )}
            style={{ backgroundColor: EXHIBITION_PALETTE.deepNavy }}
          >
            {canUseWebGL && isVisible ? (
              <ExhibitionErrorBoundary
                fallback={fallbackNode}
                onError={(err) => controller.markError(err.message)}
              >
                <Suspense fallback={fallbackNode}>
                  <ExhibitionCanvas
                    profile={qualityProfile}
                    activeThemeId={snapshot.activeThemeId}
                    viewMode={snapshot.viewMode}
                    cameraPreset={snapshot.cameraPreset}
                    isDemoPlaying={snapshot.isDemoPlaying}
                    isManualControl={snapshot.isManualControl}
                    isTourActive={snapshot.isTourActive}
                    zoomOffset={snapshot.zoomOffset}
                    selectedHotspotId={snapshot.selectedHotspotId}
                    hotspotFocusedId={snapshot.hotspotFocusedId}
                    manualCommand={snapshot.manualCommand}
                    reducedMotion={prefersReducedMotion}
                    demoTimeRef={demoTimeRef}
                    onSelectTheme={handleSelectTheme}
                    onSelectHotspot={(id) => controller.selectHotspot(id)}
                    onManualInteract={() => setShowManualHint(false)}
                    onTransitionComplete={handleTransitionComplete}
                    onSceneReady={handleSceneReady}
                    onContextLost={() => {
                      setContextLost(true);
                      controller.markFallback('WebGL context lost — showing schematic preview');
                    }}
                    onContextRestored={() => {
                      setContextLost(false);
                      controller.markReady();
                    }}
                  />
                </Suspense>
              </ExhibitionErrorBoundary>
            ) : (
              fallbackNode
            )}

            {/* Top-left active zone badge */}
            <div className="pointer-events-none absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-10 flex flex-col gap-0.5 px-3 py-2 bg-[#101827]/78 border border-ivory/20 rounded-[2px] backdrop-blur-sm">
              <span className="type-label type-tabular text-[0.625rem] tracking-[0.16em] text-orange">
                {isOverview
                  ? snapshot.isTourActive
                    ? 'GUIDED TOUR'
                    : 'EXHIBITION HALL'
                  : `${activeTheme.signage.zoneLabel} / 07`}
              </span>
              <span className="font-display font-semibold text-ivory text-[0.8125rem] sm:text-[0.875rem] leading-tight uppercase tracking-[0.04em]">
                {isOverview ? 'ALL 7 DISCIPLINES' : activeTheme.title}
              </span>
            </div>

            {/* Top-right real working controls */}
            <ExhibitionControls
              isOverview={isOverview}
              isFullscreen={isAnyFullscreen}
              isTourActive={snapshot.isTourActive}
              canUseWebGL={canUseWebGL}
              tourDurationSec={tourEstimate.totalDurationSec}
              onToggleOverview={handleToggleOverview}
              onToggleFullscreen={() => void handleToggleFullscreen()}
              onToggleTour={handleToggleTour}
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10"
            />

            {/* Guided Tour Opening Overlay */}
            {snapshot.isTourActive && snapshot.tourStage === 'opening' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-14 z-10 flex justify-center px-4">
                <div className="px-4 py-2 bg-[#101827]/85 border border-ivory/25 rounded-[2px] text-center backdrop-blur-sm">
                  <p className="m-0 font-display font-bold text-ivory text-[0.875rem] sm:text-[1.0625rem] tracking-[0.12em]">
                    SEVEN DISCIPLINES. <span className="text-orange">ONE</span> FUTURE.
                  </p>
                </div>
              </div>
            )}

            {/* Guided Tour Completion CTA Overlay */}
            {!snapshot.isTourActive && snapshot.tourStage === 'completed' && isOverview && (
              <div className="absolute inset-x-0 bottom-14 z-10 flex justify-center px-4">
                <div className="flex flex-wrap items-center gap-2.5 px-4 py-2.5 bg-[#101827]/90 border border-ivory/25 rounded-[2px] backdrop-blur-sm">
                  <span className="type-label text-[0.6875rem] tracking-[0.12em] text-ivory">
                    Tour Complete — {EXHIBITION_BRAND.eventName}
                  </span>
                  <button
                    type="button"
                    onClick={() => controller.startTour()}
                    className="px-2.5 py-1 bg-orange text-navy type-label text-[0.6875rem] font-bold border-0 rounded-[2px] cursor-pointer"
                  >
                    Replay Tour
                  </button>
                  <button
                    type="button"
                    onClick={() => controller.selectTheme(EXHIBITION_THEMES[0].id)}
                    className="px-2.5 py-1 bg-transparent text-ivory border border-ivory/35 type-label text-[0.6875rem] rounded-[2px] cursor-pointer hover:border-ivory"
                  >
                    Explore Individually
                  </button>
                </div>
              </div>
            )}

            {/* Manual Orbit Subtle Hint (auto-hides on drag/wheel) */}
            {snapshot.isManualControl && showManualHint && (
              <div className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 z-10 px-3 py-1 bg-[#101827]/82 border border-ivory/20 rounded-[2px] backdrop-blur-sm whitespace-nowrap">
                <span className="type-label text-[0.625rem] tracking-[0.14em] text-ivory/90">
                  Drag to rotate · Scroll or pinch to zoom
                </span>
              </div>
            )}

            {/* Bottom-left live demonstration stage status */}
            <div className="pointer-events-none absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 z-10 inline-flex items-center gap-2 px-2.5 py-1 bg-[#101827]/76 border border-ivory/15 rounded-[2px] backdrop-blur-sm max-w-[78%]">
              <span
                aria-hidden="true"
                className={cn(
                  'inline-block w-1.5 h-1.5 rounded-full shrink-0',
                  snapshot.isDemoPlaying
                    ? 'bg-orange'
                    : snapshot.isManualControl
                      ? 'bg-[#5BB8B0]'
                      : canUseWebGL
                        ? 'bg-ivory/75'
                        : 'bg-ivory/40',
                )}
              />
              <span className="type-label text-[0.625rem] tracking-[0.12em] text-ivory/90 truncate">
                {snapshot.phaseLabel}
              </span>
            </div>

            {/* Bottom-right institutional tag */}
            <div className="pointer-events-none hidden sm:flex absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 z-10 items-center px-2.5 py-1 bg-[#101827]/70 border border-ivory/15 rounded-[2px] backdrop-blur-sm">
              <span className="type-label text-[0.625rem] tracking-[0.16em] text-ivory/75">
                {EXHIBITION_BRAND.eventName}
              </span>
            </div>
          </div>

          {/* Premium Deterministic Playback & Exploration Bar */}
          <ExhibitionPlaybackBar
            controller={controller}
            snapshot={snapshot}
            canUseWebGL={canUseWebGL}
          />

          {/* Selected Hotspot Inspector Card (accessible alternative to 3D pins) */}
          {selectedHotspot && selectedHotspot.themeId === activeTheme.id && (
            <div
              role="region"
              aria-label={`${selectedHotspot.label} details`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-l-[3px] border-l-orange border border-navy/15 bg-ivory rounded-[2px]"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display font-bold text-navy text-[0.95rem]">
                    {selectedHotspot.label}
                  </span>
                  <span className="type-label text-[0.625rem] text-red tracking-[0.14em]">
                    {selectedHotspot.functionSummary}
                  </span>
                </div>
                <p className="text-[0.875rem] text-slate-ink leading-snug m-0">
                  {selectedHotspot.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!canUseWebGL}
                  onClick={() => controller.focusHotspot(selectedHotspot.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-navy text-ivory border border-navy hover:bg-orange hover:text-navy type-label text-[0.6875rem] rounded-[2px] cursor-pointer transition-colors"
                >
                  <Crosshair size={12} aria-hidden="true" />
                  <span>Focus Component</span>
                </button>
                <button
                  type="button"
                  onClick={() => controller.selectHotspot(null)}
                  aria-label="Close component explanation"
                  className="inline-flex items-center justify-center w-8 h-8 border border-navy/20 bg-white text-navy hover:border-navy rounded-[2px] cursor-pointer"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Concise Dynamic Theme Information Panel + Keyboard-Accessible Hotspot Directory */}
          <div
            key={activeTheme.id}
            className="flex flex-col gap-3 pt-3 border-t border-ivory-rule transition-opacity duration-300"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="type-label type-tabular text-red font-bold">
                  {activeTheme.signage.zoneLabel} / 07
                </span>
                <span aria-hidden="true" className="h-px w-5 bg-navy/25 self-center" />
                <span className="type-label text-slate-ink text-[0.6875rem]">
                  {activeTheme.demonstration.title} · {activeTheme.demonstration.duration}s sequence
                </span>
              </div>
              <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink">
                Tier: {qualityProfile.tier}
              </span>
            </div>

            <h3 className="m-0 font-display font-bold text-navy text-[clamp(1.625rem,1.2rem+1.35vw,2.375rem)] leading-[1.06] tracking-[-0.03em]">
              {activeTheme.title}
            </h3>

            <p className="type-body text-slate-ink leading-[1.65] max-w-[66ch] m-0">
              {activeTheme.description}
            </p>

            {/* Relevant Categories */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-0.5">
              {activeTheme.categories.map((cat, idx) => (
                <span key={cat} className="inline-flex items-center gap-2.5">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-orange text-xs">
                      ·
                    </span>
                  )}
                  <span className="type-label text-[0.6875rem] tracking-[0.12em] text-navy/80">
                    {cat}
                  </span>
                </span>
              ))}
            </div>

            {/* Keyboard-Accessible Component Hotspots List */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <span className="type-label text-[0.625rem] tracking-[0.14em] text-slate-ink mr-1">
                Components:
              </span>
              {activeHotspots.map((hs, idx) => {
                const active = hs.id === snapshot.selectedHotspotId;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      controller.selectHotspot(active ? null : hs.id)
                    }
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 border rounded-[2px] type-label text-[0.6875rem] cursor-pointer transition-colors',
                      'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
                      active
                        ? 'bg-navy text-ivory border-navy'
                        : 'bg-ivory/60 text-navy border-navy/15 hover:border-navy',
                    )}
                  >
                    <span className={active ? 'text-orange' : 'text-red'}>
                      {idx + 1}
                    </span>
                    <span>{hs.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[0.8125rem] text-slate-ink/85 italic m-0 pt-1">
              {demoMeta.educationalNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
