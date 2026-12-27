import { PLATFORM_CONFIG } from '../config/platformConfig';
import { BOOTH_CONFIGS, SCENE_DIMENSIONS } from '../config/sceneConfig';
import type { BoothConfig, Vec3 } from '../types/scene.types';

export interface FloorPanelSpec {
  readonly id: string;
  readonly position: Vec3;
  readonly width: number;
  readonly depth: number;
}

export interface BoothAttachmentPoint {
  readonly boothId: BoothConfig['id'];
  readonly code: BoothConfig['code'];
  readonly zoneSlug: BoothConfig['zoneSlug'];
  /** Booth center at finished pad top surface (AN-06 mount point). */
  readonly origin: Vec3;
  readonly floorY: number;
  readonly rotationY: number;
  /** Four pad corners in world XZ at `floorY`. */
  readonly corners: readonly [Vec3, Vec3, Vec3, Vec3];
  /** Rear structural wall attachment midpoint. */
  readonly rearWallAnchor: Vec3;
  /** Center position for AN-07 exhibit pedestal mounting. */
  readonly exhibitCenter: Vec3;
}

export interface PlatformAttachments {
  readonly floorTopY: number;
  readonly boothFloorTopY: number;
  readonly walkwayCenterZ: number;
  readonly entranceCenter: Vec3;
  readonly robotOperatingArea: {
    readonly center: Vec3;
    readonly width: number;
    readonly depth: number;
  };
  readonly booths: Readonly<Record<BoothConfig['id'], BoothAttachmentPoint>>;
}

/**
 * Computes the 4 modular gallery floor panels flanking the central walkway
 * (rear-left, rear-right, front-left, front-right) with clean architectural seams
 * and zero overlap.
 */
export function buildFloorPanelSpecs(): readonly FloorPanelSpec[] {
  const { platformWidth, platformDepth, mainAisleWidth } = SCENE_DIMENSIONS;
  const { floorBottom, floorHeight } = PLATFORM_CONFIG.elevations;
  const seam = PLATFORM_CONFIG.floorSeamGap;
  const yCenter = floorBottom + floorHeight / 2;

  const sideDepth = (platformDepth - mainAisleWidth - seam * 2) / 2;
  const halfPanelWidth = (platformWidth - seam * 3) / 2;
  const zOffset = mainAisleWidth / 2 + seam + sideDepth / 2;
  const xOffset = seam / 2 + halfPanelWidth / 2;

  return [
    {
      id: 'panel-rear-left',
      position: [-xOffset, yCenter, -zOffset],
      width: halfPanelWidth,
      depth: sideDepth,
    },
    {
      id: 'panel-rear-right',
      position: [xOffset, yCenter, -zOffset],
      width: halfPanelWidth,
      depth: sideDepth,
    },
    {
      id: 'panel-front-left',
      position: [-xOffset, yCenter, zOffset],
      width: halfPanelWidth,
      depth: sideDepth,
    },
    {
      id: 'panel-front-right',
      position: [xOffset, yCenter, zOffset],
      width: halfPanelWidth,
      depth: sideDepth,
    },
  ];
}

/**
 * Generates exact shared attachment coordinates for AN-06 (stalls), AN-07
 * (scientific exhibits), and AN-08 (robotic assembly) so downstream modules
 * mount directly onto the platform without recalculating heights.
 */
export function computePlatformAttachments(): PlatformAttachments {
  const { floorTop, boothFloorTop } = PLATFORM_CONFIG.elevations;
  const hd = SCENE_DIMENSIONS.platformDepth / 2;

  const boothMap = {} as Record<BoothConfig['id'], BoothAttachmentPoint>;

  BOOTH_CONFIGS.forEach((booth) => {
    const [bx, , bz] = booth.position;
    const hw = booth.footprint[0] / 2;
    const hdBooth = booth.footprint[1] / 2;
    const rearDir = booth.row === 'rear' ? -1 : 1;

    boothMap[booth.id] = {
      boothId: booth.id,
      code: booth.code,
      zoneSlug: booth.zoneSlug,
      origin: [bx, boothFloorTop, bz],
      floorY: boothFloorTop,
      rotationY: booth.rotationY,
      corners: [
        [bx - hw, boothFloorTop, bz - hdBooth],
        [bx + hw, boothFloorTop, bz - hdBooth],
        [bx + hw, boothFloorTop, bz + hdBooth],
        [bx - hw, boothFloorTop, bz + hdBooth],
      ],
      rearWallAnchor: [bx, boothFloorTop, bz + rearDir * hdBooth],
      exhibitCenter: [bx, boothFloorTop + booth.pedestalHeight, bz],
    };
  });

  return {
    floorTopY: floorTop,
    boothFloorTopY: boothFloorTop,
    walkwayCenterZ: 0,
    entranceCenter: [0, floorTop, hd],
    robotOperatingArea: {
      center: [1.8, floorTop, -0.35],
      width: 5.4,
      depth: 2.2,
    },
    booths: boothMap,
  };
}

/** Exported constant attachment registry consumed by future AN-06/07/08 stages. */
export const PLATFORM_ATTACHMENTS: PlatformAttachments = computePlatformAttachments();
