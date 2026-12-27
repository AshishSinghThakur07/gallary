import { ROBOT_DIMENSIONS, ROBOT_PLACEMENT_CONFIG } from '../config/roboticsConfig';
import { SCENE_DIMENSIONS } from '../config/sceneConfig';
import { STALL_CONFIG } from '../config/stallConfig';

export interface ExhibitionBoundingBox {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  readonly centerY: number;
}

export interface ExhibitionBoundsSet {
  readonly completed: ExhibitionBoundingBox;
  readonly animatedEnvelope: ExhibitionBoundingBox;
}

function finalizeBox(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
): ExhibitionBoundingBox {
  return {
    minX: Number(minX.toFixed(2)),
    maxX: Number(maxX.toFixed(2)),
    minY: Number(minY.toFixed(2)),
    maxY: Number(maxY.toFixed(2)),
    minZ: Number(minZ.toFixed(2)),
    maxZ: Number(maxZ.toFixed(2)),
    width: Number((maxX - minX).toFixed(2)),
    height: Number((maxY - minY).toFixed(2)),
    depth: Number((maxZ - minZ).toFixed(2)),
    centerY: Number(((minY + maxY) * 0.5).toFixed(2)),
  };
}

let cachedBounds: ExhibitionBoundsSet | null = null;

/**
 * Precomputed configuration-derived bounds for the complete exhibition world
 * (zero per-frame `THREE.Box3.setFromObject()` traversal cost).
 *
 * Includes:
 * - Architectural platform & plinth depth
 * - Rear booth height & entrance gateway beam
 * - Robotic arm maximum reach envelope
 * - Animated overhead frame/gateway drop margins
 */
export function getExhibitionBounds(): ExhibitionBoundsSet {
  if (cachedBounds) return cachedBounds;

  const halfW = SCENE_DIMENSIONS.platformWidth * 0.5;
  const halfD = SCENE_DIMENSIONS.platformDepth * 0.5;
  const gatewayTopY =
    SCENE_DIMENSIONS.platformThickness +
    STALL_CONFIG.gateway.clearanceHeight +
    STALL_CONFIG.gateway.beamHeight;
  const rearBoothTopY =
    SCENE_DIMENSIONS.platformThickness + STALL_CONFIG.heightByRow.rear + 0.35;
  const maxStaticTopY = Math.max(gatewayTopY, rearBoothTopY);

  const robotMaxReachY =
    ROBOT_PLACEMENT_CONFIG.robotWorldPos[1] +
    ROBOT_DIMENSIONS.shoulderY +
    ROBOT_DIMENSIONS.upperArmLength +
    ROBOT_DIMENSIONS.forearmLength * 0.65;

  const completed = finalizeBox(
    -halfW,
    halfW,
    0,
    maxStaticTopY,
    -halfD,
    halfD + STALL_CONFIG.gateway.zOffsetFromPlatformEdge,
  );

  const animatedEnvelope = finalizeBox(
    -halfW - 0.3,
    halfW + 0.3,
    -0.25,
    Math.max(
      maxStaticTopY + Math.max(STALL_CONFIG.offsets.frameDropY, STALL_CONFIG.offsets.gatewayDropY),
      robotMaxReachY,
    ),
    -halfD - 0.3,
    halfD + STALL_CONFIG.gateway.zOffsetFromPlatformEdge + 0.35,
  );

  cachedBounds = { completed, animatedEnvelope };
  return cachedBounds;
}
