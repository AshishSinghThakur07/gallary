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

  // Zone label badge on left
  ctx.font = `700 ${Math.round(h * 0.22)}px ${BODY_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.fillText(signage.zoneLabel, w * 0.045, h * 0.16);

  ctx.font = `600 ${Math.round(h * 0.15)}px ${BODY_FONT}`;
  ctx.fillStyle = 'rgba(247, 244, 236, 0.65)';
  ctx.fillText('RRGI 2026', w * 0.045, h * 0.52);

  // Vertical rule separating zone tag and title
  ctx.fillStyle = 'rgba(247, 244, 236, 0.22)';
  ctx.fillRect(w * 0.205, h * 0.2, Math.max(2, w * 0.002), h * 0.58);

  // Crisp single- or two-line uppercase discipline title
  const lines = signage.fasciaLines;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;

  if (lines.length === 1) {
    const titleSize = Math.round(h * 0.36);
    ctx.font = `700 ${titleSize}px ${DISPLAY_FONT}`;
    ctx.fillText(lines[0], w * 0.235, h * 0.49, w * 0.72);
  } else {
    const titleSize = Math.round(h * 0.27);
    ctx.font = `700 ${titleSize}px ${DISPLAY_FONT}`;
    ctx.fillText(lines[0], w * 0.235, h * 0.34, w * 0.72);
    ctx.fillText(lines[1], w * 0.235, h * 0.68, w * 0.72);
  }
}

export function drawStallBackwall(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  signage: SignageSpec,
  accentColor: string,
): void {
  ctx.fillStyle = '#EAE5D9';
  ctx.fillRect(0, 0, w, h);

  // Architectural drafting hairlines (restrained engineering aesthetic)
  ctx.strokeStyle = 'rgba(16, 27, 53, 0.08)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let gx = step; gx < w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = step; gy < h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Outer perimeter frame
  ctx.strokeStyle = 'rgba(16, 27, 53, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Subtle accent strip
  ctx.fillStyle = accentColor;
  ctx.fillRect(52, 52, 86, 8);

  // Zone identifier
  ctx.font = `700 ${Math.round(h * 0.075)}px ${BODY_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = EXHIBITION_PALETTE.brandNavy;
  ctx.fillText(signage.zoneLabel, 52, 74);

  // Discipline headline (left-aligned editorial composition)
  ctx.fillStyle = EXHIBITION_PALETTE.brandNavy;
  const lines = signage.fasciaLines;
  const fs = lines.length === 1 ? Math.round(h * 0.14) : Math.round(h * 0.115);
  ctx.font = `700 ${fs}px ${DISPLAY_FONT}`;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 52, 134 + idx * (fs * 1.12), w - 104);
  });

  // Subtitle tags below
  ctx.font = `600 ${Math.round(h * 0.056)}px ${BODY_FONT}`;
  ctx.fillStyle = 'rgba(16, 27, 53, 0.65)';
  ctx.fillText(signage.backwallSubtitle, 52, h - 98, w - 104);

  // Bottom institutional footer line
  ctx.fillStyle = 'rgba(16, 27, 53, 0.45)';
  ctx.font = `600 ${Math.round(h * 0.048)}px ${BODY_FONT}`;
  ctx.fillText('RRGI EXHIBITION 2026', 52, h - 62);
}

export function drawCounterPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  label: string,
  accentColor: string,
): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, w, h * 0.1);

  ctx.font = `700 ${Math.round(h * 0.34)}px ${DISPLAY_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillText(label, w / 2, h * 0.56, w * 0.9);
}

export function drawFloorZoneCode(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  code: string,
  accentColor: string,
): void {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(247, 244, 236, 0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = accentColor;
  ctx.fillRect(16, h - 22, w - 32, 8);

  ctx.font = `700 ${Math.round(h * 0.44)}px ${DISPLAY_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(247, 244, 236, 0.85)';
  ctx.fillText(`Z${code}`, w / 2, h * 0.44);
}
