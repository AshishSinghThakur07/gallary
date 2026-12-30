import { Component, useEffect, useRef, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { ENTRANCE_CONFIG } from './config/entranceConfig';
import { ENTRANCE_COLOR_TOKENS } from './config/materialTokens';
import { ADAPTIVE_DPR_RANGES } from './config/responsiveConfig';
import { useSceneReadiness, type SceneReadinessSnapshot } from './hooks/useSceneReadiness';
import { attachContextLossListeners } from './utils/renderingUtils';
import { ExhibitionScene } from './ExhibitionScene';
import type { RendererStatsSnapshot } from './scene/DevRendererStats';
import type { BlueprintHandoffHandle } from './scene/blueprint/BlueprintScene';
import type { PlatformHandoffHandle } from './scene/platform/ExhibitionPlatform';
import type { StallsHandoffHandle } from './scene/stalls/ExhibitionStalls';
import type { ExhibitsHandoffHandle } from './scene/exhibits/ScientificExhibits';
import type { RoboticsHandoffHandle } from './scene/robotics/RoboticAssembly';
import type { LightingHandoffHandle } from './scene/lighting/ExhibitionLighting';
import type { CameraHandoffHandle } from './scene/camera/CinematicCameraRig';
import type {
  EmbeddedTimelineSchedule,
  ExperienceMode,
  MasterEntranceController,
} from './animation/masterEntranceTimeline';
import type { MasterStageName } from './config/timelineConfig';
import type { RoboticAssemblyState } from './config/roboticsConfig';
import type {
  EntranceFallbackReason,
  QualityProfile,
} from './types/entrance.types';
import type { CameraPresetId } from './types/scene.types';
import { cn } from '@/lib/cn';

interface CanvasErrorBoundaryProps {
  children: ReactNode;
  onError: (message: string) => void;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    this.props.onError(error.message || 'WebGL canvas initialization error.');
  }

  render(): ReactNode {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface ExhibitionCanvasProps {
  /** Selected AN-02 rendering quality profile (defaults to BALANCED for safe embedding). */
  profile?: QualityProfile;
  /** 'cinematic10s' enables physical perspective spline camera & pre-built lit exhibition; 'embedded' runs sequential architectural assembly. */
  experienceMode?: ExperienceMode;
  /** Optional custom sequential schedule used when experienceMode === 'embedded'. */
  embeddedSchedule?: EmbeddedTimelineSchedule;
  /** Tight container-based orthographic zoom for embedded Architectural View cards. */
  embeddedFit?: boolean;
  /** Enables continuous smooth zoom-in / zoom-out breathing while frameloop runs. */
  embeddedZoomPulse?: boolean;
  /** Initial camera preset ID from sceneConfig.ts. */
  cameraPresetId?: CameraPresetId;
  /** 'demand' renders only when invalidated (idle-safe); 'always' during active animation. */
  frameloop?: 'always' | 'demand' | 'never';
  /** Enables development-only OrbitControls (strictly ignored in production). */
  enableDevControls?: boolean;
  /** Shows reserved platform & Booth A–F alignment lines. */
  showBoundaries?: boolean;
  /** Shows temporary dev-only validation objects (strictly ignored in production). */
  showValidationObjects?: boolean;
  /** Mounts the AN-04 Engineering Blueprint drawing layer. */
  showBlueprint?: boolean;
  /** Auto-plays the blueprint timeline upon mount. */
  blueprintAutoPlay?: boolean;
  /** Playback speed multiplier for blueprint sequence. */
  blueprintTimeScale?: number;
  /** Callback fired once blueprint stage finishes. */
  onBlueprintComplete?: () => void;
  /** Exposes blueprint timeline handoff controller. */
  onBlueprintControllerReady?: (handle: BlueprintHandoffHandle) => void;
  /** Mounts the AN-05 raised exhibition platform assembly. */
  showPlatform?: boolean;
  /** Auto-plays platform assembly timeline on mount. */
  platformAutoPlay?: boolean;
  /** Playback speed multiplier for platform assembly. */
  platformTimeScale?: number;
  /** Renders platform immediately in completed resting state. */
  platformStartCompleted?: boolean;
  /** Callback fired once platform assembly finishes. */
  onPlatformComplete?: () => void;
  /** Exposes platform timeline handoff controller. */
  onPlatformControllerReady?: (handle: PlatformHandoffHandle) => void;
  /** Mounts the AN-06 exhibition stalls & gateway assembly. */
  showStalls?: boolean;
  /** Auto-plays stall assembly on mount. */
  stallsAutoPlay?: boolean;
  /** Playback speed multiplier for stall assembly. */
  stallsTimeScale?: number;
  /** Renders stalls immediately in completed state. */
  stallsStartCompleted?: boolean;
  /** Callback fired once stall assembly completes. */
  onStallsComplete?: () => void;
  /** Exposes stalls timeline handoff controller. */
  onStallsControllerReady?: (handle: StallsHandoffHandle) => void;
  /** Mounts the AN-07 procedural scientific exhibits. */
  showExhibits?: boolean;
  /** Auto-plays exhibit assembly on mount. */
  exhibitsAutoPlay?: boolean;
  /** Playback speed multiplier for exhibit assembly. */
  exhibitsTimeScale?: number;
  /** Renders exhibits immediately in completed state. */
  exhibitsStartCompleted?: boolean;
  /** Dev-only wireframe markers for AN-08 robotic placement targets. */
  showRoboticTargets?: boolean;
  /** Callback fired once exhibit assembly finishes. */
  onExhibitsComplete?: () => void;
  /** Exposes exhibits timeline handoff controller. */
  onExhibitsControllerReady?: (handle: ExhibitsHandoffHandle) => void;
  /** Mounts the AN-08 robotic pick-and-place assembly. */
  showRobotics?: boolean;
  /** Auto-plays robotic assembly on mount. */
  roboticsAutoPlay?: boolean;
  /** Playback speed multiplier for robotic sequence. */
  roboticsTimeScale?: number;
  /** Renders robotic system immediately in final rest pose. */
  roboticsStartCompleted?: boolean;
  /** Dev-only pivot markers. */
  showRobotPivots?: boolean;
  /** Callback fired on robotic state transitions. */
  onRoboticsStateChange?: (state: RoboticAssemblyState) => void;
  /** Callback fired once robotic pick-and-place finishes. */
  onRoboticsComplete?: () => void;
  /** Exposes robotics timeline handoff controller. */
  onRoboticsControllerReady?: (handle: RoboticsHandoffHandle) => void;
  /** Switches to AN-09 cinematic lighting activation rig. */
  useCinematicLighting?: boolean;
  /** Starts lighting immediately at final activated intensity. */
  lightingStartCompleted?: boolean;
  /** Exposes AN-09 lighting handoff controller. */
  onLightingControllerReady?: (handle: LightingHandoffHandle) => void;
  /** Enables unified AN-10 MasterEntranceController. */
  enableMasterTimeline?: boolean;
  /** Fires on stage-level master timeline transitions. */
  onMasterStageChange?: (stage: MasterStageName) => void;
  /** Fires once the master timeline completes. */
  onMasterComplete?: () => void;
  /** Exposes authoritative master timeline controller. */
  onMasterControllerReady?: (controller: MasterEntranceController) => void;
  /** Enables AN-11 continuous camera choreography. */
  useCinematicCamera?: boolean;
  /** Dev-only wireframe camera path helper. */
  showCameraPath?: boolean;
  /** Exposes AN-11 camera handle for shot inspection. */
  onCameraControllerReady?: (handle: CameraHandoffHandle) => void;
  /** Optional AN-12 branding child timeline plugged into master brandingSlot. */
  brandingSlot?: gsap.core.Timeline | null;
  /** Optional AN-13 homepage transition child timeline plugged into master transitionSlot. */
  transitionSlot?: gsap.core.Timeline | null;
  /** Optional DEV-only throttled WebGLRenderer.info diagnostics callback. */
  onDevStats?: (snapshot: RendererStatsSnapshot) => void;
  /** Renders the WebGL canvas with a transparent background so it composites directly onto the host surface. */
  transparentBackground?: boolean;
  /** Optional subtle depth fog toggle. */
  enableSubtleFog?: boolean;
  /** Optional idempotent callbacks for host entrance/preview controllers. */
  onReady?: () => void;
  onFailure?: (reason: EntranceFallbackReason, message: string) => void;
  onReadinessChange?: (snapshot: SceneReadinessSnapshot) => void;
  className?: string;
}

/**
 * Single controlled React Three Fiber Canvas wrapping the RRGI EXHIBITION 2026
 * isometric architectural foundation.
 *
 * - Decorative accessibility semantics (`aria-hidden="true"`, non-focusable).
 * - Clamps DPR strictly via QualityProfile.
 * - Handles WebGL errors and context loss gracefully without blocking the UI.
 * - Skips WebGL initialization completely when `profile.useWebGL` is false.
 */
export function ExhibitionCanvas({
  profile = ENTRANCE_CONFIG.qualityProfiles.BALANCED,
  experienceMode = 'construction',
  embeddedSchedule,
  embeddedFit = false,
  embeddedZoomPulse = false,
  cameraPresetId = 'establishing',
  frameloop = 'demand',
  enableDevControls = false,
  showBoundaries = true,
  showValidationObjects = false,
  showBlueprint = false,
  blueprintAutoPlay = false,
  blueprintTimeScale = 1,
  onBlueprintComplete,
  onBlueprintControllerReady,
  showPlatform = false,
  platformAutoPlay = false,
  platformTimeScale = 1,
  platformStartCompleted = false,
  onPlatformComplete,
  onPlatformControllerReady,
  showStalls = false,
  stallsAutoPlay = false,
  stallsTimeScale = 1,
  stallsStartCompleted = false,
  onStallsComplete,
  onStallsControllerReady,
  showExhibits = false,
  exhibitsAutoPlay = false,
  exhibitsTimeScale = 1,
  exhibitsStartCompleted = false,
  showRoboticTargets = false,
  onExhibitsComplete,
  onExhibitsControllerReady,
  showRobotics = false,
  roboticsAutoPlay = false,
  roboticsTimeScale = 1,
  roboticsStartCompleted = false,
  showRobotPivots = false,
  onRoboticsStateChange,
  onRoboticsComplete,
  onRoboticsControllerReady,
  useCinematicLighting = false,
  lightingStartCompleted = false,
  onLightingControllerReady,
  enableMasterTimeline = false,
  onMasterStageChange,
  onMasterComplete,
  onMasterControllerReady,
  useCinematicCamera = false,
  showCameraPath = false,
  onCameraControllerReady,
  brandingSlot = null,
  transitionSlot = null,
  onDevStats,
  transparentBackground = false,
  enableSubtleFog = true,
  onReady,
  onFailure,
  onReadinessChange,
  className,
}: ExhibitionCanvasProps) {
  const readiness = useSceneReadiness({ onReady, onFailure });
  const detachContextRef = useRef<(() => void) | null>(null);
  const { markFailure, markContextLost, markContextRestored, markRendererReady } = readiness;

  // Report non-WebGL profile directly to host fallback contract without mounting Canvas
  useEffect(() => {
    if (!profile.useWebGL) {
      markFailure(
        profile.tier === 'STATIC' ? 'reduced-motion' : 'webgl-unavailable',
        `Quality profile "${profile.tier}" disables WebGL initialization.`,
      );
    }
  }, [profile.useWebGL, profile.tier, markFailure]);

  // Notify optional observers whenever readiness snapshot updates
  useEffect(() => {
    onReadinessChange?.(readiness.snapshot);
  }, [readiness.snapshot, onReadinessChange]);

  // Ensure context-loss listeners detach on unmount / Strict Mode cleanup
  useEffect(() => {
    return () => {
      detachContextRef.current?.();
      detachContextRef.current = null;
    };
  }, []);

  if (!profile.useWebGL || readiness.snapshot.error) {
    return null;
  }

  const [dprMin, dprMax] = ADAPTIVE_DPR_RANGES[profile.tier];

  return (
    <div
      aria-hidden="true"
      role="presentation"
      className={cn(
        'relative w-full h-full overflow-hidden select-none',
        !enableDevControls && 'pointer-events-none',
        className,
      )}
      style={{
        backgroundColor: transparentBackground
          ? 'transparent'
          : ENTRANCE_COLOR_TOKENS.sceneBackground,
      }}
    >
      <CanvasErrorBoundary
        onError={(message) => markFailure('render-error', message)}
      >
        <Canvas
          key={experienceMode}
          orthographic={experienceMode !== 'cinematic10s'}
          frameloop={frameloop}
          dpr={[dprMin, dprMax]}
          shadows={profile.shadowsEnabled ? 'percentage' : false}
          camera={
            experienceMode === 'cinematic10s'
              ? {
                  position: [8.4, 6.2, 16.4],
                  fov: 40,
                  near: 0.2,
                  far: 120,
                }
              : {
                  position: [13.5, 10.2, 13.8],
                  zoom: 42,
                  near: -20,
                  far: 90,
                }
          }
          gl={{
            antialias: profile.antialias,
            alpha: transparentBackground,
            stencil: false,
            preserveDrawingBuffer: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
          onCreated={({ gl }) => {
            detachContextRef.current?.();
            detachContextRef.current = attachContextLossListeners(
              gl.domElement,
              markContextLost,
              markContextRestored,
            );
            markRendererReady();
          }}
        >
          <ExhibitionScene
            profile={profile}
            experienceMode={experienceMode}
            embeddedSchedule={embeddedSchedule}
            embeddedFit={embeddedFit}
            embeddedZoomPulse={embeddedZoomPulse}
            cameraPresetId={cameraPresetId}
            enableDevControls={enableDevControls}
            showBoundaries={showBoundaries}
            showValidationObjects={showValidationObjects}
            showBlueprint={showBlueprint}
            blueprintAutoPlay={blueprintAutoPlay}
            blueprintTimeScale={blueprintTimeScale}
            onBlueprintComplete={onBlueprintComplete}
            onBlueprintControllerReady={onBlueprintControllerReady}
            showPlatform={showPlatform}
            platformAutoPlay={platformAutoPlay}
            platformTimeScale={platformTimeScale}
            platformStartCompleted={platformStartCompleted}
            onPlatformComplete={onPlatformComplete}
            onPlatformControllerReady={onPlatformControllerReady}
            showStalls={showStalls}
            stallsAutoPlay={stallsAutoPlay}
            stallsTimeScale={stallsTimeScale}
            stallsStartCompleted={stallsStartCompleted}
            onStallsComplete={onStallsComplete}
            onStallsControllerReady={onStallsControllerReady}
            showExhibits={showExhibits}
            exhibitsAutoPlay={exhibitsAutoPlay}
            exhibitsTimeScale={exhibitsTimeScale}
            exhibitsStartCompleted={exhibitsStartCompleted}
            showRoboticTargets={showRoboticTargets}
            onExhibitsComplete={onExhibitsComplete}
            onExhibitsControllerReady={onExhibitsControllerReady}
            showRobotics={showRobotics}
            roboticsAutoPlay={roboticsAutoPlay}
            roboticsTimeScale={roboticsTimeScale}
            roboticsStartCompleted={roboticsStartCompleted}
            showRobotPivots={showRobotPivots}
            onRoboticsStateChange={onRoboticsStateChange}
            onRoboticsComplete={onRoboticsComplete}
            onRoboticsControllerReady={onRoboticsControllerReady}
            useCinematicLighting={useCinematicLighting}
            lightingStartCompleted={lightingStartCompleted}
            onLightingControllerReady={onLightingControllerReady}
            enableMasterTimeline={enableMasterTimeline}
            onMasterStageChange={onMasterStageChange}
            onMasterComplete={onMasterComplete}
            onMasterControllerReady={onMasterControllerReady}
            useCinematicCamera={useCinematicCamera}
            showCameraPath={showCameraPath}
            onCameraControllerReady={onCameraControllerReady}
            brandingSlot={brandingSlot}
            transitionSlot={transitionSlot}
            onDevStats={onDevStats}
            transparentBackground={transparentBackground}
            enableSubtleFog={enableSubtleFog}
            onCameraReady={readiness.markCameraReady}
            onSceneMounted={readiness.markSceneMounted}
            onFirstFrame={readiness.markFirstFrameRendered}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
