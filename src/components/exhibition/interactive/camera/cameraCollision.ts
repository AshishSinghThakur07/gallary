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

  const gate = EXHIBITION_SCENE_CONFIG.entranceGate;
  const gateColX = gate.spanWidth / 2 + gate.columnWidth / 2;
  for (const gx of [-gateColX, gateColX]) {
    if (pointToSegmentDistXZ(gx, gate.position[2], from[0], from[2], to[0], to[2]) < 0.85) {
      return true;
    }
  }

  return false;
}

/**
 * Builds a collision-safe, smooth arc-like CatmullRomCurve3 transitioning
 * between two world-space camera positions without slicing through stall walls
 * or the Main Entrance Gate.
 */
export function buildSafeTransitionSpline(
  from: Vec3,
  to: Vec3,
): THREE.CatmullRomCurve3 {
  const start = new THREE.Vector3(from[0], from[1], from[2]);
  const end = new THREE.Vector3(to[0], to[1], to[2]);
  const dist = start.distanceTo(end);

  const mid = start.clone().lerp(end, 0.5);
  const crossesStructure = pathIntersectsHallGeometry(from, to);

  // Pull midpoint gently toward the open central plaza and lift over canopies when crossing
  const plazaPull = Math.min(0.45, dist * 0.04);
  mid.x *= 1 - plazaPull * 0.35;
  mid.z = Math.max(mid.z, 0.45);
  mid.y = Math.max(
    Math.max(start.y, end.y) + (crossesStructure ? 1.55 : Math.min(0.75, dist * 0.08)),
    crossesStructure ? 3.55 : 2.15,
  );
  clampCameraAboveFloor(mid);

  return new THREE.CatmullRomCurve3([start, mid, end], false, 'centripetal', 0.5);
}

/**
 * Computes a collision-safe transition duration scaled gently by travel distance
 * (`1.2–1.9s`, snapped to `0s` when reduced motion is enabled).
 */
export function computeTransitionDuration(
  from: Vec3,
  to: Vec3,
  reducedMotion: boolean,
): number {
  if (reducedMotion) return 0;
  const d = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  return Math.max(1.2, Math.min(1.9, 1.05 + d * 0.065));
}
