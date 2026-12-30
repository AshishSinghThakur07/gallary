import { useLayoutEffect, useRef } from 'react';
import { createResonanceSimulation } from './resonanceSimulation';
import { RESONANCE_IDENTITY } from './resonanceConfig';

// Paint the opening pose once. Reduced motion and WebGL-free browsers keep this poster.
export function ResonanceFieldFallback() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const n = 24;
    const field = createResonanceSimulation(n);
    field.step(1.65, 0, 'wave');
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const shaft = ctx.createLinearGradient(-12, 0, 12, 0);
    shaft.addColorStop(0, '#c3bcac');
    shaft.addColorStop(.28, '#fffdf6');
    shaft.addColorStop(.76, '#d4cebf');
    shaft.addColorStop(1, '#a09889');

    // Paint back to front along the two diagonals of the isometric grid.
    for (let z = 0; z < n; z++) {
      for (let x = n - 1; x >= 0; x--) {
        const i = z * n + x;
        const height = 20 + field.heights[i] * 155;
        const energy = field.energy[i];
        ctx.save();
        ctx.translate(600 + (x + z - n + 1) * 24, 480 + (z - x) * 12);
        ctx.fillStyle = shaft;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI);
        ctx.lineTo(-12, -height);
        ctx.lineTo(12, -height);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, -height, 12, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = energy > .75 ? '#ff8500' : energy > .46 ? '#384563' : '#ece8df';
        ctx.fill();
        ctx.strokeStyle = '#ffffff80';
        ctx.stroke();
        ctx.restore();
      }
    }
  }, []);

  return (
    <canvas ref={ref} width={1200} height={800} className="size-full object-contain"
      role="img" aria-label={RESONANCE_IDENTITY.accessibilityDescription} />
  );
}
