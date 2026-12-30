import { useLayoutEffect, useRef } from 'react';
import { createResonanceSimulation } from './resonanceSimulation';
import { RESONANCE_IDENTITY } from './resonanceConfig';

function parseHex(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const u = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * u);
  const g = Math.round(a[1] + (b[1] - a[1]) * u);
  const bl = Math.round(a[2] + (b[2] - a[2]) * u);
  return `rgb(${r},${g},${bl})`;
}

const WHITE = parseHex('#FFFFFF');
const WARM_WHITE = parseHex('#FFFCF6');
const SOFT_IVORY = parseHex('#F7F4EC');
const LIGHT_ORANGE = parseHex('#FFB45C');
const WARM_ORANGE = parseHex('#FF9828');
const SIGNATURE_ORANGE = parseHex('#FF8500');

/**
 * High-key white-and-orange full-bleed static poster for reduced-motion,
 * loading frames, and WebGL-free browsers. Zero dark/grey/navy pistons.
 */
export function ResonanceFieldFallback() {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#F7F4EC';
    ctx.fillRect(0, 0, w, h);

    // Oversized isometric grid covering all four corners with >=12% overscan
    const n = 58;
    const stepX = 32;
    const stepY = 16;
    const rx = 13.5;
    const ry = 6.75;
    const field = createResonanceSimulation(n, 0.44, { quietCenter: true });
    field.step(2.15, 0);

    // Back-to-front painter's order (py = h*0.54 + (z - x)*stepY ascending)
    for (let z = 0; z < n; z += 1) {
      for (let x = n - 1; x >= 0; x -= 1) {
        const i = z * n + x;
        const hNorm = field.heights[i];
        const oMix = field.orangeMix[i];
        const height = 28 + hNorm * 108;
        const px = w * 0.5 + (x + z - (n - 1)) * stepX;
        const py = h * 0.54 + (z - x) * stepY;

        if (px < -rx * 2.5 || px > w + rx * 2.5 || py - height > h + 40 || py < -60) continue;

        // Smoothly interpolate BOTH cap and shaft together — zero floating cap seams
        let capFill: string;
        let shaftLeft: string;
        let shaftMid: string;
        let shaftRight: string;
        if (oMix <= 0.01) {
          const wTone = Math.min(1, hNorm * 1.15);
          capFill = mixRgb(WARM_WHITE, WHITE, wTone);
          shaftLeft = mixRgb(SOFT_IVORY, WARM_WHITE, 0.35);
          shaftMid = WHITE_HEX;
          shaftRight = mixRgb(SOFT_IVORY, WARM_WHITE, 0.15);
        } else if (oMix < 0.5) {
          const u = oMix * 2;
          capFill = mixRgb(WARM_WHITE, LIGHT_ORANGE, u);
          shaftLeft = mixRgb(SOFT_IVORY, LIGHT_ORANGE, u * 0.85);
          shaftMid = mixRgb(WHITE, LIGHT_ORANGE, u * 0.9);
          shaftRight = mixRgb(SOFT_IVORY, WARM_ORANGE, u * 0.85);
        } else {
          const u = (oMix - 0.5) * 2;
          capFill = mixRgb(LIGHT_ORANGE, SIGNATURE_ORANGE, u);
          shaftLeft = mixRgb(LIGHT_ORANGE, WARM_ORANGE, u);
          shaftMid = mixRgb(WARM_ORANGE, SIGNATURE_ORANGE, u * 0.65);
          shaftRight = mixRgb(WARM_ORANGE, SIGNATURE_ORANGE, u);
        }

        const shaftGrad = ctx.createLinearGradient(px - rx, 0, px + rx, 0);
        shaftGrad.addColorStop(0, shaftLeft);
        shaftGrad.addColorStop(0.36, shaftMid);
        shaftGrad.addColorStop(1, shaftRight);

        // Cylinder shaft
        ctx.fillStyle = shaftGrad;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI);
        ctx.lineTo(px - rx, py - height);
        ctx.lineTo(px + rx, py - height);
        ctx.closePath();
        ctx.fill();

        // Matching beveled cap ellipse
        ctx.beginPath();
        ctx.ellipse(px, py - height, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = capFill;
        ctx.fill();
        ctx.strokeStyle =
          oMix > 0.35 ? 'rgba(255, 252, 246, 0.42)' : 'rgba(247, 244, 236, 0.85)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }, []);

  return (
    <canvas
      ref={ref}
      width={1440}
      height={900}
      className="size-full object-cover"
      role="img"
      aria-label={RESONANCE_IDENTITY.accessibilityDescription}
    />
  );
}

const WHITE_HEX = '#FFFFFF';
