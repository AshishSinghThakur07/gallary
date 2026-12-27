import { CAMERA_CONSTRAINTS, SCENE_DIMENSIONS } from '../config/sceneConfig';
import type { BoothConfig, Vec3 } from '../types/scene.types';

/**
 * Pure spatial math helpers for the isometric exhibition environment.
 * Intentionally free of runtime `three` imports so config/hooks stay lightweight.
 */

export function computeResponsiveFov(
  baseFov: number,
  viewportWidth: number,
): number {
  if (viewportWidth < 640) {
    return Number((baseFov * CAMERA_CONSTRAINTS.mobileFovMultiplier).toFixed(2));
  }
  if (viewportWidth < 1024) {
    return Number((baseFov * CAMERA_CONSTRAINTS.tabletFovMultiplier).toFixed(2));
  }
  return baseFov;
}

export function computeClampedDpr(
  maxDpr: number,
  devicePixelRatio?: number,
): number {
  const raw =
    typeof devicePixelRatio === 'number'
      ? devicePixelRatio
      : typeof window !== 'undefined'
        ? window.devicePixelRatio || 1
        : 1;
  return Math.max(1, Math.min(maxDpr, raw));
}

export function isWithinPlatformBounds(
  point: Vec3,
  margin = 0.25,
): boolean {
  const halfW = SCENE_DIMENSIONS.platformWidth / 2 - margin;
  const halfD = SCENE_DIMENSIONS.platformDepth / 2 - margin;
  return Math.abs(point[0]) <= halfW && Math.abs(point[2]) <= halfD;
}

export function addVec3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function resolveBoothExhibitWorldPosition(
  booth: BoothConfig,
  localOffset: Vec3,
): Vec3 {
  const cos = Math.cos(booth.rotationY);
  const sin = Math.sin(booth.rotationY);
  const rx = localOffset[0] * cos + localOffset[2] * sin;
  const rz = -localOffset[0] * sin + localOffset[2] * cos;
  return [
    Number((booth.position[0] + rx).toFixed(3)),
    Number((booth.position[1] + localOffset[1]).toFixed(3)),
    Number((booth.position[2] + rz).toFixed(3)),
  ];
}

export function distanceVec3(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
