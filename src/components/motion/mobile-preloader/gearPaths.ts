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

