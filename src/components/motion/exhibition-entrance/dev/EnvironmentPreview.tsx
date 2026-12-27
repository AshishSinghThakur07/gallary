import { useCallback, useRef, useState } from 'react';
import { SITE_BRAND } from '@/config/navigation';
import type { BrandingRevealState } from '../animation/brandingTimeline';
import type {
  ExperienceMode,
  MasterEntranceController,
} from '../animation/masterEntranceTimeline';
import type { CameraShotId } from '../config/cameraPaths';
import { ENTRANCE_CONFIG } from '../config/entranceConfig';
import { ENTRANCE_POLICY } from '../config/entrancePolicy';
import { RESPONSIVE_TEST_VIEWPORTS } from '../config/responsiveConfig';
import { MASTER_TIMELINE_CONFIG, type MasterStageName } from '../config/timelineConfig';
import { TRANSITION_CONFIG } from '../config/transitionConfig';
import type { RoboticAssemblyState } from '../config/roboticsConfig';
import { ExhibitionCanvas } from '../ExhibitionCanvas';
import type { SVGEntranceController } from '../fallback/animation/svgEntranceTimeline';
import type { SvgEntranceStage } from '../fallback/config/svgSceneConfig';
import { ExhibitionEntranceSVG } from '../fallback/ExhibitionEntranceSVG';
import { StaticEntrance } from '../fallback/StaticEntrance';
import { useHomepageReadiness } from '../hooks/useHomepageReadiness';
import { useResponsiveScene } from '../hooks/useResponsiveScene';
import type { SceneReadinessSnapshot } from '../hooks/useSceneReadiness';
import type { RendererStatsSnapshot } from '../scene/DevRendererStats';
import {
  clearEntranceSession,
  isSessionStorageDegraded,
  readEntranceSession,
} from '../utils/sessionStorageUtils';
import type { CameraHandoffHandle } from '../scene/camera/CinematicCameraRig';
import {
  EntranceTransition,
  type TransitionHandoffHandle,
} from '../transition/EntranceTransition';
import type { RenderingQualityTier } from '../types/entrance.types';
import type {
  BrandingExitRefs,
  TransitionCompletionReason,
  TransitionPhase,
} from '../types/transition.types';
import {
  EntranceBranding,
  type BrandingHandoffHandle,
} from '../ui/EntranceBranding';
import { cn } from '@/lib/cn';

const SELECTABLE_TIERS: readonly RenderingQualityTier[] = ['HIGH', 'BALANCED', 'LOW'];
const STAGE_JUMPS: ReadonlyArray<Exclude<MasterStageName, 'IDLE' | 'COMPLETED'>> = [
  'BLUEPRINT',
  'PLATFORM',
  'STALLS',
  'EXHIBITS',
  'ROBOTICS',
  'LIGHTING',
  'BRANDING',
  'TRANSITION',
];

/**
 * Isolated development-only Master Timeline Inspector covering AN-03 → AN-13:
 * Play, Pause, Resume, Reset, Complete, Scrubbing, Named Stage Jumps,
 * Branding Reveal, Seamless Sliding-Gateway Homepage Transition, Skip,
 * Simulated Failure, and Reduced Motion preview. Never renders in production.
 */
export function EnvironmentPreview() {
  const [tier, setTier] = useState<RenderingQualityTier>('HIGH');
  const [enableOrbit, setEnableOrbit] = useState(false);
  const [showPivots, setShowPivots] = useState(false);
  const [useCinematicCamera, setUseCinematicCamera] = useState(true);
  const [showCameraPath, setShowCameraPath] = useState(false);
  const [showBranding, setShowBranding] = useState(true);
  const [showTransition, setShowTransition] = useState(true);
  const [showTagline, setShowTagline] = useState(false);
  const [forceReducedMotion, setForceReducedMotion] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [useCinematicLighting, setUseCinematicLighting] = useState(true);
  const [stage, setStage] = useState<MasterStageName>('IDLE');
  const [robotState, setRobotState] = useState<RoboticAssemblyState>('READY');
  const [brandingState, setBrandingState] = useState<BrandingRevealState>('HIDDEN');
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('IDLE');
  const [canvasConcealed, setCanvasConcealed] = useState(false);
  const [completionReason, setCompletionReason] = useState<TransitionCompletionReason | null>(null);
  const [scrubValue, setScrubValue] = useState(0);
  const [readiness, setReadiness] = useState<SceneReadinessSnapshot | null>(null);
  const [devStats, setDevStats] = useState<RendererStatsSnapshot | null>(null);
  const [viewportPresetId, setViewportPresetId] = useState<string>('live');
  const [previewMode, setPreviewMode] = useState<'3D' | 'SVG' | 'STATIC'>('3D');
  const [experienceMode, setExperienceMode] = useState<ExperienceMode>('cinematic10s');
  const [svgStage, setSvgStage] = useState<SvgEntranceStage>('IDLE');
  const [sessionText, setSessionText] = useState<string>(() => {
    const rec = readEntranceSession();
    return rec ? `${rec.outcome} (v${rec.version})` : 'EMPTY';
  });
  const [brandingSlot, setBrandingSlot] = useState<gsap.core.Timeline | null>(null);
  const [brandingRefs, setBrandingRefs] = useState<BrandingExitRefs | null>(null);
  const [transitionSlot, setTransitionSlot] = useState<gsap.core.Timeline | null>(null);

  const selectedViewport =
    RESPONSIVE_TEST_VIEWPORTS.find((preset) => preset.id === viewportPresetId) ?? null;
  const responsive = useResponsiveScene({
    tierOverride: tier,
    viewportOverride: selectedViewport
      ? { width: selectedViewport.width, height: selectedViewport.height }
      : null,
  });
  const homepageReadiness = useHomepageReadiness(import.meta.env.DEV);

  const masterRef = useRef<MasterEntranceController | null>(null);
  const svgCtrlRef = useRef<SVGEntranceController | null>(null);
  const cameraRef = useRef<CameraHandoffHandle | null>(null);
  const brandingRef = useRef<BrandingHandoffHandle | null>(null);
  const transitionRef = useRef<TransitionHandoffHandle | null>(null);

  const handleMasterReady = useCallback((controller: MasterEntranceController) => {
    masterRef.current = controller;
  }, []);
  const handleCameraReady = useCallback((handle: CameraHandoffHandle) => {
    cameraRef.current = handle;
  }, []);
  const handleBrandingReady = useCallback((handle: BrandingHandoffHandle | null) => {
    brandingRef.current = handle;
    setBrandingSlot(handle?.timeline ?? null);
    setBrandingRefs(
      handle
        ? {
            root: handle.rootRef.current,
            wordmark: handle.wordmarkRef.current,
            accent: handle.accentRef.current,
          }
        : null,
    );
  }, []);
  const handleTransitionReady = useCallback((handle: TransitionHandoffHandle | null) => {
    transitionRef.current = handle;
    setTransitionSlot(handle?.timeline ?? null);
  }, []);
  const handleSvgControllerReady = useCallback((ctrl: SVGEntranceController | null) => {
    svgCtrlRef.current = ctrl;
  }, []);

  if (!import.meta.env.DEV) return null;

  const profile = ENTRANCE_CONFIG.qualityProfiles[tier];
  const activeScale = slowMode ? MASTER_TIMELINE_CONFIG.devSlowTimeScale : 1;

  const handleSkipOrFail = (reason: TransitionCompletionReason) => {
    masterRef.current?.cancel();
    cameraRef.current?.completeImmediately();
    brandingRef.current?.reset();
    transitionRef.current?.completeImmediately();
    setCanvasConcealed(true);
    setTransitionPhase('SETTLED');
    setStage('COMPLETED');
    setCompletionReason(reason);
    setScrubValue(100);
  };

  return (
    <div className="mt-12 pt-10 border-t border-ivory-rule flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="type-label text-red">DEV ONLY — AN-03 → AN-15 Master Inspector</span>
          <h3 className="m-0 font-display font-semibold text-navy text-[1.25rem]">
            3D Exhibition · SVG Fallback · Static Mode
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['3D', 'SVG', 'STATIC'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setPreviewMode(mode);
                setCompletionReason(null);
                setCanvasConcealed(false);
                setScrubValue(0);
              }}
              className={cn(
                'px-3 py-1.5 type-label border rounded-none cursor-pointer transition-colors',
                previewMode === mode
                  ? 'bg-navy text-ivory border-navy'
                  : 'bg-transparent text-navy border-navy/25 hover:border-navy',
              )}
            >
              {mode}
            </button>
          ))}
          <span className="h-4 w-px bg-ivory-rule mx-1" aria-hidden="true" />
          {previewMode === '3D' && (
            <>
              {(['cinematic10s', 'construction'] as const).map((exp) => (
                <button
                  key={exp}
                  type="button"
                  onClick={() => {
                    setExperienceMode(exp);
                    setCompletionReason(null);
                    setCanvasConcealed(false);
                    setScrubValue(0);
                  }}
                  className={cn(
                    'px-2.5 py-1.5 type-label border rounded-none cursor-pointer transition-colors',
                    experienceMode === exp
                      ? 'bg-orange text-navy border-navy'
                      : 'bg-transparent text-navy border-navy/25 hover:border-navy',
                  )}
                >
                  {exp === 'cinematic10s' ? '10s Persp' : 'Build Iso'}
                </button>
              ))}
              <span className="h-4 w-px bg-ivory-rule mx-1" aria-hidden="true" />
            </>
          )}
          {SELECTABLE_TIERS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setTier(option)}
              className={cn(
                'px-3 py-1.5 type-label border rounded-none cursor-pointer transition-colors',
                tier === option
                  ? 'bg-orange text-navy border-navy'
                  : 'bg-transparent text-navy border-navy/25 hover:border-navy',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Master Playback Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setCompletionReason(null);
            setCanvasConcealed(false);
            if (previewMode === 'SVG') {
              svgCtrlRef.current?.play(activeScale);
            } else {
              masterRef.current?.play(activeScale);
            }
          }}
          className="px-3.5 py-1.5 type-label bg-navy text-ivory border border-navy rounded-none cursor-pointer hover:bg-orange hover:text-navy transition-colors"
        >
          {previewMode === 'SVG' ? 'Play SVG' : 'Play Master'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (previewMode === 'SVG') svgCtrlRef.current?.pause();
            else masterRef.current?.pause();
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-navy/30 rounded-none cursor-pointer hover:border-navy"
        >
          Pause
        </button>
        <button
          type="button"
          onClick={() => {
            if (previewMode === 'SVG') svgCtrlRef.current?.resume();
            else masterRef.current?.resume();
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-navy/30 rounded-none cursor-pointer hover:border-navy"
        >
          Resume
        </button>
        <button
          type="button"
          onClick={() => {
            if (previewMode === 'SVG') {
              svgCtrlRef.current?.completeImmediately();
            } else {
              masterRef.current?.completeImmediately();
            }
            setCompletionReason(forceReducedMotion ? 'reduced-motion' : 'normal');
            setScrubValue(100);
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-navy/30 rounded-none cursor-pointer hover:border-navy"
        >
          Complete All
        </button>
        <button
          type="button"
          onClick={() => {
            setCompletionReason(null);
            setCanvasConcealed(false);
            if (previewMode === 'SVG') svgCtrlRef.current?.reset();
            else masterRef.current?.reset();
            setScrubValue(0);
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-navy/30 rounded-none cursor-pointer hover:border-navy"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => {
            if (!showBranding) setShowBranding(true);
            setCompletionReason(null);
            setCanvasConcealed(false);
            masterRef.current?.seek(0.74);
            setScrubValue(74);
            masterRef.current?.timeline
              .timeScale(activeScale)
              .play(MASTER_TIMELINE_CONFIG.slots.branding.start);
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-orange rounded-none cursor-pointer hover:bg-orange hover:text-navy transition-colors"
        >
          Replay Brand
        </button>
        <button
          type="button"
          onClick={() => {
            if (!showTransition) setShowTransition(true);
            setCompletionReason(null);
            setCanvasConcealed(false);
            masterRef.current?.seek(0.87);
            setScrubValue(87);
            masterRef.current?.timeline
              .timeScale(activeScale)
              .play(MASTER_TIMELINE_CONFIG.slots.transition.start);
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-orange rounded-none cursor-pointer hover:bg-orange hover:text-navy transition-colors"
        >
          Replay Transition
        </button>
        <button
          type="button"
          onClick={() => handleSkipOrFail('skipped')}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-navy/30 rounded-none cursor-pointer hover:border-red hover:text-red"
        >
          Skip Early
        </button>
        <button
          type="button"
          onClick={() => handleSkipOrFail('rendering-failure')}
          className="px-3 py-1.5 type-label bg-transparent text-red border border-red/40 rounded-none cursor-pointer hover:bg-red hover:text-ivory transition-colors"
        >
          Sim Failure
        </button>
        <button
          type="button"
          onClick={() => {
            setShowBranding(true);
            setCompletionReason(null);
            setCanvasConcealed(false);
            masterRef.current?.seek(0.87);
            setScrubValue(87);
            cameraRef.current?.applyShot('heroReveal');
            brandingRef.current?.completeImmediately();
          }}
          className="px-3 py-1.5 type-label bg-transparent text-navy border border-navy/30 rounded-none cursor-pointer hover:border-navy"
        >
          Hero + Brand
        </button>
        <label className="inline-flex items-center gap-2 ml-2 cursor-pointer type-label text-navy">
          <input
            type="checkbox"
            className="editorial-checkbox"
            checked={slowMode}
            onChange={(e) => setSlowMode(e.target.checked)}
          />
          <span>Slow (0.25×)</span>
        </label>
      </div>

      {/* Scrub-Safe Progress Slider + Named Stage Jumps */}
      <div className="flex flex-col gap-3 p-4 border border-ivory-rule bg-white">
        <div className="flex items-center gap-4">
          <label htmlFor="master-scrub" className="type-label text-slate-ink shrink-0">
            Timeline
          </label>
          <input
            id="master-scrub"
            type="range"
            min={0}
            max={100}
            value={scrubValue}
            onChange={(e) => {
              const pct = Number(e.target.value);
              setScrubValue(pct);
              if (previewMode === 'SVG') svgCtrlRef.current?.seek(pct / 100);
              else masterRef.current?.seek(pct / 100);
            }}
            className="flex-1 accent-[#FF8500] cursor-pointer"
          />
          <span className="type-label type-tabular text-navy w-10 text-right">
            {scrubValue}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="type-label text-slate-ink mr-1">Jump:</span>
          {STAGE_JUMPS.map((jump) => (
            <button
              key={jump}
              type="button"
              onClick={() => {
                setCompletionReason(null);
                masterRef.current?.jumpToStage(jump);
              }}
              className={cn(
                'px-2.5 py-1 type-label text-[0.625rem] border rounded-none cursor-pointer transition-colors',
                stage === jump
                  ? 'bg-navy text-ivory border-navy'
                  : 'bg-transparent text-navy border-navy/20 hover:border-orange',
              )}
            >
              {jump}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="type-label text-slate-ink mr-1">Camera:</span>
          {(
            [
              ['establishing', 'Establishing'],
              ['construction', 'Build'],
              ['roboticFocus', 'Robot'],
              ['heroReveal', 'Hero'],
              ['entranceApproach', 'Entrance'],
            ] as ReadonlyArray<[CameraShotId, string]>
          ).map(([shotId, label]) => (
            <button
              key={shotId}
              type="button"
              onClick={() => {
                setCanvasConcealed(false);
                cameraRef.current?.applyShot(shotId);
              }}
              className="px-2.5 py-1 type-label text-[0.625rem] border border-navy/20 bg-transparent text-navy rounded-none cursor-pointer hover:border-orange"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="type-label text-slate-ink mr-1">Viewport:</span>
          <button
            type="button"
            onClick={() => setViewportPresetId('live')}
            className={cn(
              'px-2 py-1 type-label text-[0.625rem] border rounded-none cursor-pointer transition-colors',
              viewportPresetId === 'live'
                ? 'bg-orange text-navy border-navy'
                : 'bg-transparent text-navy border-navy/20 hover:border-orange',
            )}
          >
            Live
          </button>
          {RESPONSIVE_TEST_VIEWPORTS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setViewportPresetId(preset.id)}
              className={cn(
                'px-2 py-1 type-label text-[0.625rem] border rounded-none cursor-pointer transition-colors',
                viewportPresetId === preset.id
                  ? 'bg-orange text-navy border-navy'
                  : 'bg-transparent text-navy border-navy/20 hover:border-orange',
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-ivory-rule type-label text-[0.625rem] text-slate-ink">
          <span>
            VP: <strong className="text-navy">{responsive.viewport.width}×{responsive.viewport.height}</strong>
          </span>
          <span>
            Profile: <strong className="text-navy">{responsive.cameraFit.profileId}</strong>
          </span>
          <span>
            Zoom: <strong className="text-navy">{responsive.cameraFit.zoom}</strong>
          </span>
          <span>
            Clamped DPR: <strong className="text-navy">{responsive.adaptiveDpr}</strong>
          </span>
          <span>
            Bounds: <strong className="text-navy">{responsive.bounds.completed.width}×{responsive.bounds.completed.height}×{responsive.bounds.completed.depth}</strong>
          </span>
          <span>
            Fallback: <strong className="text-navy">{responsive.fallback.shouldUseFallback ? `${responsive.fallback.fallbackTier} (${responsive.fallback.reason})` : 'WebGL OK'}</strong>
          </span>
          <span>
            Session: <strong className="text-navy">{sessionText}{isSessionStorageDegraded() ? ' (MEM)' : ''}</strong>
          </span>
          <span>
            Budget: <strong className="text-navy">{ENTRANCE_POLICY.initTimeoutMs}ms init / {ENTRANCE_POLICY.totalDeadlineMs}ms max</strong>
          </span>
          {previewMode === '3D' && devStats && (
            <span>
              GL Info: <strong className="text-navy">{devStats.calls} calls · {devStats.triangles} tris · {devStats.geometries} geo · {devStats.textures} tex</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-ivory-rule">
          <span className="type-label text-slate-ink mr-1">AN-16 Session:</span>
          <button
            type="button"
            onClick={() => {
              clearEntranceSession();
              setSessionText('EMPTY');
            }}
            className="px-2.5 py-1 type-label text-[0.625rem] border border-navy/25 bg-transparent text-navy rounded-none cursor-pointer hover:border-orange"
          >
            Reset Session
          </button>
          <button
            type="button"
            onClick={() => {
              const rec = readEntranceSession();
              setSessionText(rec ? `${rec.outcome} (v${rec.version})` : 'EMPTY');
            }}
            className="px-2.5 py-1 type-label text-[0.625rem] border border-navy/25 bg-transparent text-navy rounded-none cursor-pointer hover:border-orange"
          >
            Refresh Marker
          </button>
          <button
            type="button"
            onClick={() => handleSkipOrFail('readiness-timeout')}
            className="px-2.5 py-1 type-label text-[0.625rem] border border-red/35 bg-transparent text-red rounded-none cursor-pointer hover:bg-red hover:text-ivory"
          >
            Sim Deadline
          </button>
        </div>
      </div>

      {/* Responsive isolated transition stage (matches selected test aspect ratio) */}
      <div className="w-full flex justify-center bg-ivory-subtle/60 border border-ivory-rule p-2 sm:p-4">
      <div
        className={cn(
          'relative w-full border border-navy/25 overflow-hidden',
          !selectedViewport && 'aspect-[4/3] sm:aspect-[16/9]',
        )}
        style={{
          backgroundColor: TRANSITION_CONFIG.colors.homepageSurface,
          ...(selectedViewport
            ? {
                aspectRatio: `${selectedViewport.width} / ${selectedViewport.height}`,
                maxWidth:
                  selectedViewport.height > selectedViewport.width
                    ? '420px'
                    : '100%',
                maxHeight: '560px',
              }
            : undefined),
        }}
      >
        {/* DEV-ONLY Warm Ivory reveal surface proxy (zero duplicate FoundationHomePage) */}
        <div
          data-surface="ivory"
          className="absolute inset-0 bg-ivory surface-paper flex flex-col items-center justify-center p-6 text-center gap-3 select-none"
        >
          <span className="type-label text-orange tracking-[0.18em]">
            HOMEPAGE REVEAL SURFACE · DEV PROXY
          </span>
          <p className="m-0 font-display font-bold uppercase text-navy tracking-[-0.03em] text-[clamp(1.25rem,2.8vw,2.25rem)] leading-tight">
            {SITE_BRAND.fullName}
          </p>
          <span className="type-caption text-slate-ink max-w-md">
            Warm Ivory (#F7F4EC) matches HeroSection directly. In AN-19, the live
            FoundationHomePage renders directly beneath the transition layer.
          </span>
        </div>

        {/* Mode-switched renderer stage: 3D (WebGL) | SVG (Zero-WebGL) | STATIC */}
        {previewMode === '3D' && (
          <>
            <div
              className={cn(
                'absolute inset-0 transition-none',
                canvasConcealed && showTransition ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100',
              )}
              style={{ zIndex: TRANSITION_CONFIG.layers.canvas }}
            >
              <ExhibitionCanvas
                profile={profile}
                experienceMode={experienceMode}
                cameraPresetId="establishing"
                frameloop={experienceMode === 'cinematic10s' ? 'always' : 'demand'}
                enableDevControls={enableOrbit}
                showBoundaries={false}
                showValidationObjects={false}
                showBlueprint={experienceMode !== 'cinematic10s'}
                showPlatform
                showStalls
                showExhibits
                showRobotics
                showRobotPivots={showPivots}
                useCinematicLighting={useCinematicLighting}
                useCinematicCamera={useCinematicCamera}
                showCameraPath={showCameraPath}
                onCameraControllerReady={handleCameraReady}
                brandingSlot={showBranding ? brandingSlot : null}
                transitionSlot={showTransition ? transitionSlot : null}
                enableMasterTimeline
                onRoboticsStateChange={setRobotState}
                onMasterStageChange={setStage}
                onMasterComplete={() => {
                  setScrubValue(100);
                  setCompletionReason((prev) =>
                    prev ?? (forceReducedMotion ? 'reduced-motion' : 'normal'),
                  );
                }}
                onMasterControllerReady={handleMasterReady}
                onReadinessChange={setReadiness}
                onDevStats={setDevStats}
              />
            </div>

            {showBranding && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ zIndex: TRANSITION_CONFIG.layers.branding }}
              >
                <EntranceBranding
                  showTagline={showTagline}
                  forceReducedMotion={forceReducedMotion}
                  onStateChange={setBrandingState}
                  onControllerReady={handleBrandingReady}
                />
              </div>
            )}

            {showTransition && (
              <EntranceTransition
                brandingRefs={brandingRefs}
                reducedMotion={forceReducedMotion}
                onPhaseChange={setTransitionPhase}
                onCanvasConcealedChange={setCanvasConcealed}
                onComplete={(reason) => setCompletionReason(reason)}
                onControllerReady={handleTransitionReady}
              />
            )}
          </>
        )}

        {previewMode === 'SVG' && (
          <div className="absolute inset-0" style={{ zIndex: TRANSITION_CONFIG.layers.canvas }}>
            <ExhibitionEntranceSVG
              reducedMotion={forceReducedMotion}
              showTagline={showTagline}
              onStageChange={setSvgStage}
              onTransitionPhaseChange={setTransitionPhase}
              onComplete={(reason) => {
                setScrubValue(100);
                setCompletionReason(reason);
              }}
              onControllerReady={handleSvgControllerReady}
            />
          </div>
        )}

        {previewMode === 'STATIC' && (
          <div className="absolute inset-0" style={{ zIndex: TRANSITION_CONFIG.layers.canvas }}>
            <StaticEntrance />
          </div>
        )}
      </div>
      </div>

      {/* Toggles & live readout */}
      <div className="flex flex-wrap items-center justify-between gap-4 type-label text-slate-ink">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={showTransition}
              onChange={(e) => {
                setShowTransition(e.target.checked);
                if (!e.target.checked) setCanvasConcealed(false);
              }}
            />
            <span>AN-13 Transition</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={showBranding}
              onChange={(e) => setShowBranding(e.target.checked)}
            />
            <span>AN-12 Brand</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={showTagline}
              onChange={(e) => setShowTagline(e.target.checked)}
            />
            <span>Tagline</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={forceReducedMotion}
              onChange={(e) => setForceReducedMotion(e.target.checked)}
            />
            <span>Reduced Motion</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={useCinematicLighting}
              onChange={(e) => setUseCinematicLighting(e.target.checked)}
            />
            <span>AN-09 Lighting</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={showPivots}
              onChange={(e) => setShowPivots(e.target.checked)}
            />
            <span>Pivots</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={useCinematicCamera}
              onChange={(e) => setUseCinematicCamera(e.target.checked)}
            />
            <span>AN-11 Camera</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={showCameraPath}
              onChange={(e) => setShowCameraPath(e.target.checked)}
            />
            <span>Cam Path</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              className="editorial-checkbox"
              checked={enableOrbit}
              onChange={(e) => setEnableOrbit(e.target.checked)}
            />
            <span>Orbit</span>
          </label>
        </div>

        <span>
          Status:{' '}
          <strong className="text-navy">
            {previewMode === 'SVG'
              ? `MODE:SVG · ${svgStage} · TRANS:${transitionPhase}${completionReason ? ` · DONE:${completionReason}` : ''}`
              : previewMode === 'STATIC'
                ? 'MODE:STATIC · ZERO-WEBGL · READY'
                : readiness?.error
                  ? `ERROR (${readiness.fallbackReason})`
                  : readiness?.isReady
                    ? `${tier} · ${stage} · ARM:${robotState} · BRAND:${showBranding ? brandingState : 'OFF'} · TRANS:${showTransition ? transitionPhase : 'OFF'} · GL:${canvasConcealed ? 'CONCEALED' : 'LIVE'} · READY:${homepageReadiness.isReady ? 'Y' : 'N'}${completionReason ? ` · DONE:${completionReason}` : ''}`
                    : 'INITIALISING'}
          </strong>
        </span>
      </div>
    </div>
  );
}

export default EnvironmentPreview;
