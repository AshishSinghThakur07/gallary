import * as THREE from 'three';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import type { SignageSpec } from '../types/exhibition.types';

const DISPLAY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.display;
const BODY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.body;

/**
 * Isolated CanvasTexture factory for the Interactive Exhibition.
 * Zero shared state with the cinematic preloader's signage texture cache —
 * every created texture is owned and disposed strictly by its mounting component.
 */
export function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  anisotropy = 8,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Draws the exact geometric site emblem from `public/favicon.svg`. */
function drawInstitutionalEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  const s = size / 48;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);

  // Navy emblem field
  ctx.fillStyle = EXHIBITION_PALETTE.brandNavy;
  ctx.fillRect(0, 0, size, size);

  // Ivory circular frame
  ctx.beginPath();
  ctx.arc(24 * s, 24 * s, 14 * s, 0, Math.PI * 2);
  ctx.strokeStyle = EXHIBITION_PALETTE.ivorySurface;
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  // Signature Orange quarter-arc
  ctx.beginPath();
  ctx.arc(24 * s, 24 * s, 14 * s, -Math.PI / 2, 0);
  ctx.strokeStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.lineWidth = 3.5 * s;
  ctx.stroke();

  // Orange star spokes
  ctx.strokeStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(24 * s, 16.5 * s);
  ctx.lineTo(24 * s, 31.5 * s);
  ctx.moveTo(17.5 * s, 20.25 * s);
  ctx.lineTo(30.5 * s, 27.75 * s);
  ctx.moveTo(17.5 * s, 27.75 * s);
  ctx.lineTo(30.5 * s, 20.25 * s);
  ctx.stroke();

  // Small editorial red reference dot
  ctx.beginPath();
  ctx.arc(11 * s, 37 * s, 3 * s, 0, Math.PI * 2);
  ctx.fillStyle = EXHIBITION_PALETTE.editorialRed;
  ctx.fill();

  ctx.restore();
}

export function drawGateFasciaPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillRect(0, 0, w, h);

  // Thin inset architectural hairline
  ctx.strokeStyle = 'rgba(16, 27, 53, 0.16)';
  ctx.lineWidth = Math.max(2, h * 0.012);
  ctx.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16);

  // Subtle orange datum bar at bottom edge
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.fillRect(h * 0.08, h - h * 0.11, w * 0.14, h * 0.032);

  // Official site emblem on the left side
  const emblemSize = h * 0.56;
  drawInstitutionalEmblem(ctx, h * 0.48, h * 0.5, emblemSize);
}

function drawGateWordmarkLayout(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colorMode: 'color' | 'shadow',
): void {
  ctx.clearRect(0, 0, w, h);
  const fontSize = Math.round(h * 0.42);
  ctx.font = `700 ${fontSize}px ${DISPLAY_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const parts = [
    { text: 'RRGI', fill: EXHIBITION_PALETTE.brandNavy },
    { text: ' ', fill: EXHIBITION_PALETTE.brandNavy },
    { text: 'EXHIBITION', fill: EXHIBITION_PALETTE.brandNavy },
    { text: ' ', fill: EXHIBITION_PALETTE.brandNavy },
    { text: '2026', fill: EXHIBITION_PALETTE.signatureOrange },
  ];

  const totalWidth = parts.reduce((acc, p) => acc + ctx.measureText(p.text).width, 0);
  // Shift slightly right to balance left emblem visually
  let x = (w - totalWidth) / 2 + h * 0.24;
  const y = h * 0.51;

  for (const part of parts) {
    ctx.fillStyle = colorMode === 'shadow' ? 'rgba(10, 17, 32, 0.72)' : part.fill;
    ctx.fillText(part.text, x, y);
    x += ctx.measureText(part.text).width;
  }
}

export function drawGateWordmarkColor(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  drawGateWordmarkLayout(ctx, w, h, 'color');
}

export function drawGateWordmarkShadow(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  drawGateWordmarkLayout(ctx, w, h, 'shadow');
}

export function drawGateRearFace(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(247, 244, 236, 0.16)';
  ctx.lineWidth = Math.max(2, h * 0.012);
  ctx.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16);

  ctx.font = `700 ${Math.round(h * 0.34)}px ${DISPLAY_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillText('RRGI EXHIBITION 2026', w / 2, h * 0.52);
}

export function drawPillarPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  accent: boolean,
): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = accent
    ? EXHIBITION_PALETTE.signatureOrange
    : EXHIBITION_PALETTE.warmIvory;
  ctx.fillRect(w * 0.14, h * 0.04, w * 0.72, h * 0.012);
  ctx.fillRect(w * 0.14, h * 0.948, w * 0.72, h * 0.012);

  const chars = text.split('');
  const stepY = (h * 0.72) / Math.max(1, chars.length);
  const startY = h * 0.14 + stepY / 2;

  ctx.font = `700 ${Math.round(w * 0.56)}px ${DISPLAY_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent
    ? EXHIBITION_PALETTE.signatureOrange
    : EXHIBITION_PALETTE.warmIvory;

  chars.forEach((ch, idx) => {
    ctx.fillText(ch, w / 2, startY + idx * stepY);
  });
}

export function drawStallFascia(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  signage: SignageSpec,
  accentColor: string,
): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);

  // Subtle accent bar on left edge
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, w * 0.016, h);

  // Subtle horizontal datum bottom hairline
  ctx.fillStyle = 'rgba(247, 244, 236, 0.16)';
  ctx.fillRect(w * 0.036, h - Math.max(3, h * 0.04), w * 0.928, Math.max(2, h * 0.016));

