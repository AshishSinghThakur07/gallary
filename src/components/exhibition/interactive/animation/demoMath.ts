import type { Vec3 } from '../types/exhibition.types';

/**
 * Shared deterministic easing & interpolation helpers used by every Phase 02
 * demonstration evaluator. Pure math — zero side effects, zero callbacks,
 * guaranteeing seek(t) produces the exact same visual state as playback.
 */
export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function range01(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

export function smoothstep01(x: number): number {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
}

export function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(x: number): number {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutQuad(x: number): number {
  const c = clamp01(x);
  return 1 - (1 - c) * (1 - c);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Transforms a stall-local position into world coordinates given stall pos & yaw. */
export function localToWorld(
  local: Vec3,
  stallPos: Vec3,
  rotY: number,
): [number, number, number] {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return [
    stallPos[0] + local[0] * c + local[2] * s,
    stallPos[1] + local[1],
    stallPos[2] - local[0] * s + local[2] * c,
  ];
}
