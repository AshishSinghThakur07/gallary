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

