import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';

const DISPLAY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.display;
const BODY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.body;

/** Draws crisp multilayer motherboard PCB copper traces, pads, and socket silkscreen. */
export function drawMotherboardTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#15342B';
  ctx.fillRect(0, 0, w, h);

  // Subtle fiberglass weave grid
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Fine routed copper traces connecting socket to RAM & PCIe zones
  ctx.strokeStyle = 'rgba(182, 160, 108, 0.36)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 10; i += 1) {
    const y = h * 0.25 + i * (h * 0.052);
    ctx.beginPath();
    ctx.moveTo(w * 0.56, y);
    ctx.lineTo(w * 0.68, y);
    ctx.lineTo(w * 0.72, y + (i - 4.5) * 4);
    ctx.lineTo(w * 0.84, y + (i - 4.5) * 4);
    ctx.stroke();
  }

  for (let i = 0; i < 8; i += 1) {
    const x = w * 0.28 + i * (w * 0.04);
    ctx.beginPath();
    ctx.moveTo(x, h * 0.66);
    ctx.lineTo(x, h * 0.8);
    ctx.stroke();
  }

  // White silkscreen CPU socket outline
  ctx.strokeStyle = 'rgba(240,236,226,0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(w * 0.29, h * 0.23, w * 0.26, h * 0.42);

  // Alignment triangle corner
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.beginPath();
  ctx.moveTo(w * 0.3, h * 0.245);
  ctx.lineTo(w * 0.33, h * 0.245);
  ctx.lineTo(w * 0.3, h * 0.295);
  ctx.closePath();
  ctx.fill();

  // Mounting hole rings
  const holes = [
    [0.05, 0.08],
    [0.95, 0.08],
    [0.05, 0.92],
    [0.95, 0.92],
  ];
  holes.forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.arc(w * hx, h * hy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#0D1F19';
    ctx.fill();
    ctx.strokeStyle = '#C9B078';
    ctx.lineWidth = 4;
    ctx.stroke();
  });
