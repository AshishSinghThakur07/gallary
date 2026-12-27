/* NOTE: AN-19 hosts MUST import directly from subpaths (`./controller/EntranceController`,
   lazy `./ExhibitionCanvas`, lazy `./fallback/ExhibitionEntranceSVG`) so returning
   visitors, internal routes, and SVG/bypass modes never download Three.js eagerly. */
export * from './types/entrance.types';
export * from './types/scene.types';
export * from './types/transition.types';
export * from './config/entranceConfig';
export * from './config/motionTokens';
export * from './config/materialTokens';
export * from './config/sceneConfig';
export * from './config/blueprintConfig';
export * from './config/platformConfig';
export * from './config/stallConfig';
export * from './config/exhibitConfig';
export * from './config/roboticsConfig';
export * from './config/lightingConfig';
export * from './config/timelineConfig';
export * from './config/cameraPaths';
export * from './config/brandingConfig';
export * from './config/transitionConfig';
export * from './config/responsiveConfig';
export * from './config/entrancePolicy';
export * from './config/accessibilityConfig';
export * from './animation/timelineLabels';
export * from './hooks/useEntranceLifecycle';
export * from './hooks/useDeviceCapability';
export * from './hooks/useSceneReadiness';
export * from './hooks/useHomepageReadiness';
export * from './hooks/useEntranceTransition';
export * from './hooks/useViewportDimensions';
export * from './hooks/useResponsiveScene';
export * from './hooks/useEntranceEligibility';
export * from './hooks/useEntranceTimeout';
export * from './hooks/usePageVisibility';
export * from './hooks/useFocusRestoration';
export * from './utils/sessionStorageUtils';
export * from './utils/accessibilityUtils';
export * from './utils/animationUtils';
export * from './utils/sceneUtils';
export * from './utils/renderingUtils';
export * from './utils/sceneBounds';
export * from './utils/cameraFit';
export * from './utils/blueprintGeometry';
export * from './utils/platformGeometry';
export * from './utils/stallGeometry';
export * from './utils/roboticKinematics';
export { createBlueprintTimeline } from './animation/blueprintTimeline';
export type {
  BlueprintAnimationController,
  BlueprintTimelineTargets,
} from './animation/blueprintTimeline';
export { createPlatformTimeline } from './animation/platformTimeline';
export type {
  PlatformAnimationController,
  PlatformTimelineTargets,
} from './animation/platformTimeline';
export { createStallAssemblyTimeline } from './animation/stallAssemblyTimeline';
export type {
  StallAssemblyController,
  StallAssemblyTargets,
  BoothAssemblyRefs,
} from './animation/stallAssemblyTimeline';
export { createExhibitAssemblyTimeline } from './animation/exhibitAssemblyTimeline';
export type {
  ExhibitAssemblyController,
  ExhibitAssemblyTargets,
  ExhibitAnimationRefs,
} from './animation/exhibitAssemblyTimeline';
export { createRoboticAssemblyTimeline } from './animation/roboticAssemblyTimeline';
export type {
  RoboticAssemblyController,
  RoboticRigRefs,
} from './animation/roboticAssemblyTimeline';
export { createLightingActivationTimeline } from './animation/lightingActivationTimeline';
export type {
  LightingActivationController,
  LightingActivationTargets,
} from './animation/lightingActivationTimeline';
export { createMasterEntranceTimeline } from './animation/masterEntranceTimeline';
export type {
  MasterEntranceController,
  MasterTimelineStages,
  StageControllerSlot,
} from './animation/masterEntranceTimeline';
export { createCameraTimeline } from './animation/cameraTimeline';
export type {
  CameraAnimationController,
  CameraTimelineOptions,
} from './animation/cameraTimeline';
export { createBrandingTimeline } from './animation/brandingTimeline';
export type {
  BrandingAnimationController,
  BrandingRevealState,
  BrandingTimelineOptions,
  BrandingTimelineRefs,
} from './animation/brandingTimeline';
export { EntranceBranding } from './ui/EntranceBranding';
export type {
  EntranceBrandingProps,
  BrandingHandoffHandle,
} from './ui/EntranceBranding';
export { createHomepageTransitionTimeline } from './animation/homepageTransitionTimeline';
export type {
  HomepageTransitionController,
  HomepageTransitionTimelineOptions,
} from './animation/homepageTransitionTimeline';
export { ArchitecturalMask } from './transition/ArchitecturalMask';
export type { ArchitecturalMaskProps } from './transition/ArchitecturalMask';
export { EntranceTransition } from './transition/EntranceTransition';
export type {
  EntranceTransitionProps,
  TransitionHandoffHandle,
} from './transition/EntranceTransition';
/* NOTE: For independent bundle splitting without Three.js, import directly from
   `./fallback/ExhibitionEntranceSVG` or `./fallback/StaticEntrance`. */
export { SVG_SCENE_CONFIG } from './fallback/config/svgSceneConfig';
export type {
  EntranceRendererMode,
  SvgEntranceStage,
} from './fallback/config/svgSceneConfig';
export {
  formatPoints,
  isoBoxFaces,
  isoPath,
  isoPolygon,
  projectIso,
} from './fallback/utils/isometricProjection';
export { SVGExhibitionScene } from './fallback/SVGExhibitionScene';
export type { SVGExhibitionSceneProps } from './fallback/SVGExhibitionScene';
export { ExhibitionEntranceSVG } from './fallback/ExhibitionEntranceSVG';
export type { ExhibitionEntranceSVGProps } from './fallback/ExhibitionEntranceSVG';
export { StaticEntrance } from './fallback/StaticEntrance';
export type { StaticEntranceProps } from './fallback/StaticEntrance';
export {
  canControllerTransition,
  getNextFallbackMode,
  isControllerTerminal,
  selectEntranceRenderer,
} from './controller/entranceStateMachine';
export type {
  ControllerLifecycleState,
  ControllerTerminalState,
  RendererSelectionInput,
  RendererSelectionResult,
} from './controller/entranceStateMachine';
export { EntranceController } from './controller/EntranceController';
export type { EntranceControllerProps } from './controller/EntranceController';
export { useEntranceSlot } from './controller/entranceSlotContext';
export type { RendererSlotAPI } from './controller/entranceSlotContext';
export { SkipEntranceButton } from './ui/SkipEntranceButton';
export type { SkipEntranceButtonProps } from './ui/SkipEntranceButton';
export { BlueprintScene } from './scene/blueprint/BlueprintScene';
export type {
  BlueprintSceneProps,
  BlueprintHandoffHandle,
} from './scene/blueprint/BlueprintScene';
export { ExhibitionPlatform } from './scene/platform/ExhibitionPlatform';
export type {
  ExhibitionPlatformProps,
  PlatformHandoffHandle,
} from './scene/platform/ExhibitionPlatform';
export { ExhibitionStalls } from './scene/stalls/ExhibitionStalls';
export type {
  ExhibitionStallsProps,
  StallsHandoffHandle,
} from './scene/stalls/ExhibitionStalls';
export { ScientificExhibits } from './scene/exhibits/ScientificExhibits';
export type {
  ScientificExhibitsProps,
  ExhibitsHandoffHandle,
} from './scene/exhibits/ScientificExhibits';
export { RoboticAssembly } from './scene/robotics/RoboticAssembly';
export type {
  RoboticAssemblyProps,
  RoboticsHandoffHandle,
} from './scene/robotics/RoboticAssembly';
export { ExhibitionLighting } from './scene/lighting/ExhibitionLighting';
export type {
  ExhibitionLightingProps,
  LightingHandoffHandle,
} from './scene/lighting/ExhibitionLighting';
export { CinematicCameraRig } from './scene/camera/CinematicCameraRig';
export type {
  CinematicCameraRigProps,
  CameraHandoffHandle,
} from './scene/camera/CinematicCameraRig';
export { ExhibitionCanvas } from './ExhibitionCanvas';
export type { ExhibitionCanvasProps } from './ExhibitionCanvas';
export { ExhibitionScene } from './ExhibitionScene';
export type { ExhibitionSceneProps } from './ExhibitionScene';
