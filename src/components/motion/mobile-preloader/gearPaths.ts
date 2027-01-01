/**
 * Pure parametric involute-style spur gear generator for the mobile preloader.
 * Ensures mathematically exact pitch circles, center distances, and phase
 * alignment so interlocking gears remain genuinely meshed across the entire
 * animation cycle. Zero runtime dependencies.
 */

export interface GearGeometrySpec {
  readonly teeth: number;
  readonly module: number;
  readonly phaseRad: number;
}

export function buildSpurGearPath({ teeth, module: m, phaseRad }: GearGeometrySpec): string {
  const pitchR = (m * teeth) / 2;
  const outerR = pitchR + 0.9 * m;
  const rootR = pitchR - 1.12 * m;
  const step = (Math.PI * 2) / teeth;

  const pt = (r: number, a: number) =>
    `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;

  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const center = phaseRad + i * step;
    const a0 = center - 0.5 * step; // valley center start
    const a1 = center - 0.29 * step; // root flank start
    const a2 = center - 0.145 * step; // addendum start
    const a3 = center + 0.145 * step; // addendum end
    const a4 = center + 0.29 * step; // root flank end

    if (i === 0) {
      parts.push(`M${pt(rootR, a0)}`);
    } else {
      parts.push(`L${pt(rootR, a0)}`);
    }
    parts.push(`L${pt(rootR, a1)}`);
    parts.push(`L${pt(outerR, a2)}`);
    parts.push(`L${pt(outerR, a3)}`);
    parts.push(`L${pt(rootR, a4)}`);
  }
  parts.push('Z');
  return parts.join('');
}

export function buildSpokeRingPositions(
  count: number,
  radius: number,
  offsetRad = 0,
): Array<{ x: number; y: number }> {
  return Array.from({ length: count }, (_, i) => {
    const a = offsetRad + (i * Math.PI * 2) / count;
    return {
      x: Number((Math.cos(a) * radius).toFixed(2)),
      y: Number((Math.sin(a) * radius).toFixed(2)),
    };
  });
}

/* Precomputed 3-gear precision drive train inside portrait viewBox 0 0 320 390.
   Module m = 3.2 -> R1 = 28.8 (18T), R2 = 19.2 (12T), R3 = 19.2 (12T).
   Center-to-center distance d = R1 + R2 = 48.0. */
const MODULE = 3.2;
const Z_MAIN = 18;
const Z_PINION = 12;
const R_MAIN = (MODULE * Z_MAIN) / 2; // 28.8
const R_PINION = (MODULE * Z_PINION) / 2; // 19.2
const DIST = R_MAIN + R_PINION; // 48.0

const MAIN_X = 160;
const MAIN_Y = 82;

const ANGLE_RIGHT = (-16 * Math.PI) / 180;
const ANGLE_LEFT = (164 * Math.PI) / 180;

export const MOBILE_GEAR_TRAIN = {
  main: {
    cx: MAIN_X,
    cy: MAIN_Y,
    pitchR: R_MAIN,
    teeth: Z_MAIN,
    path: buildSpurGearPath({ teeth: Z_MAIN, module: MODULE, phaseRad: ANGLE_RIGHT }),
    holes: buildSpokeRingPositions(6, 15.8, Math.PI / 6),
  },
  right: {
    cx: Number((MAIN_X + Math.cos(ANGLE_RIGHT) * DIST).toFixed(2)),
    cy: Number((MAIN_Y + Math.sin(ANGLE_RIGHT) * DIST).toFixed(2)),
    pitchR: R_PINION,
    teeth: Z_PINION,
    path: buildSpurGearPath({
      teeth: Z_PINION,
      module: MODULE,
      phaseRad: ANGLE_RIGHT + Math.PI + Math.PI / Z_PINION,
    }),
    holes: buildSpokeRingPositions(4, 9.6, 0),
  },
  left: {
    cx: Number((MAIN_X + Math.cos(ANGLE_LEFT) * DIST).toFixed(2)),
    cy: Number((MAIN_Y + Math.sin(ANGLE_LEFT) * DIST).toFixed(2)),
    pitchR: R_PINION,
    teeth: Z_PINION,
    path: buildSpurGearPath({
      teeth: Z_PINION,
      module: MODULE,
      // ANGLE_LEFT = ANGLE_RIGHT + Math.PI, which is 9 tooth-pitches away on 18T (exact tooth!)
      phaseRad: ANGLE_LEFT + Math.PI + Math.PI / Z_PINION,
    }),
    holes: buildSpokeRingPositions(4, 9.6, Math.PI / 4),
  },
} as const;
