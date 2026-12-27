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
