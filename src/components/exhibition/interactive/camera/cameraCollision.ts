import * as THREE from 'three';
import { EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import { EXHIBITION_THEMES } from '../config/exhibitionThemes';
import type { Vec3 } from '../types/exhibition.types';

export interface SafeCameraBounds {
  readonly minY: number;
  readonly maxY: number;
  readonly minDistance: number;
  readonly maxDistance: number;
}

export const CAMERA_COLLISION_BOUNDS: SafeCameraBounds = {
  minY: 0.72,
  maxY: 13.5,
  minDistance: 1.75,
  maxDistance: 19.5,
};

export function clampCameraAboveFloor(pos: THREE.Vector3): THREE.Vector3 {
  if (pos.y < CAMERA_COLLISION_BOUNDS.minY) pos.y = CAMERA_COLLISION_BOUNDS.minY;
  if (pos.y > CAMERA_COLLISION_BOUNDS.maxY) pos.y = CAMERA_COLLISION_BOUNDS.maxY;
  return pos;
}

function pointToSegmentDistXZ(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

/**
 * Checks whether a straight XZ chord between `from` and `to` passes close to
 * any stall plinth or the Main Entrance Gate pillars.
 */
export function pathIntersectsHallGeometry(from: Vec3, to: Vec3): boolean {
  for (const theme of EXHIBITION_THEMES) {
    const sx = theme.transform.position[0];
    const sz = theme.transform.position[2];
    const d = pointToSegmentDistXZ(sx, sz, from[0], from[2], to[0], to[2]);
    // Avoid clearing inside a stall footprint (width 3.1, depth 1.95)
    if (d < 1.95) {
      return true;
    }
  }
