import * as THREE from 'three';
import { BLUEPRINT_CONFIG, BLUEPRINT_QUALITY_DETAILS } from '../config/blueprintConfig';
import { BOOTH_CONFIGS, SCENE_DIMENSIONS } from '../config/sceneConfig';
import type { RenderingQualityTier } from '../types/entrance.types';
import type { BoothConfig } from '../types/scene.types';
import { clamp01 } from './animationUtils';

export interface SampledPolyline {
  readonly points: readonly THREE.Vector3[];
  readonly cumulativeLengths: readonly number[];
  readonly totalLength: number;
}

/**
 * Generates precomputed major and minor drafting-grid BufferGeometries
 * bounded tightly around the exhibition footprint (never infinite full-screen noise).
 */
export function buildDraftingGridGeometries(tier: RenderingQualityTier): {
  majorGeo: THREE.BufferGeometry;
  minorGeo: THREE.BufferGeometry;
} {
  const detail = BLUEPRINT_QUALITY_DETAILS[tier];
  const halfExtentX = SCENE_DIMENSIONS.platformWidth / 2 + 2.4;
  const halfExtentZ = SCENE_DIMENSIONS.platformDepth / 2 + 2.4;
  const majorStep = SCENE_DIMENSIONS.gridSpacing * 2;
  const minorStep = majorStep / Math.max(1, detail.minorDivisionsPerMajor);

  const majorPts: number[] = [];
  const minorPts: number[] = [];

  const yMajor = SCENE_DIMENSIONS.groundPlaneY + BLUEPRINT_CONFIG.elevations.majorGrid;
  const yMinor = SCENE_DIMENSIONS.groundPlaneY + BLUEPRINT_CONFIG.elevations.minorGrid;

  const isMultipleOfMajor = (val: number) =>
    Math.abs(val / majorStep - Math.round(val / majorStep)) < 0.001;

  const pushAxisLines = (
    halfExtent: number,
    perpHalf: number,
    isXAxis: boolean,
  ) => {
    const start = -Math.floor(halfExtent / minorStep) * minorStep;
    const end = Math.floor(halfExtent / minorStep) * minorStep;
    for (let v = start; v <= end + 0.0001; v += minorStep) {
      const cleanV = Number(v.toFixed(4));
      const target = isMultipleOfMajor(cleanV) ? majorPts : minorPts;
      const y = isMultipleOfMajor(cleanV) ? yMajor : yMinor;
      if (!isMultipleOfMajor(cleanV) && !detail.showMinorGrid) continue;
      if (isMultipleOfMajor(cleanV) && !detail.showMajorGrid) continue;

      if (isXAxis) {
        target.push(cleanV, y, -perpHalf, cleanV, y, perpHalf);
      } else {
        target.push(-perpHalf, y, cleanV, perpHalf, y, cleanV);
      }
    }
  };

  pushAxisLines(halfExtentX, halfExtentZ, true);
  pushAxisLines(halfExtentZ, halfExtentX, false);

  const majorGeo = new THREE.BufferGeometry();
  majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorPts, 3));

  const minorGeo = new THREE.BufferGeometry();
  minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorPts, 3));

  return { majorGeo, minorGeo };
}

/**
 * Builds the continuous perimeter drafting path starting at the right edge of
 * the front entrance opening, tracing around the entire platform, and closing
 * at the left edge of the entrance opening.
 */
export function buildExhibitionPerimeter(): {
  geometry: THREE.BufferGeometry;
  polyline: SampledPolyline;
} {
  const hw = SCENE_DIMENSIONS.platformWidth / 2;
  const hd = SCENE_DIMENSIONS.platformDepth / 2;
  const openingHalf = Math.min(hw - 1, BLUEPRINT_CONFIG.entranceOpeningWidth / 2);
  const y = SCENE_DIMENSIONS.groundPlaneY + BLUEPRINT_CONFIG.elevations.perimeter;

  const points: THREE.Vector3[] = [
    new THREE.Vector3(openingHalf, y, hd),
    new THREE.Vector3(hw, y, hd),
    new THREE.Vector3(hw, y, -hd),
    new THREE.Vector3(-hw, y, -hd),
    new THREE.Vector3(-hw, y, hd),
    new THREE.Vector3(-openingHalf, y, hd),
  ];

  // Subdivide long edges lightly so drawRange + drawing head interpolate uniformly
  const dense: THREE.Vector3[] = [];
  const stepSize = 0.25;
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const segLen = a.distanceTo(b);
    const subdivisions = Math.max(1, Math.ceil(segLen / stepSize));
    for (let s = 0; s < subdivisions; s += 1) {
      dense.push(new THREE.Vector3().lerpVectors(a, b, s / subdivisions));
    }
  }
  dense.push(points[points.length - 1].clone());

  const cumulativeLengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < dense.length; i += 1) {
    total += dense[i - 1].distanceTo(dense[i]);
    cumulativeLengths.push(total);
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(dense);
  geometry.setDrawRange(0, 0);

  return {
    geometry,
    polyline: { points: dense, cumulativeLengths, totalLength: total },
  };
}

/**
 * Samples a world-space point along a precomputed polyline without allocating
 * new Vector3 instances during animation frames.
 */
export function samplePolylineAtProgress(
  polyline: SampledPolyline,
  progress: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const { points, cumulativeLengths, totalLength } = polyline;
  if (points.length === 0) return out.set(0, 0, 0);

  const clamped = clamp01(progress);
  const targetDist = clamped * totalLength;

  if (clamped <= 0) return out.copy(points[0]);
  if (clamped >= 1) return out.copy(points[points.length - 1]);

  let low = 0;
  let high = cumulativeLengths.length - 1;
  while (low < high - 1) {
    const mid = (low + high) >> 1;
    if (cumulativeLengths[mid] <= targetDist) low = mid;
    else high = mid;
  }

  const d0 = cumulativeLengths[low];
  const d1 = cumulativeLengths[high];
  const alpha = d1 > d0 ? (targetDist - d0) / (d1 - d0) : 0;
  return out.lerpVectors(points[low], points[high], alpha);
}

/**
 * Generates booth outer perimeter and optional inner exhibit boundary lines
 * directly from AN-02 BOOTH_CONFIGS (zero duplicated booth coordinates).
 */
export function buildBoothLineGeometry(
  booth: BoothConfig,
  inset = 0,
): THREE.BufferGeometry {
  const [bx, , bz] = booth.position;
  const hw = Math.max(0.2, booth.footprint[0] / 2 - inset);
  const hd = Math.max(0.2, booth.footprint[1] / 2 - inset);
  const y =
    SCENE_DIMENSIONS.groundPlaneY +
    BLUEPRINT_CONFIG.elevations.booths +
    (inset > 0 ? 0.001 : 0);

  const corners = [
    new THREE.Vector3(bx - hw, y, bz - hd),
    new THREE.Vector3(bx + hw, y, bz - hd),
    new THREE.Vector3(bx + hw, y, bz + hd),
    new THREE.Vector3(bx - hw, y, bz + hd),
    new THREE.Vector3(bx - hw, y, bz - hd),
  ];

  // Uniformly subdivide so drawRange progresses smoothly around all 4 sides
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < corners.length - 1; i += 1) {
    const a = corners[i];
    const b = corners[i + 1];
    const steps = 8;
    for (let s = 0; s < steps; s += 1) {
      pts.push(new THREE.Vector3().lerpVectors(a, b, s / steps));
    }
  }
  pts.push(corners[corners.length - 1].clone());

  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  geo.setDrawRange(0, 0);
  return geo;
}

/**
 * Builds the central walkway circulation boundary lines plus restrained
 * alignment ticks leading inward from the main entrance.
 */
export function buildWalkwayGeometries(includeTicks: boolean): {
  railGeo: THREE.BufferGeometry;
  tickGeo: THREE.BufferGeometry;
} {
  const hw = SCENE_DIMENSIONS.platformWidth / 2;
  const hd = SCENE_DIMENSIONS.platformDepth / 2;
  const aisleHalf = SCENE_DIMENSIONS.mainAisleWidth / 2;
  const y = SCENE_DIMENSIONS.groundPlaneY + BLUEPRINT_CONFIG.elevations.walkway;

  const railPts: number[] = [];
  const steps = 16;
  const pushSubdividedLine = (x0: number, z0: number, x1: number, z1: number) => {
    for (let i = 0; i < steps; i += 1) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      railPts.push(
        x0 + (x1 - x0) * t0,
        y,
        z0 + (z1 - z0) * t0,
        x0 + (x1 - x0) * t1,
        y,
        z0 + (z1 - z0) * t1,
      );
    }
  };

  // Horizontal central aisle rails
  pushSubdividedLine(-hw + 0.3, -aisleHalf, hw - 0.3, -aisleHalf);
  pushSubdividedLine(-hw + 0.3, aisleHalf, hw - 0.3, aisleHalf);
  // Subtle entrance throat lines into the aisle
  pushSubdividedLine(-aisleHalf, hd, -aisleHalf, aisleHalf);
  pushSubdividedLine(aisleHalf, hd, aisleHalf, aisleHalf);

  const railGeo = new THREE.BufferGeometry();
  railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPts, 3));
  railGeo.setDrawRange(0, 0);

  const tickPts: number[] = [];
  if (includeTicks) {
    // Centerline subtle directional cadence ticks along main aisle
    for (let x = -hw + 1.2; x <= hw - 1.2; x += 1.6) {
      tickPts.push(x, y + 0.001, -0.22, x, y + 0.001, 0.22);
    }
    // Center spine ticks from entrance inward
    for (let z = hd - 0.6; z >= aisleHalf + 0.4; z -= 0.7) {
      tickPts.push(-0.24, y + 0.001, z, 0.24, y + 0.001, z);
    }
  }

  const tickGeo = new THREE.BufferGeometry();
  tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
  tickGeo.setDrawRange(0, 0);

  return { railGeo, tickGeo };
}

/**
 * Generates restrained corner L-brackets and booth-center crosshairs at
 * genuine architectural coordinates (zero random decorative clutter).
 */
export function buildConstructionMarkersGeometry(): THREE.BufferGeometry {
  const hw = SCENE_DIMENSIONS.platformWidth / 2;
  const hd = SCENE_DIMENSIONS.platformDepth / 2;
  const arm = BLUEPRINT_CONFIG.markerBracketLength;
  const y = SCENE_DIMENSIONS.groundPlaneY + BLUEPRINT_CONFIG.elevations.markers;
  const pts: number[] = [];

  // Platform corner brackets (offset slightly outward for crisp drafting feel)
  const pad = 0.22;
  const corners: Array<[number, number, number, number]> = [
    [-hw - pad, -hd - pad, 1, 1],
    [hw + pad, -hd - pad, -1, 1],
    [hw + pad, hd + pad, -1, -1],
    [-hw - pad, hd + pad, 1, -1],
  ];

  corners.forEach(([cx, cz, dx, dz]) => {
    pts.push(cx, y, cz, cx + dx * arm, y, cz);
    pts.push(cx, y, cz, cx, y, cz + dz * arm);
  });

  // Small crosshairs marking each booth center (future exhibit anchor)
  const cross = 0.16;
  BOOTH_CONFIGS.forEach((booth) => {
    const [bx, , bz] = booth.position;
    pts.push(bx - cross, y, bz, bx + cross, y, bz);
    pts.push(bx, y, bz - cross, bx, y, bz + cross);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

/**
 * Updates a line geometry drawRange from normalized progress [0..1].
 * Safe under any vertex count with zero per-frame allocations.
 */
export function applyDrawProgress(
  geometry: THREE.BufferGeometry,
  progress: number,
): void {
  const position = geometry.getAttribute('position');
  if (!position) return;
  const total = position.count;
  const count = Math.round(total * clamp01(progress));
  geometry.setDrawRange(0, count);
}
