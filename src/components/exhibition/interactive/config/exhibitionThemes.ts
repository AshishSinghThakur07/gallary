import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from './exhibitionSceneConfig';
import type {
  CameraAnchorSet,
  ExhibitionTheme,
  ExhibitionThemeId,
  StallDimensions,
  Vec3,
} from '../types/exhibition.types';

/**
 * Helper computing collision-safe world-space camera presets derived directly
 * from a stall's world position, yaw rotation, and bounding dimensions.
 * Ensures the camera always stands cleanly in front of the stall facing its
 * signage and central demonstration pedestal with zero wall clipping.
 */
function buildStallCameraAnchors(
  position: Vec3,
  rotationY: number,
  dimensions: StallDimensions,
  fov: number,
  transitionDuration: number,
  angleOffsetRad = 0.24,
): CameraAnchorSet {
  const sinY = Math.sin(rotationY);
  const cosY = Math.cos(rotationY);

  const forwardX = sinY;
  const forwardZ = cosY;

  const camAngle = rotationY + angleOffsetRad;
  const approachX = Math.sin(camAngle);
  const approachZ = Math.cos(camAngle);

  const targetY = Math.min(dimensions.height * 0.56, 1.18);
  const target: Vec3 = [
    Number((position[0] + forwardX * 0.08).toFixed(3)),
    Number(targetY.toFixed(3)),
    Number((position[2] + forwardZ * 0.08).toFixed(3)),
  ];

  // Primary focus framing — balanced distance keeping full header fascia + counter inside viewport
  const primaryDist = 4.65;
  const primary: CameraAnchorSet['primary'] = {
    position: [
      Number((position[0] + approachX * primaryDist).toFixed(3)),
      Number((dimensions.height * 0.96).toFixed(3)),
      Number((position[2] + approachZ * primaryDist).toFixed(3)),
    ],
    target,
    fov,
    transitionDuration,
  };

  // Wider stall overview framing
  const overviewDist = 6.2;
  const overview: CameraAnchorSet['overview'] = {
    position: [
      Number((position[0] + approachX * overviewDist).toFixed(3)),
      Number((dimensions.height * 1.24).toFixed(3)),
      Number((position[2] + approachZ * overviewDist).toFixed(3)),
    ],
    target: [position[0], Number((dimensions.height * 0.52).toFixed(3)), position[2]],
    fov: Math.min(46, fov + 4),
    transitionDuration: 1.0,
  };

  // Close-up framing prepared for Phase 02 engineering demonstrations
  const closeDist = 2.95;
  const closeUp: CameraAnchorSet['closeUp'] = {
    position: [
      Number((position[0] + approachX * closeDist).toFixed(3)),
      Number((dimensions.height * 0.72).toFixed(3)),
      Number((position[2] + approachZ * closeDist).toFixed(3)),
    ],
    target: [
      Number((position[0] + forwardX * 0.14).toFixed(3)),
      0.86,
      Number((position[2] + forwardZ * 0.14).toFixed(3)),
    ],
    fov: Math.max(30, fov - 6),
    transitionDuration: 0.9,
  };

  return {
    overview,
    primary,
    closeUp,
    approachDirection: [
      Number(approachX.toFixed(4)),
      0,
      Number(approachZ.toFixed(4)),
    ],
    retreatDirection: [
      Number((-approachX).toFixed(4)),
      0,
      Number((-approachZ).toFixed(4)),
    ],
  };
}

function makeTheme(config: {
  id: ExhibitionThemeId;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  categories: readonly string[];
  accentColor: string;
  position: Vec3;
  rotationY: number;
  height: number;
  fov: number;
  transitionDuration: number;
  cameraAngleOffset?: number;
  fasciaLines: readonly string[];
  backwallSubtitle: string;
  demoTitle: string;
  demoDuration: number;
  modelAnchors: ExhibitionTheme['modelAnchors'];
}): ExhibitionTheme {
  const code = String(config.order).padStart(2, '0');
  const dimensions: StallDimensions = {
    width: 3.1,
    depth: 1.95,
    height: config.height,
    counterWidth: 1.45,
    counterHeight: 0.68,
    counterDepth: 0.56,
  };

  const cameraAnchors = buildStallCameraAnchors(
    config.position,
    config.rotationY,
    dimensions,
    config.fov,
    config.transitionDuration,
    config.cameraAngleOffset,
  );

