import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useImperativeHandle,
  type Ref,
  type ReactNode,
} from 'react';
import { Canvas } from '@react-three/fiber';
import { ArrowLeft, Eye, EyeOff, Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { SceneSpinner } from '@/components/utility/SceneSpinner';
import { cn } from '@/lib/cn';
import { AnnotationOverlay } from '../annotations/AnnotationOverlay';
import { AnnotationProjector } from '../annotations/AnnotationProjector';
import type { AnnotationDomRefs } from '../annotations/annotation.types';
import { ILLUSTRATION_PALETTE } from '../config/illustrationConfig';
import {
  detectIllustrationQualityTier,
  ILLUSTRATION_QUALITY_PROFILES,
} from '../config/qualityConfig';
import { createIllustrationController } from '../controller/illustrationController';
import {
  ILLUSTRATION_SCENE_LOADERS,
  preloadIllustrationScene,
} from '../controller/illustrationPreloader';
import { EngineeringEcosystem } from '../overview/EngineeringEcosystem';
import {
  OverviewAnnotationsOverlay,
  OverviewAnnotationsProjector,
  type OverviewMarkerDomRef,
} from '../overview/OverviewAnnotations';
import { OVERVIEW_CAMERA_POSES } from '../overview/config/overviewLayout';
import { OverviewFallbackSVG } from '../overview/OverviewFallbackSVG';
import { OverviewPerfGuard } from '../overview/OverviewPerfGuard';
import { BIOTECH_CAMERA_RIG } from '../scenes/biotechnology-healthcare/biotechConfig';
import { CIVIL_CAMERA_RIG } from '../scenes/civil-engineering/civilConfig';
import { COMPUTING_CAMERA_RIG } from '../scenes/computing-ai/computingConfig';
import { ELECTRONICS_CAMERA_RIG } from '../scenes/electronics-communication/electronicsConfig';
import { ENERGY_CAMERA_RIG } from '../scenes/energy-sustainability/energyConfig';
import { MECHANICAL_CAMERA_RIG } from '../scenes/mechanical-engineering/mechanicalConfig';
import { ROBOTICS_CAMERA_RIG } from '../scenes/robotics-mechatronics/roboticsConfig';
import type {
  IllustrationControllerSnapshot,
  IllustrationDefinition,
  IllustrationId,
} from '../types/illustration.types';
import { IllustrationControls } from './IllustrationControls';
import { IllustrationFallback } from './IllustrationFallback';

// Lazily load all 7 detailed individual scenes from the shared preloader registry
const ComputingAIScene = lazy(ILLUSTRATION_SCENE_LOADERS['computing-ai']);
const RoboticsMechatronicsScene = lazy(ILLUSTRATION_SCENE_LOADERS['robotics-mechatronics']);
const MechanicalEngineeringScene = lazy(ILLUSTRATION_SCENE_LOADERS['mechanical-engineering']);
const ElectronicsCommunicationScene = lazy(ILLUSTRATION_SCENE_LOADERS['electronics-communication']);
const CivilEngineeringScene = lazy(ILLUSTRATION_SCENE_LOADERS['civil-engineering']);
const BiotechnologyHealthcareScene = lazy(ILLUSTRATION_SCENE_LOADERS['biotechnology-healthcare']);
const EnergySustainabilityScene = lazy(ILLUSTRATION_SCENE_LOADERS['energy-sustainability']);

class IllustrationErrorBoundary extends Component<
  { fallback: ReactNode; onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(): void {
    this.props.onError();
  }
  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export interface EngineeringIllustrationViewerProps {
  definition: IllustrationDefinition;
  onExpand?: () => void;
  seekRef?: Ref<(seconds: number) => void>;
  viewMode?: 'overview' | 'discipline';
  hoveredDiscipline?: IllustrationId | null;
  onHoverDiscipline?: (id: IllustrationId | null) => void;
  onSelectDiscipline?: (id: IllustrationId) => void;
  onReturnOverview?: () => void;
  /** Gesture-only minimal frame: zero visible buttons/controls/captions, hold to pause, double-tap to fullscreen, single complete loop per visit/switch. */
  minimal?: boolean;
  /** Compact mobile feed card matching the ZONE header + square dark 3D viewport + top-left badge + live annotations (no playback controls or caption). */
  cardPreview?: boolean;
  className?: string;
}

/**
 * Single persistent WebGL viewport hosting BOTH:
 *  - IA-14 Connected Ecosystem Overview (default mode, ultra-light 24s continuous loop)
 *  - All seven lazily-loaded 7.000s detailed engineering demonstrations (IA-01–IA-07)
 * Preserves GR-02 paper frame, IA-13 lighting/annotations, and zero Three.js in main bundle.
 */
export function EngineeringIllustrationViewer({
  definition,
  viewMode = 'discipline',
  onExpand,
  seekRef,
  hoveredDiscipline = null,
  onHoverDiscipline,
  onSelectDiscipline,
  onReturnOverview,
  minimal = false,
  cardPreview = false,
  className,
}: EngineeringIllustrationViewerProps) {
  const prefersReducedMotion = useReducedMotion();
  const isOverview = viewMode === 'overview';
  const baseTier = useMemo(() => detectIllustrationQualityTier(), []);
  const [degradedTier, setDegradedTier] = useState<typeof baseTier | null>(null);
  const activeTier = degradedTier ?? baseTier;
  const isMobileInit = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    [],
  );
  const profile = useMemo(() => {
    const base = ILLUSTRATION_QUALITY_PROFILES[activeTier];
    if (!isMobileInit || activeTier === 'FALLBACK' || activeTier === 'LOW') {
      return base;
    }
    return {
      ...base,
      shadowMapSize: 512 as const,
      envResolution: 64 as const,
    };
  }, [activeTier, isMobileInit]);

  const controller = useMemo(
    () =>
      createIllustrationController({
        definition,
        reducedMotion: prefersReducedMotion,
      }),
    // Controller instance initialized once per viewer mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [snapshot, setSnapshot] = useState<IllustrationControllerSnapshot>(() =>
    controller.getSnapshot(),
  );
  const [contextLost, setContextLost] = useState(false);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isVisibleNow, setIsVisibleNow] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [overviewPauseOverride, setOverviewPauseOverride] = useState<boolean | null>(null);
  const [overviewWebGLReady, setOverviewWebGLReady] = useState(false);
  const [readySceneId, setReadySceneId] = useState<string | null>(null);
  const [paintedScenes, setPaintedScenes] = useState<ReadonlySet<string>>(() => new Set());
  const overviewUserPaused = overviewPauseOverride ?? prefersReducedMotion;
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [localHover, setLocalHover] = useState<IllustrationId | null>(null);

  const activeHover = hoveredDiscipline ?? localHover;
  const handleHover = useCallback(
    (id: IllustrationId | null) => {
      if (id) preloadIllustrationScene(id);
      if (onHoverDiscipline) onHoverDiscipline(id);
      else setLocalHover(id);
    },
    [onHoverDiscipline],
  );

  const viewportRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLInputElement>(null);
  const scene = useRef<{ setView: (orbit: number, zoom: number) => void; invalidate: () => void } | null>(null);
  const timeReadoutRef = useRef<HTMLSpanElement>(null);
  const annotationRefsMap = useRef<Record<string, AnnotationDomRefs>>({});
  const overviewRefsMap = useRef<Record<string, OverviewMarkerDomRef>>({});
  const prevDefIdRef = useRef(definition.id);
  const prevViewModeRef = useRef(viewMode);
  const savedTimesRef = useRef<Partial<Record<IllustrationId, number>>>({});
  const switchReqIdRef = useRef(0);
  const readyRafRef = useRef<number | null>(null);
  const recoveryAttemptsRef = useRef(0);
  const cleanupListenersRef = useRef<(() => void) | null>(null);
  const prevTickRef = useRef(0);
  const holdingRef = useRef(false);
  const lastTapRef = useRef(0);

  const isAnyFullscreen = isFullscreen || isExpandedFallback;
  const canUseWebGL = profile.tier !== 'FALLBACK' && !contextLost;
  const overviewPlaying =
    isOverview && isVisibleNow && !isTabHidden && !overviewUserPaused && canUseWebGL;
  const canvasAlwaysPlaying = isOverview ? overviewPlaying : snapshot.isPlaying;

  useEffect(() => {
    const unsub = controller.subscribe(setSnapshot);
    return () => {
      if (readyRafRef.current !== null) window.cancelAnimationFrame(readyRafRef.current);
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;
      unsub();
      controller.dispose();
    };
  }, [controller]);

  // Preserve per-discipline progress on switches so returning resumes cleanly instead of restarting from 0
  useEffect(() => {
    const defChanged = prevDefIdRef.current !== definition.id;
    const modeChanged = prevViewModeRef.current !== viewMode;
    if (!defChanged && !modeChanged) return;
    if (prevViewModeRef.current !== 'overview' && defChanged) {
      savedTimesRef.current[prevDefIdRef.current] = controller.clock.getTime();
    }
    prevDefIdRef.current = definition.id;
    prevViewModeRef.current = viewMode;
    switchReqIdRef.current += 1;
    if (readyRafRef.current !== null) {
      window.cancelAnimationFrame(readyRafRef.current);
      readyRafRef.current = null;
    }

    if (!isOverview) {
      if (canUseWebGL) preloadIllustrationScene(definition.id);
      const savedSec = savedTimesRef.current[definition.id];
      const resumeSec =
        typeof savedSec === 'number' && Number.isFinite(savedSec) ? savedSec : 0;
      prevTickRef.current = resumeSec;
      holdingRef.current = false;
      const startSec = prefersReducedMotion ? definition.staticCompletionSec : resumeSec;
      if (timelineRef.current) timelineRef.current.valueAsNumber = Math.min(startSec, definition.durationSec);
      if (timeReadoutRef.current) {
        timeReadoutRef.current.textContent =
          startSec >= definition.durationSec
            ? `${definition.durationSec.toFixed(1)}s · LIVE`
            : `${startSec.toFixed(1)} / ${definition.durationSec.toFixed(1)}s`;
      }
      controller.setActiveDefinition(definition, savedSec);
      scene.current?.setView(0, 1);
    }
  }, [canUseWebGL, controller, definition, isOverview, prefersReducedMotion, viewMode]);

  useEffect(() => {
    controller.setReducedMotion(prefersReducedMotion);
  }, [controller, prefersReducedMotion]);

  // Viewport IntersectionObserver suspension
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredViewport(true);
      setIsVisibleNow(true);
      controller.setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        if (visible) setHasEnteredViewport(true);
        setIsVisibleNow(visible);
        controller.setVisible(visible);
      },
      { rootMargin: '480px 0px 480px 0px', threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [controller]);

  // Tab visibility suspension
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncVis = () => {
      setIsTabHidden(document.hidden);
      controller.setTabHidden(document.hidden);
    };
    syncVis();
    document.addEventListener('visibilitychange', syncVis);
    return () => document.removeEventListener('visibilitychange', syncVis);
  }, [controller]);

  // Fullscreen sync
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFs = () => setIsFullscreen(document.fullscreenElement === viewportRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    if (!isExpandedFallback) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isExpandedFallback]);

  const handleToggleFullscreen = useCallback(async () => {
    if (onExpand) return onExpand();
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
      setIsExpandedFallback(true);
    }
  }, [isExpandedFallback, onExpand]);

  const handleClockTick = useCallback(
    (timeSec: number) => {
      prevTickRef.current = timeSec;
      const clampedDisplay = Math.min(timeSec, definition.durationSec);
      if (timelineRef.current) timelineRef.current.valueAsNumber = clampedDisplay;
      if (timeReadoutRef.current) {
        timeReadoutRef.current.textContent =
          timeSec >= definition.durationSec
            ? `${definition.durationSec.toFixed(1)}s · LIVE`
            : `${clampedDisplay.toFixed(1)} / ${definition.durationSec.toFixed(1)}s`;
      }
    },
    [definition.durationSec],
  );

  const handleHoldStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!minimal) return;
      if (e.pointerType === 'touch') {
        const now = Date.now();
        if (now - lastTapRef.current < 320) {
          lastTapRef.current = 0;
          void handleToggleFullscreen();
          return;
        }
        lastTapRef.current = now;
      }
      holdingRef.current = true;
      if (!isOverview) controller.pause();
    },
    [controller, handleToggleFullscreen, isOverview, minimal],
  );

  const handleHoldEnd = useCallback(() => {
    if (!minimal || !holdingRef.current) return;
    holdingRef.current = false;
    if (!isOverview && !prefersReducedMotion) {
      controller.play();
    }
  }, [controller, isOverview, minimal, prefersReducedMotion]);

  const seek = useCallback((seconds: number) => {
    controller.pause();
    controller.seek(seconds);
    handleClockTick(seconds);
    scene.current?.invalidate();
  }, [controller, handleClockTick]);

  useImperativeHandle(seekRef, () => seek, [seek]);

  const handleSceneReady = useCallback(() => {
    const req = switchReqIdRef.current;
    const activeToken = `discipline:${definition.id}`;
    controller.markReady();
    if (readyRafRef.current !== null) window.cancelAnimationFrame(readyRafRef.current);
    // Wait one compositor frame after first useFrame so the canvas has painted before fading the overlay
    readyRafRef.current = window.requestAnimationFrame(() => {
      readyRafRef.current = null;
      if (switchReqIdRef.current === req) {
        handleClockTick(controller.clock.getTime());
        setReadySceneId(activeToken);
        setPaintedScenes((prev) => {
          if (prev.has(activeToken)) return prev;
          const next = new Set(prev);
          next.add(activeToken);
          return next;
        });
      }
    });
  }, [controller, definition.id, handleClockTick]);

  const handleOverviewReady = useCallback(() => {
    setOverviewWebGLReady(true);
    setReadySceneId('overview');
  }, []);

  const handleFallbackError = useCallback(() => {
    setContextLost(true);
    controller.markFallback('Schematic engineering illustration active');
  }, [controller]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'SUMMARY'].includes(target.tagName)) return;
      if (e.key === ' ') {
        e.preventDefault();
        if (isOverview) setOverviewPauseOverride((p) => !(p ?? prefersReducedMotion));
        else controller.togglePlayPause();
      } else if ((e.key === 'r' || e.key === 'R') && !isOverview) {
        e.preventDefault();
        controller.replay();
        handleClockTick(0);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void handleToggleFullscreen();
      } else if (e.key === 'Escape' && isExpandedFallback) {
        setIsExpandedFallback(false);
      }
    },
    [controller, handleClockTick, handleToggleFullscreen, isExpandedFallback, isOverview, prefersReducedMotion],
  );

  const initialPose = useMemo(() => {
    if (isOverview) {
      return typeof window !== 'undefined' && window.innerWidth < 640
        ? OVERVIEW_CAMERA_POSES.mobile
        : OVERVIEW_CAMERA_POSES.desktop;
    }
    const rig =
      definition.id === 'robotics-mechatronics'
        ? ROBOTICS_CAMERA_RIG
        : definition.id === 'mechanical-engineering'
          ? MECHANICAL_CAMERA_RIG
          : definition.id === 'electronics-communication'
            ? ELECTRONICS_CAMERA_RIG
            : definition.id === 'civil-engineering'
              ? CIVIL_CAMERA_RIG
              : definition.id === 'biotechnology-healthcare'
                ? BIOTECH_CAMERA_RIG
                : definition.id === 'energy-sustainability'
                  ? ENERGY_CAMERA_RIG
                  : COMPUTING_CAMERA_RIG;
    return typeof window !== 'undefined' && window.innerWidth < 768
      ? rig.mobile
      : rig.desktop;
  }, [definition.id, isOverview]);

  const fallbackEl = isOverview ? (
    <OverviewFallbackSVG
      mode={canUseWebGL && !hasEnteredViewport ? 'loading' : 'static'}
      onSelectDiscipline={onSelectDiscipline}
    />
  ) : (
    <IllustrationFallback
      definition={definition}
      mode={canUseWebGL && !snapshot.isReady ? 'loading' : 'static'}
    />
  );

  return (
    <figure
      className={cn(
        'm-0 flex flex-col',
        !minimal && 'bg-white border border-navy/10 rounded-[var(--radius-xl)] p-3 sm:p-4',
        className,
      )}
      style={minimal ? undefined : { boxShadow: 'var(--shadow-soft)' }}
      onKeyDown={handleKeyDown}
    >
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {isOverview
          ? 'Connected ecosystem overview active showing all seven engineering disciplines.'
          : snapshot.statusAnnouncement}
      </span>

      {!minimal && !onExpand && (
        <div className="flex items-center justify-between gap-3 pb-2.5 mb-3 border-b border-[#E4E0D8] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span aria-hidden="true" className="block w-1.5 h-4 bg-orange shrink-0" />
            <span className="font-sans font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-navy truncate">
              {isOverview ? 'ALL 07 / CONNECTED ECOSYSTEM' : `${definition.zoneCode} / ${definition.title}`}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!minimal && !isOverview && onReturnOverview && (
              <button
                type="button"
                onClick={onReturnOverview}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[44px] sm:min-h-[30px] rounded-[2px] border border-navy/25 bg-ivory text-navy hover:bg-orange hover:border-navy font-sans font-semibold uppercase text-[0.625rem] tracking-[0.08em] cursor-pointer transition-colors"
              >
                <ArrowLeft size={12} aria-hidden="true" />
                <span>Explore All Disciplines</span>
              </button>
            )}
            <span className="hidden sm:inline font-sans font-medium uppercase text-[0.625rem] sm:text-[0.6875rem] tracking-[0.12em] text-[#59626E]">
              {isOverview ? 'ENGINEERING OVERVIEW' : `${definition.durationSec.toFixed(0)}S + LIVE LOOP`}
            </span>
          </div>
        </div>
      )}

      {/* Isolated Studio Visualization Panel (hold to pause, double-tap/click to fullscreen in minimal mode) */}
      <div
        ref={viewportRef}
        tabIndex={minimal && canUseWebGL ? 0 : undefined}
        role="group"
        aria-label={definition.title}
        aria-keyshortcuts="Space R F"
        onPointerDown={handleHoldStart}
        onPointerUp={handleHoldEnd}
        onPointerLeave={handleHoldEnd}
        onPointerCancel={handleHoldEnd}
        onDoubleClick={() => {
          if (minimal) void handleToggleFullscreen();
        }}
        className={cn(
          'overflow-hidden touch-pan-y touch-pinch-zoom',
          !isAnyFullscreen && 'relative w-full',
          !minimal && !cardPreview && 'aspect-square sm:aspect-[16/10] sm:min-h-[300px] max-h-[540px] rounded-[var(--radius-lg)] border border-navy/10',
          !minimal && !isOverview && !cardPreview && 'aspect-[4/3] min-h-[250px]',
          cardPreview && 'aspect-square rounded-[var(--radius-lg)] border border-navy/10',
          minimal && 'flex-1 min-h-0 cursor-pointer select-none',
          isAnyFullscreen &&
            'fixed inset-0 z-[var(--z-menu)] h-[100dvh] w-screen max-h-none aspect-auto rounded-none border-0 p-[env(safe-area-inset-top)_env(safe-area-inset-right)_env(safe-area-inset-bottom)_env(safe-area-inset-left)]',
        )}
        style={{ backgroundColor: ILLUSTRATION_PALETTE.bgOuter }}
      >
        <div className="w-full h-full">
          {canUseWebGL && hasEnteredViewport ? (
            <IllustrationErrorBoundary fallback={fallbackEl} onError={handleFallbackError}>
              <Canvas
                frameloop={canvasAlwaysPlaying ? 'always' : 'demand'}
                dpr={[profile.dpr[0], Math.min(profile.dpr[1], 1.5)]}
                shadows={profile.enableShadows ? 'percentage' : false}
                role="img"
                aria-label={
                  isOverview
                    ? 'Interactive miniature isometric engineering ecosystem showing rotating wind turbine, cable-stayed bridge with moving vehicle, communication tower emitting signals, working cutaway engine, active central processor, robotic pick-and-place arm, and rotating DNA double helix.'
                    : definition.accessibilityDescription
                }
                camera={{
                  position: [
                    initialPose.position[0],
                    initialPose.position[1],
                    initialPose.position[2],
                  ],
                  fov: initialPose.fov,
                  near: 0.1,
                  far: 80,
                }}
                gl={{
                  antialias: true,
                  alpha: false,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.08,
                }}
                onCreated={({ gl, camera, invalidate }) => {
                  scene.current = {
                    invalidate,
                    setView(orbit, zoom) {
                      if (!(camera instanceof THREE.PerspectiveCamera)) return;
                      camera.userData.orbitDegrees = orbit;
                      camera.zoom = zoom;
                      camera.updateProjectionMatrix();
                      invalidate();
                    },
                  };
                  cleanupListenersRef.current?.();
                  const dom = gl.domElement;
                  const onLost = (e: Event) => {
                    e.preventDefault();
                    handleFallbackError();
                  };
                  const onRestored = () => {
                    if (recoveryAttemptsRef.current >= 3) return;
                    recoveryAttemptsRef.current += 1;
                    setContextLost(false);
                    controller.markReady();
                  };
                  dom.addEventListener('webglcontextlost', onLost);
                  dom.addEventListener('webglcontextrestored', onRestored);
                  cleanupListenersRef.current = () => {
                    dom.removeEventListener('webglcontextlost', onLost);
                    dom.removeEventListener('webglcontextrestored', onRestored);
                  };
                }}
                style={{ width: '100%', height: '100%', display: 'block' }}
              >
                {isOverview ? (
                  <>
                    <EngineeringEcosystem
                      profile={profile}
                      isPlaying={overviewPlaying}
                      reducedMotion={prefersReducedMotion}
                      hoveredDiscipline={activeHover}
                      onHoverDiscipline={handleHover}
                      onSelectDiscipline={(id) => onSelectDiscipline?.(id)}
                      onReady={handleOverviewReady}
                    />
                    <OverviewAnnotationsProjector
                      enabled={showLabels}
                      hoveredDiscipline={activeHover}
                      refsMapRef={overviewRefsMap}
                    />
                    <OverviewPerfGuard
                      active={overviewPlaying}
                      currentTier={activeTier}
                      onDegrade={setDegradedTier}
                    />
                  </>
                ) : (
                  <Suspense fallback={null}>
                    {definition.id === 'computing-ai' && (
                      <ComputingAIScene
                        key="computing-ai"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    {definition.id === 'robotics-mechatronics' && (
                      <RoboticsMechatronicsScene
                        key="robotics-mechatronics"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    {definition.id === 'mechanical-engineering' && (
                      <MechanicalEngineeringScene
                        key="mechanical-engineering"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    {definition.id === 'electronics-communication' && (
                      <ElectronicsCommunicationScene
                        key="electronics-communication"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    {definition.id === 'civil-engineering' && (
                      <CivilEngineeringScene
                        key="civil-engineering"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    {definition.id === 'biotechnology-healthcare' && (
                      <BiotechnologyHealthcareScene
                        key="biotechnology-healthcare"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    {definition.id === 'energy-sustainability' && (
                      <EnergySustainabilityScene
                        key="energy-sustainability"
                        profile={profile}
                        controller={controller}
                        isPlaying={snapshot.isPlaying}
                        onSceneReady={handleSceneReady}
                        onClockTick={handleClockTick}
                      />
                    )}
                    <AnnotationProjector
                      illustrationId={definition.id}
                      controller={controller}
                      enabled={showLabels}
                      refsMapRef={annotationRefsMap}
                    />
                  </Suspense>
                )}
              </Canvas>
            </IllustrationErrorBoundary>
          ) : (
            fallbackEl
          )}
        </div>

        {/* Discipline-matched loading glyph shown until WebGL paints its first frame */}
        {isOverview && canUseWebGL && (
          <div
            className={cn(
              'pointer-events-none absolute inset-0 z-[5] transition-opacity duration-200 ease-out',
              overviewWebGLReady && hasEnteredViewport ? 'opacity-0' : 'opacity-100',
            )}
          >
            <SceneSpinner discipline="ecosystem" label="Loading connected ecosystem animation" />
          </div>
        )}

        {/* Show discipline glyph on first uncached paint; keep brief studio mask on already-painted switches */}
        {!isOverview && canUseWebGL && (
          <div
            className={cn(
              'pointer-events-none absolute inset-0 z-[5] transition-opacity duration-150 ease-out',
              readySceneId === `discipline:${definition.id}` && hasEnteredViewport
                ? 'opacity-0'
                : 'opacity-100',
            )}
            style={
              paintedScenes.has(`discipline:${definition.id}`)
                ? {
                    background:
                      'radial-gradient(ellipse at 34% 26%, #203451 0%, #14223B 54%, #101B35 100%)',
                  }
                : undefined
            }
          >
            {!paintedScenes.has(`discipline:${definition.id}`) && (
              <SceneSpinner
                discipline={definition.id}
                label={`Loading ${definition.title} animation`}
              />
            )}
          </div>
        )}

        {/* Synchronized markers / annotations overlay */}
        {isOverview ? (
          <OverviewAnnotationsOverlay
            enabled={showLabels && canUseWebGL && hasEnteredViewport}
            hoveredDiscipline={activeHover}
            onHoverDiscipline={handleHover}
            onSelectDiscipline={(id) => onSelectDiscipline?.(id)}
            refsMapRef={overviewRefsMap}
          />
        ) : (
          <AnnotationOverlay
            illustrationId={definition.id}
            enabled={showLabels && canUseWebGL && hasEnteredViewport}
            refsMapRef={annotationRefsMap}
          />
        )}

        {!minimal && !onExpand && (
          <div className="pointer-events-none absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-10 flex flex-col gap-0.5 px-2.5 py-1.5 bg-[#101827]/72 border border-[#F7F4EC]/16 rounded-[2px] backdrop-blur-sm">
            <span className="font-sans font-semibold uppercase text-[0.625rem] tracking-[0.14em] text-[#FF8500]">
              {isOverview ? 'Seven Disciplines' : definition.title}
            </span>
            <span className="font-sans font-medium text-[0.75rem] text-[#F7F4EC]/92 leading-tight">
              {isOverview ? 'One Connected Ecosystem' : definition.subtitle}
            </span>
          </div>
        )}

        {isAnyFullscreen && (
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="absolute top-3.5 right-3.5 z-20 px-3 py-1.5 bg-[#101827]/85 text-[#F7F4EC] border border-[#F7F4EC]/25 rounded-[2px] font-sans font-semibold text-[0.6875rem] uppercase tracking-[0.12em] cursor-pointer"
          >
            Exit Fullscreen
          </button>
        )}
      </div>

      {/* Minimal playback bar & caption (omitted in minimal and cardPreview modes) */}
      {!minimal && !cardPreview && (isOverview ? (
        <div
          role="group"
          aria-label="Ecosystem overview playback controls"
          className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 pt-2.5"
        >
          <button
            type="button"
            disabled={!canUseWebGL}
            onClick={() => setOverviewPauseOverride((p) => !(p ?? prefersReducedMotion))}
            aria-label={overviewPlaying ? 'Pause ecosystem animation' : 'Play ecosystem animation'}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 rounded-[2px] border font-sans font-semibold text-[0.75rem] tracking-[0.04em] cursor-pointer transition-colors shrink-0',
              'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
              !canUseWebGL
                ? 'opacity-45 cursor-not-allowed border-navy/15 bg-ivory text-navy'
                : 'bg-navy text-ivory border-navy hover:bg-orange hover:text-navy hover:border-navy',
            )}
          >
            {overviewPlaying ? (
              <Pause size={13} aria-hidden="true" />
            ) : (
              <Play size={13} aria-hidden="true" />
            )}
            <span>{overviewPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <span className="flex-1 min-w-[120px] font-sans text-[0.75rem] text-[#59626E] truncate px-1">
            Hover or click any module (01–07) to open its 7s showcase.
          </span>

          <button
            type="button"
            disabled={!canUseWebGL}
            onClick={() => setShowLabels((v) => !v)}
            aria-pressed={showLabels}
            aria-label={showLabels ? 'Hide discipline markers' : 'Show discipline markers'}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-0 sm:px-2.5 rounded-[2px] border font-sans font-medium text-[0.75rem] cursor-pointer transition-colors shrink-0',
              'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
              !canUseWebGL
                ? 'opacity-45 cursor-not-allowed border-navy/15 bg-ivory text-navy'
                : showLabels
                  ? 'border-navy/35 bg-navy/[0.06] text-navy hover:border-navy hover:bg-ivory'
                  : 'border-navy/20 bg-white text-[#59626E] hover:border-navy hover:text-navy hover:bg-ivory',
            )}
          >
            {showLabels ? <Eye size={13} aria-hidden="true" /> : <EyeOff size={13} aria-hidden="true" />}
            <span className="hidden sm:inline">Labels</span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            aria-label={isAnyFullscreen ? 'Exit fullscreen view' : 'Open fullscreen view'}
            title={isAnyFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen (F)'}
            className="inline-flex items-center justify-center min-h-[44px] w-[44px] sm:min-h-[38px] sm:w-[38px] rounded-[2px] border border-navy/20 bg-white text-navy cursor-pointer transition-colors shrink-0 hover:border-navy hover:bg-ivory focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
          >
            {isAnyFullscreen ? (
              <Minimize2 size={14} aria-hidden="true" />
            ) : (
              <Maximize2 size={14} aria-hidden="true" />
            )}
          </button>
        </div>
      ) : (
        canUseWebGL && <IllustrationControls
          key={definition.id}
          isPlaying={snapshot.isPlaying}
          durationSec={definition.durationSec}
          stageLabel={snapshot.stageLabel}
          timelineRef={timelineRef}
          timeReadoutRef={timeReadoutRef}
          onTogglePlayPause={() => controller.togglePlayPause()}
          onReplay={() => {
            controller.replay();
            handleClockTick(0);
          }}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((v) => !v)}
          onSeek={seek}
          onSpeed={rate => controller.clock.setRate(rate)}
          onCamera={(orbit, zoom) => scene.current?.setView(orbit, zoom)}
        />
      ))}

      {!minimal && !cardPreview && (
        <figcaption className="mt-auto pt-2.5 border-t border-[#ECE9E2] font-sans text-[0.75rem] leading-[1.5] text-[#59626E]">
          {isOverview
            ? 'Conceptual interdisciplinary visualization — all seven engineering disciplines connected around a central computing hub on a continuous 24-second cycle.'
            : definition.caption}
        </figcaption>
      )}
    </figure>
  );
}

export default EngineeringIllustrationViewer;
