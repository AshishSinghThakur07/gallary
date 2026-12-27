import { SVG_SCENE_CONFIG } from '../config/svgSceneConfig';

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface IsoBoxFaces {
  readonly top: string;
  readonly left: string;
  readonly right: string;
}

/**
 * Pure TypeScript 2:1 isometric projection mapping world coordinates (X, Y, Z)
 * from `sceneConfig.ts` straight onto SVG viewBox space — zero Three.js import.
 *
 * Orientation mirrors the primary 3D establishing camera (`+X, +Y, +Z`):
 * - +X moves down-right
 * - +Z moves down-left
 * - +Y moves straight up
 */
export function projectIso(wx: number, wy: number, wz: number): Point2D {
  const { originX, originY, isoScaleX, isoScaleY, elevationScale } =
    SVG_SCENE_CONFIG.viewBox;
  return {
    x: Number((originX + (wx - wz) * isoScaleX).toFixed(1)),
    y: Number((originY + (wx + wz) * isoScaleY - wy * elevationScale).toFixed(1)),
  };
}

/** Converts an ordered list of 2D points into an SVG polygon/polyline string. */
export function formatPoints(points: readonly Point2D[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(' ');
}

/** Converts world-space vertices into a closed SVG polygon point list. */
export function isoPolygon(
  vertices: ReadonlyArray<readonly [number, number, number]>,
): string {
  return formatPoints(vertices.map(([x, y, z]) => projectIso(x, y, z)));
}

/** Builds an SVG `<path d="...">` string tracing world-space line segments. */
export function isoPath(
  vertices: ReadonlyArray<readonly [number, number, number]>,
  closed = false,
): string {
  if (vertices.length === 0) return '';
  const pts = vertices.map(([x, y, z]) => projectIso(x, y, z));
  const commands = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`);
  if (closed) commands.push('Z');
  return commands.join(' ');
}

/**
 * Generates exact visible Top, Left (+Z facing), and Right (+X facing)
 * isometric polygon strings for any axis-aligned architectural block.
 */
export function isoBoxFaces(
  cx: number,
  baseY: number,
  cz: number,
  width: number,
  height: number,
  depth: number,
): IsoBoxFaces {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const topY = baseY + height;

  const p000 = projectIso(cx - hw, baseY, cz - hd);
  const p100 = projectIso(cx + hw, baseY, cz - hd);
  const p101 = projectIso(cx + hw, baseY, cz + hd);
  const p001 = projectIso(cx - hw, baseY, cz + hd);

  const p010 = projectIso(cx - hw, topY, cz - hd);
  const p110 = projectIso(cx + hw, topY, cz - hd);
  const p111 = projectIso(cx + hw, topY, cz + hd);
  const p011 = projectIso(cx - hw, topY, cz + hd);

  void p000;

  return {
    top: formatPoints([p010, p110, p111, p011]),
    // Front-left face (+Z)
    left: formatPoints([p011, p111, p101, p001]),
    // Front-right face (+X)
    right: formatPoints([p111, p110, p100, p101]),
  };
}
