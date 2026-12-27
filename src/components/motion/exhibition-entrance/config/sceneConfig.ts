import { ENTRANCE_COLOR_TOKENS } from './materialTokens';
import type {
  BoothConfig,
  CameraConstraints,
  CameraPreset,
  CameraPresetId,
  ExhibitConfig,
  LightingRigPreset,
  SceneConfig,
  SceneDimensions,
} from '../types/scene.types';

/**
 * Provisional spatial dimensions (world units ≈ meters on a miniature exhibition plinth).
 * Final proportions will be refined visually during AN-05 through AN-09.
 *
 * Layout:
 *             Rear exhibition wall (z = -4.2)
 *       [Booth A]   [Booth B]   [Booth C]   (rear row, z = -2.4)
 *                     Main aisle            (z = 0)
 *       [Booth D]   [Booth E]   [Booth F]   (front row, z = +2.4)
 *                 Main entrance (z = +4.8)
 */
export const SCENE_DIMENSIONS: SceneDimensions = {
  platformWidth: 13.6,
  platformDepth: 9.6,
  platformThickness: 0.48,
  groundPlaneY: 0,
  gridSpacing: 0.8,
  gridExtent: 18,
  mainAisleWidth: 2.8,
  rearWallHeight: 2.4,
  rearWallZ: -4.2,
  boothSpacingX: 3.6,
  boothSpacingZ: 4.8,
  pedestalBaseHeight: 0.65,
  modelUnitScale: 1,
  boundsRadius: 8.6,
} as const;

export const CAMERA_PRESETS: Readonly<Record<CameraPresetId, CameraPreset>> = {
  establishing: {
    id: 'establishing',
    label: 'Initial Isometric Establishing',
    position: [13.5, 10.2, 13.8],
    target: [0, 0.7, 0],
    fov: 32,
    near: 0.5,
    far: 90,
    orthoScale: 1.0,
  },
  overview: {
    id: 'overview',
    label: 'Exhibition Overview',
    position: [10.8, 8.6, 11.4],
    target: [0, 0.6, -0.2],
    fov: 34,
    near: 0.5,
    far: 90,
    orthoScale: 1.15,
  },
  architecturalClose: {
    id: 'architecturalClose',
    label: 'Close Architectural View',
    position: [6.4, 3.8, 7.6],
    target: [0, 0.9, -1.0],
    fov: 36,
    near: 0.25,
    far: 80,
  },
  forwardApproach: {
    id: 'forwardApproach',
    label: 'Forward Entrance Movement',
    position: [3.2, 2.4, 7.2],
    target: [0, 0.9, -1.4],
    fov: 38,
    near: 0.25,
    far: 70,
  },
  homepageHandoff: {
    id: 'homepageHandoff',
    label: 'Final Homepage Transition Position',
    position: [0.4, 1.8, 4.6],
    target: [0, 1.1, -2.8],
    fov: 42,
    near: 0.25,
    far: 60,
  },
} as const;

export const CAMERA_CONSTRAINTS: CameraConstraints = {
  minDistance: 4.0,
  maxDistance: 24.0,
  minPolarAngleRad: 0.42,
  maxPolarAngleRad: 1.38,
  mobileFovMultiplier: 1.24,
  tabletFovMultiplier: 1.1,
} as const;

export const LIGHTING_PRESET: LightingRigPreset = {
  ambient: {
    color: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
    intensity: 0.36,
  },
  hemisphere: {
    skyColor: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
    groundColor: ENTRANCE_COLOR_TOKENS.exhibitionBase,
    intensity: 0.52,
  },
  keyDirectional: {
    color: '#FFF9F0',
    intensity: 1.65,
    position: [11, 16, 10],
  },
  rimDirectional: {
    color: '#D8E2F0',
    intensity: 0.65,
    position: [-10, 8, -9],
  },
  accentPoint: {
    color: ENTRANCE_COLOR_TOKENS.activeIllumination,
    intensity: 1.1,
    distance: 14,
    decay: 2,
    position: [0, 2.8, 0.4],
  },
} as const;

export const BOOTH_CONFIGS: readonly BoothConfig[] = [
  {
    id: 'booth-a',
    code: 'A',
    zoneSlug: 'science',
    label: 'Science',
    row: 'rear',
    position: [-3.6, 0, -2.4],
    rotationY: 0,
    footprint: [2.5, 1.8],
    wallHeight: 1.75,
    pedestalHeight: 0.65,
    accentColorToken: 'orange',
  },
  {
    id: 'booth-b',
    code: 'B',
    zoneSlug: 'technology',
    label: 'Technology',
    row: 'rear',
    position: [0, 0, -2.4],
    rotationY: 0,
    footprint: [2.6, 1.8],
    wallHeight: 1.9,
    pedestalHeight: 0.72,
    accentColorToken: 'orange',
  },
  {
    id: 'booth-c',
    code: 'C',
    zoneSlug: 'mathematics',
    label: 'Mathematics',
    row: 'rear',
    position: [3.6, 0, -2.4],
    rotationY: 0,
    footprint: [2.5, 1.8],
    wallHeight: 1.75,
    pedestalHeight: 0.65,
    accentColorToken: 'orange',
  },
  {
    id: 'booth-d',
    code: 'D',
    zoneSlug: 'creative-arts',
    label: 'Creative Arts',
    row: 'front',
    position: [-3.6, 0, 2.4],
    rotationY: Math.PI,
    footprint: [2.4, 1.6],
    wallHeight: 1.5,
    pedestalHeight: 0.6,
    accentColorToken: 'red',
  },
  {
    id: 'booth-e',
    code: 'E',
    zoneSlug: 'environment',
    label: 'Environment',
    row: 'front',
    position: [0, 0, 2.4],
    rotationY: Math.PI,
    footprint: [2.4, 1.6],
    wallHeight: 1.55,
    pedestalHeight: 0.62,
    accentColorToken: 'orange',
  },
  {
    id: 'booth-f',
    code: 'F',
    zoneSlug: 'culture-heritage',
    label: 'Culture & Heritage',
    row: 'front',
    position: [3.6, 0, 2.4],
    rotationY: Math.PI,
    footprint: [2.4, 1.6],
    wallHeight: 1.5,
    pedestalHeight: 0.6,
    accentColorToken: 'orange',
  },
] as const;

export const EXHIBIT_CONFIGS: readonly ExhibitConfig[] = [
  { id: 'ex-science', boothId: 'booth-a', kind: 'solar-array', placedByRobot: false, localOffset: [0, 0.65, 0.1], scale: 1 },
  { id: 'ex-technology', boothId: 'booth-b', kind: 'rover-chassis', placedByRobot: true, localOffset: [0, 0.72, 0.1], scale: 1.05 },
  { id: 'ex-mathematics', boothId: 'booth-c', kind: 'timber-pavilion', placedByRobot: true, localOffset: [0, 0.65, 0.1], scale: 1 },
  { id: 'ex-arts', boothId: 'booth-d', kind: 'geometric-monolith', placedByRobot: false, localOffset: [0, 0.6, 0.08], scale: 0.95 },
  { id: 'ex-environment', boothId: 'booth-e', kind: 'hydroponic-column', placedByRobot: false, localOffset: [0, 0.62, 0.08], scale: 1 },
  { id: 'ex-heritage', boothId: 'booth-f', kind: 'courtyard-plinth', placedByRobot: false, localOffset: [0, 0.6, 0.08], scale: 0.95 },
] as const;

export const SCENE_CONFIG: SceneConfig = {
  origin: [0, 0, 0],
  dimensions: SCENE_DIMENSIONS,
  cameras: CAMERA_PRESETS,
  cameraConstraints: CAMERA_CONSTRAINTS,
  lighting: LIGHTING_PRESET,
  booths: BOOTH_CONFIGS,
  exhibits: EXHIBIT_CONFIGS,
} as const;
