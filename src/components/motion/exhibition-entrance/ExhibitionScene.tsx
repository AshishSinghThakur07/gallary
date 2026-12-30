import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { SceneEnvironment } from './scene/SceneEnvironment';
import { SceneCamera } from './scene/SceneCamera';
import { SceneGround } from './scene/SceneGround';
import { SceneBoundaries } from './scene/SceneBoundaries';
import { FoundationLighting } from './scene/FoundationLighting';
import {
  DevRendererStats,
  type RendererStatsSnapshot,
} from './scene/DevRendererStats';
import {
  ExhibitionLighting,
  type LightingHandoffHandle,
} from './scene/lighting/ExhibitionLighting';
import { StudioReflections } from './scene/lighting/StudioReflections';
import {
  CinematicCameraRig,
  type CameraHandoffHandle,
} from './scene/camera/CinematicCameraRig';
import {
  PerspectiveCameraRig,
  type PerspectiveCameraHandle,
} from './camera/PerspectiveCameraRig';
import { ValidationObjects } from './scene/ValidationObjects';
import {
  BlueprintScene,
  type BlueprintHandoffHandle,
} from './scene/blueprint/BlueprintScene';
import {
  ExhibitionPlatform,
  type PlatformHandoffHandle,
} from './scene/platform/ExhibitionPlatform';
import {
  ExhibitionStalls,
  type StallsHandoffHandle,
} from './scene/stalls/ExhibitionStalls';
import {
  ScientificExhibits,
  type ExhibitsHandoffHandle,
} from './scene/exhibits/ScientificExhibits';
import {
  RoboticAssembly,
  type RoboticsHandoffHandle,
} from './scene/robotics/RoboticAssembly';
import {
  createMasterEntranceTimeline,
  type EmbeddedTimelineSchedule,
  type ExperienceMode,
  type MasterEntranceController,
} from './animation/masterEntranceTimeline';
import type { MasterStageName } from './config/timelineConfig';
import type { RoboticAssemblyState } from './config/roboticsConfig';
import type { QualityProfile } from './types/entrance.types';
import type { CameraPresetId } from './types/scene.types';

export interface ExhibitionSceneProps {
  /** Active AN-02 rendering quality profile. */
  profile: QualityProfile;
  /** 'cinematic10s' launches the pre-built 10s perspective industrial robotics commercial; 'embedded' runs sequential architectural assembly. */
  experienceMode?: ExperienceMode;
  /** Optional custom sequential schedule used when experienceMode === 'embedded'. */
  embeddedSchedule?: EmbeddedTimelineSchedule;
  /** Uses tight container-based orthographic zoom suited to embedded cards & fullscreen toggle. */
  embeddedFit?: boolean;
  /** Enables continuous smooth zoom-in / zoom-out breathing while frameloop runs. */
  embeddedZoomPulse?: boolean;
  /** Active camera preset ID from sceneConfig.ts. */
  cameraPresetId?: CameraPresetId;
  /** Development-only OrbitControls toggle (ignored in production). */
  enableDevControls?: boolean;
  /** Shows reserved platform & Booth A–F footprint alignment guides. */
  showBoundaries?: boolean;
  /** Shows temporary dev-only validation trio (strictly ignored in production). */
  showValidationObjects?: boolean;
  /** Mounts the AN-04 Engineering Blueprint layer inside ArchitectureGroup. */
  showBlueprint?: boolean;
  /** Auto-plays the blueprint timeline upon mount. */
  blueprintAutoPlay?: boolean;
  /** Time scale for blueprint playback (e.g. 0.22 for slow dev inspection). */
  blueprintTimeScale?: number;
  /** Callback invoked when the blueprint sequence completes. */
  onBlueprintComplete?: () => void;
  /** Exposes composable handoff handle for AN-05 / AN-10 / dev preview. */
  onBlueprintControllerReady?: (handle: BlueprintHandoffHandle) => void;
  /** Mounts the AN-05 raised isometric exhibition platform inside ArchitectureGroup. */
  showPlatform?: boolean;
  /** Auto-plays the platform assembly timeline upon mount. */
  platformAutoPlay?: boolean;
  /** Time scale for platform assembly playback. */
  platformTimeScale?: number;
  /** Renders the platform immediately in its settled final position. */
  platformStartCompleted?: boolean;
  /** Callback invoked once platform assembly settles completely. */
  onPlatformComplete?: () => void;
  /** Exposes composable platform handoff handle for AN-10 / dev preview. */
  onPlatformControllerReady?: (handle: PlatformHandoffHandle) => void;
  /** Mounts the AN-06 procedural 6-booth exhibition pavilion + entrance gateway. */
  showStalls?: boolean;
  /** Auto-plays stall assembly timeline upon mount. */
  stallsAutoPlay?: boolean;
  /** Playback speed multiplier for stall assembly. */
  stallsTimeScale?: number;
  /** Renders stalls immediately in completed resting position. */
  stallsStartCompleted?: boolean;
  /** Callback invoked once stall assembly finishes. */
  onStallsComplete?: () => void;
  /** Exposes composable stalls handoff handle for AN-10 / dev preview. */
  onStallsControllerReady?: (handle: StallsHandoffHandle) => void;
  /** Mounts the AN-07 procedural scientific & technological exhibits inside ExhibitGroup. */
  showExhibits?: boolean;
  /** Auto-plays exhibit assembly timeline upon mount. */
  exhibitsAutoPlay?: boolean;
  /** Playback speed multiplier for exhibit assembly. */
  exhibitsTimeScale?: number;
  /** Renders exhibits immediately in completed resting position. */
  exhibitsStartCompleted?: boolean;
  /** Dev-only wireframe visualization of reserved AN-08 robotic placement targets. */
  showRoboticTargets?: boolean;
  /** Callback invoked once exhibit assembly finishes. */
  onExhibitsComplete?: () => void;
  /** Exposes composable exhibits handoff handle for AN-10 / dev preview. */
  onExhibitsControllerReady?: (handle: ExhibitsHandoffHandle) => void;
  /** Mounts the AN-08 articulated robotic pick-and-place assembly inside RoboticAssemblyGroup. */
  showRobotics?: boolean;
  /** Auto-plays robotic sequence upon mount. */
  roboticsAutoPlay?: boolean;
  /** Playback speed multiplier for robotic sequence. */
  roboticsTimeScale?: number;
  /** Renders robot in final completed resting pose immediately. */
  roboticsStartCompleted?: boolean;
  /** Dev-only pivot sphere markers. */
  showRobotPivots?: boolean;
  /** Fired whenever robotic state machine changes. */
  onRoboticsStateChange?: (state: RoboticAssemblyState) => void;
  /** Fired once robotic pick-and-place completes. */
  onRoboticsComplete?: () => void;
  /** Exposes composable robotics handoff handle for AN-10 / dev preview. */
  onRoboticsControllerReady?: (handle: RoboticsHandoffHandle) => void;
  /** Switches from static FoundationLighting to AN-09 animated ExhibitionLighting. */
  useCinematicLighting?: boolean;
  /** Renders lighting immediately at final activated state. */
  lightingStartCompleted?: boolean;
  /** Exposes AN-09 lighting handoff handle. */
  onLightingControllerReady?: (handle: LightingHandoffHandle) => void;
  /** Enables unified AN-10 MasterEntranceController binding all mounted stages. */
  enableMasterTimeline?: boolean;
  /** Fires on meaningful master timeline stage transitions (never every frame). */
  onMasterStageChange?: (stage: MasterStageName) => void;
  /** Fires when the unified master timeline completes. */
  onMasterComplete?: () => void;
  /** Exposes authoritative MasterEntranceController handle. */
  onMasterControllerReady?: (controller: MasterEntranceController) => void;
  /** Enables AN-11 continuous camera choreography plugged into master cameraSlot. */
  useCinematicCamera?: boolean;
  /** Dev-only wireframe camera path helper. */
  showCameraPath?: boolean;
  /** Exposes AN-11 camera handoff handle for dev shot inspection. */
  onCameraControllerReady?: (handle: CameraHandoffHandle) => void;
  /** Optional AN-12 screen-space branding child timeline plugged into master brandingSlot. */
  brandingSlot?: gsap.core.Timeline | null;
  /** Optional AN-13 homepage transition child timeline plugged into master transitionSlot. */
  transitionSlot?: gsap.core.Timeline | null;
  /** Optional DEV-only throttled WebGLRenderer.info stats observer. */
  onDevStats?: (snapshot: RendererStatsSnapshot) => void;
  /** Composites directly onto the host surface without opaque cyclorama dome, clear color, or dark floor disc. */
  transparentBackground?: boolean;
  /** Optional subtle depth fog toggle. */
  enableSubtleFog?: boolean;
  /** Readiness callbacks reported idempotently by the scene. */
  onCameraReady?: () => void;
  onSceneMounted?: () => void;
  onFirstFrame?: () => void;
}

/**
 * Root architectural hierarchy for the RRGI EXHIBITION 2026 3D foundation.
 * Organizes named groups cleanly so AN-04 through AN-12 can slot directly
 * into ArchitectureGroup, ExhibitGroup, and RoboticAssemblyGroup without
 * shifting world coordinates.
 */
export function ExhibitionScene({
  profile,
  experienceMode = 'construction',
  embeddedSchedule,
  embeddedFit = false,
  embeddedZoomPulse = false,
  cameraPresetId = 'establishing',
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
  onCameraReady,
  onSceneMounted,
  onFirstFrame,
}: ExhibitionSceneProps) {
  const firstFrameFiredRef = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const mountedCallbackRef = useRef(onSceneMounted);
  const firstFrameCallbackRef = useRef(onFirstFrame);
  const bpHandleRef = useRef<BlueprintHandoffHandle | null>(null);
  const pfHandleRef = useRef<PlatformHandoffHandle | null>(null);
  const stHandleRef = useRef<StallsHandoffHandle | null>(null);
  const exHandleRef = useRef<ExhibitsHandoffHandle | null>(null);
  const rbHandleRef = useRef<RoboticsHandoffHandle | null>(null);
  const ltHandleRef = useRef<LightingHandoffHandle | null>(null);
  const camHandleRef = useRef<CameraHandoffHandle | null>(null);
  const perspCamHandleRef = useRef<PerspectiveCameraHandle | null>(null);
  const masterRef = useRef<MasterEntranceController | null>(null);
  const masterStageCbRef = useRef(onMasterStageChange);
  const masterCompleteCbRef = useRef(onMasterComplete);
  const masterReadyCbRef = useRef(onMasterControllerReady);
  const cameraReadyCbRef = useRef(onCameraReady);

  const isCinematic10s = experienceMode === 'cinematic10s';

  useEffect(() => {
    mountedCallbackRef.current = onSceneMounted;
    firstFrameCallbackRef.current = onFirstFrame;
    masterStageCbRef.current = onMasterStageChange;
    masterCompleteCbRef.current = onMasterComplete;
    masterReadyCbRef.current = onMasterControllerReady;
    cameraReadyCbRef.current = onCameraReady;
  });

  useEffect(() => {
    mountedCallbackRef.current?.();
  }, []);

  // Build authoritative AN-10 master controller whenever enabled stages mount
  useEffect(() => {
    if (!enableMasterTimeline) return;
    const timer = window.requestAnimationFrame(() => {
      masterRef.current?.dispose();
      const master = createMasterEntranceTimeline(
        {
          blueprint: bpHandleRef.current,
          platform: pfHandleRef.current,
          stalls: stHandleRef.current,
          exhibits: exHandleRef.current,
          robotics: rbHandleRef.current,
          lighting: ltHandleRef.current,
          cameraSlot: isCinematic10s
            ? perspCamHandleRef.current?.timeline
            : useCinematicCamera
              ? camHandleRef.current?.timeline
              : null,
          brandingSlot,
          transitionSlot,
        },
        {
          experienceMode,
          embeddedSchedule,
          invalidate,
          onStageChange: (stage) => masterStageCbRef.current?.(stage),
          onComplete: () => masterCompleteCbRef.current?.(),
        },
      );
      masterRef.current = master;
      masterReadyCbRef.current?.(master);
    });
    return () => {
      window.cancelAnimationFrame(timer);
      masterRef.current?.dispose();
      masterRef.current = null;
    };
  }, [
    enableMasterTimeline,
    experienceMode,
    embeddedSchedule,
    invalidate,
    isCinematic10s,
    profile.tier,
    showBlueprint,
    showPlatform,
    showStalls,
    showExhibits,
    showRobotics,
    useCinematicLighting,
    useCinematicCamera,
    brandingSlot,
    transitionSlot,
  ]);

  useFrame(() => {
    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      firstFrameCallbackRef.current?.();
    }
  });

  const receiveShadow = profile.shadowsEnabled;
  const castShadow = profile.shadowsEnabled;

  return (
    <group name="ExhibitionScene">
      <SceneEnvironment
        enableSubtleFog={enableSubtleFog && !transparentBackground}
        transparent={transparentBackground}
      />

      {import.meta.env.DEV && onDevStats && <DevRendererStats onStats={onDevStats} />}

      {isCinematic10s ? (
        <PerspectiveCameraRig
          onControllerReady={(h) => {
            perspCamHandleRef.current = h;
            cameraReadyCbRef.current?.();
          }}
        />
      ) : (
        <>
          <SceneCamera
            presetId={cameraPresetId}
            enableDevControls={enableDevControls && !useCinematicCamera}
            embeddedFit={embeddedFit}
            embeddedZoomPulse={embeddedZoomPulse}
            onCameraReady={onCameraReady}
          />

          {useCinematicCamera && (
            <CinematicCameraRig
              tier={profile.tier}
              showPathHelper={showCameraPath}
              onControllerReady={(h) => {
                camHandleRef.current = h;
                onCameraControllerReady?.(h);
              }}
            />
          )}
        </>
      )}

      {isCinematic10s && <StudioReflections tier={profile.tier} />}

      {useCinematicLighting ? (
        <ExhibitionLighting
          tier={profile.tier}
          startCompleted={isCinematic10s || lightingStartCompleted}
          onControllerReady={(h) => {
            ltHandleRef.current = h;
            onLightingControllerReady?.(h);
          }}
        />
      ) : (
        <FoundationLighting profile={profile} />
      )}

      <SceneGround
        receiveShadow={receiveShadow}
        transparent={transparentBackground}
      />

      <group name="ArchitectureGroup">
        <SceneBoundaries visible={showBoundaries} />
        {!isCinematic10s && showBlueprint && (
          <BlueprintScene
            tier={profile.tier}
            autoPlay={blueprintAutoPlay}
            timeScale={blueprintTimeScale}
            onComplete={onBlueprintComplete}
            onControllerReady={(h) => {
              bpHandleRef.current = h;
              onBlueprintControllerReady?.(h);
            }}
          />
        )}
        {showPlatform && (
          <ExhibitionPlatform
            tier={profile.tier}
            autoPlay={platformAutoPlay}
            timeScale={platformTimeScale}
            startCompleted={isCinematic10s || platformStartCompleted}
            onComplete={onPlatformComplete}
            onControllerReady={(h) => {
              pfHandleRef.current = h;
              onPlatformControllerReady?.(h);
            }}
          />
        )}
        {showStalls && (
          <ExhibitionStalls
            tier={profile.tier}
            autoPlay={stallsAutoPlay}
            timeScale={stallsTimeScale}
            startCompleted={isCinematic10s || stallsStartCompleted}
            onComplete={onStallsComplete}
            onControllerReady={(h) => {
              stHandleRef.current = h;
              onStallsControllerReady?.(h);
            }}
          />
        )}
        {import.meta.env.DEV && showValidationObjects && (
          <ValidationObjects castShadow={castShadow} receiveShadow={receiveShadow} />
        )}
      </group>

      {/* Reserved empty anchors populated progressively in AN-07 and AN-08 */}
      <group name="ExhibitGroup">
        {showExhibits && (
          <ScientificExhibits
            tier={profile.tier}
            autoPlay={exhibitsAutoPlay}
            timeScale={exhibitsTimeScale}
            startCompleted={isCinematic10s || exhibitsStartCompleted}
            showRoboticTargets={showRoboticTargets}
            onComplete={onExhibitsComplete}
            onControllerReady={(h) => {
              exHandleRef.current = h;
              onExhibitsControllerReady?.(h);
            }}
          />
        )}
      </group>
      <group name="RoboticAssemblyGroup">
        {showRobotics && (
          <RoboticAssembly
            tier={profile.tier}
            autoPlay={roboticsAutoPlay}
            timeScale={roboticsTimeScale}
            startCompleted={roboticsStartCompleted}
            showPivots={showRobotPivots}
            onStateChange={onRoboticsStateChange}
            onComplete={onRoboticsComplete}
            onControllerReady={(h) => {
              rbHandleRef.current = h;
              onRoboticsControllerReady?.(h);
            }}
          />
        )}
      </group>
    </group>
  );
}
