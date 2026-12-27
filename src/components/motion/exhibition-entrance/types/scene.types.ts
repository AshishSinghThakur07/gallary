/**
 * Strongly typed spatial, camera, material, lighting, booth, and exhibit
 * contracts for the procedural 3D exhibition scene.
 */

export type Vec3 = readonly [x: number, y: number, z: number];

export type CameraPresetId =
  | 'establishing'
  | 'overview'
  | 'architecturalClose'
  | 'forwardApproach'
  | 'homepageHandoff';

export interface CameraPreset {
  readonly id: CameraPresetId;
  readonly label: string;
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
  readonly near: number;
  readonly far: number;
  /** Optional orthographic zoom reference if switched to orthographic projection. */
  readonly orthoScale?: number;
}

export interface CameraConstraints {
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly minPolarAngleRad: number;
  readonly maxPolarAngleRad: number;
  readonly mobileFovMultiplier: number;
  readonly tabletFovMultiplier: number;
}

export type MaterialTokenId =
  | 'architecturalMatte'
  | 'premiumIvory'
  | 'brushedMetal'
  | 'darkIndustrial'
  | 'signatureOrangeAccent'
  | 'scientificDisplay'
  | 'blueprintLine'
  | 'emissiveIndicator';

export interface MaterialPreset {
  readonly id: MaterialTokenId;
  readonly label: string;
  readonly color: string;
  readonly roughness: number;
  readonly metalness: number;
  readonly opacity: number;
  readonly transparent: boolean;
  readonly emissive: string;
  readonly emissiveIntensity: number;
  readonly toneMapped?: boolean;
}

export interface LightingRigPreset {
  readonly ambient: {
    readonly color: string;
    readonly intensity: number;
  };
  readonly hemisphere: {
    readonly skyColor: string;
    readonly groundColor: string;
    readonly intensity: number;
  };
  readonly keyDirectional: {
    readonly color: string;
    readonly intensity: number;
    readonly position: Vec3;
  };
  readonly rimDirectional: {
    readonly color: string;
    readonly intensity: number;
    readonly position: Vec3;
  };
  readonly accentPoint: {
    readonly color: string;
    readonly intensity: number;
    readonly distance: number;
    readonly decay: number;
    readonly position: Vec3;
  };
}

export type ExhibitionZoneSlug =
  | 'science'
  | 'technology'
  | 'mathematics'
  | 'creative-arts'
  | 'environment'
  | 'culture-heritage';

export interface BoothConfig {
  readonly id: 'booth-a' | 'booth-b' | 'booth-c' | 'booth-d' | 'booth-e' | 'booth-f';
  readonly code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  readonly zoneSlug: ExhibitionZoneSlug;
  readonly label: string;
  readonly row: 'rear' | 'front';
  readonly position: Vec3;
  readonly rotationY: number;
  readonly footprint: readonly [width: number, depth: number];
  readonly wallHeight: number;
  readonly pedestalHeight: number;
  readonly accentColorToken: 'orange' | 'red';
}

export interface ExhibitConfig {
  readonly id: string;
  readonly boothId: BoothConfig['id'];
  readonly kind:
    | 'solar-array'
    | 'rover-chassis'
    | 'timber-pavilion'
    | 'geometric-monolith'
    | 'hydroponic-column'
    | 'courtyard-plinth';
  readonly placedByRobot: boolean;
  readonly localOffset: Vec3;
  readonly scale: number;
}

export interface SceneDimensions {
  readonly platformWidth: number;
  readonly platformDepth: number;
  readonly platformThickness: number;
  readonly groundPlaneY: number;
  readonly gridSpacing: number;
  readonly gridExtent: number;
  readonly mainAisleWidth: number;
  readonly rearWallHeight: number;
  readonly rearWallZ: number;
  readonly boothSpacingX: number;
  readonly boothSpacingZ: number;
  readonly pedestalBaseHeight: number;
  readonly modelUnitScale: number;
  readonly boundsRadius: number;
}

export interface SceneConfig {
  readonly origin: Vec3;
  readonly dimensions: SceneDimensions;
  readonly cameras: Readonly<Record<CameraPresetId, CameraPreset>>;
  readonly cameraConstraints: CameraConstraints;
  readonly lighting: LightingRigPreset;
  readonly booths: readonly BoothConfig[];
  readonly exhibits: readonly ExhibitConfig[];
}
