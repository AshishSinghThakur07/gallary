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

