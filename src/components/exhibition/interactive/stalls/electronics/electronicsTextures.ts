import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';

const DISPLAY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.display;
const BODY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.body;

/** Draws crisp PCB copper traces, silkscreen labels, and component outlines. */
export function drawElectronicsPcbTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#143930';
  ctx.fillRect(0, 0, w, h);

  // Clean horizontal input -> MCU -> RF trace bus
  ctx.strokeStyle = 'rgba(202, 178, 114, 0.62)';
  ctx.lineWidth = 4;
  [0.44, 0.5, 0.56].forEach((row) => {
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * row);
    ctx.lineTo(w * 0.42, h * row);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.58, h * row);
    ctx.lineTo(w * 0.88, h * row);
    ctx.stroke();
  });

  // Silkscreen block frames
  ctx.strokeStyle = 'rgba(240,236,226,0.58)';
  ctx.lineWidth = 3;
  ctx.strokeRect(w * 0.4, h * 0.3, w * 0.2, h * 0.4);
  ctx.strokeRect(w * 0.06, h * 0.35, w * 0.1, h * 0.3);
  ctx.strokeRect(w * 0.82, h * 0.35, w * 0.12, h * 0.3);

  ctx.font = `700 ${Math.round(h * 0.05)}px ${BODY_FONT}`;
  ctx.fillStyle = 'rgba(240,236,226,0.72)';
  ctx.fillText('INPUT', w * 0.06, h * 0.3);
  ctx.fillText('MCU CORE', w * 0.41, h * 0.25);
  ctx.fillText('TX STAGE', w * 0.81, h * 0.3);
}

/** Draws clean conceptual oscilloscope status display (zero fake telemetry numbers). */
export function drawOscilloscopeScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#0F1B2E';
  ctx.fillRect(0, 0, w, h);

  // Subtle calibration grid
  ctx.strokeStyle = 'rgba(200,220,240,0.12)';
  ctx.lineWidth = 1.5;
  for (let gx = 48; gx < w; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, h - 52);
    ctx.stroke();
  }
  for (let gy = 48; gy < h - 52; gy += 56) {
    ctx.beginPath();
    ctx.moveTo(40, gy);
    ctx.lineTo(w - 40, gy);
    ctx.stroke();
  }

  // Clean illustrative sine wave
  ctx.strokeStyle = '#3C7DA8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 48; x < w - 48; x += 4) {
    const phase = ((x - 48) / (w - 96)) * Math.PI * 6;
    const y = h * 0.46 + Math.sin(phase) * (h * 0.16);
    if (x === 48) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.font = `700 ${Math.round(h * 0.075)}px ${DISPLAY_FONT}`;
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillText('CONCEPTUAL SIGNAL PATH', 40, 42);

  ctx.font = `600 ${Math.round(h * 0.056)}px ${BODY_FONT}`;
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.fillText('INPUT  →  PROCESSING  →  WIRELESS TX/RX', 40, h - 22);
}
