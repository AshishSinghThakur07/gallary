import * as THREE from 'three';
import { EVENT } from '@/config/event';
import { INTERNAL_SCENE_TOKENS } from './exhibitionVisualTokens';

type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

interface Entry {
  readonly texture: THREE.CanvasTexture;
  readonly canvas: HTMLCanvasElement;
  readonly draw: DrawFn;
  refCount: number;
}

const cache = new Map<string, Entry>();
let fontsHooked = false;

function hookFonts(): void {
  if (fontsHooked || typeof document === 'undefined' || !document.fonts) return;
  fontsHooked = true;
  void document.fonts.ready.then(() => {
    cache.forEach((entry) => {
      const ctx = entry.canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
      entry.draw(ctx, entry.canvas.width, entry.canvas.height);
      entry.texture.needsUpdate = true;
    });
  });
}

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: CanvasTextAlign = 'left',
): number {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total =
    widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * tracking;
  let cx = x;
  if (align === 'center') cx = x - total / 2;
  else if (align === 'right') cx = x - total;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cx, y);
    cx += widths[idx] + tracking;
  });
  ctx.textAlign = prev;
  return total;
}

/** Exact geometric brand mark matching public/favicon.svg. */
export function drawInternalBrandMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  const { deepNavy, warmIvory, signatureOrange, editorialRed } =
    INTERNAL_SCENE_TOKENS.palette;
  const s = size / 48;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);
  ctx.fillStyle = deepNavy;
  ctx.fillRect(0, 0, 48, 48);
  ctx.strokeStyle = warmIvory;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(24, 24, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = signatureOrange;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(24, 24, 14, -Math.PI / 2, 0);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(24, 16.5);
  ctx.lineTo(24, 31.5);
  ctx.moveTo(17.5, 20.25);
  ctx.lineTo(30.5, 27.75);
  ctx.moveTo(17.5, 27.75);
  ctx.lineTo(30.5, 20.25);
  ctx.stroke();
  ctx.fillStyle = editorialRed;
  ctx.beginPath();
  ctx.arc(11, 37, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function acquireInternalTexture(
  key: string,
  width: number,
  height: number,
  draw: DrawFn,
): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) {
    hit.refCount += 1;
    return hit.texture;
  }
  hookFonts();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  cache.set(key, { texture, canvas, draw, refCount: 1 });
  return texture;
}

export function releaseInternalTexture(key: string): void {
  const entry = cache.get(key);
  if (!entry) return;
  entry.refCount -= 1;
  if (entry.refCount <= 0) {
    entry.texture.dispose();
    cache.delete(key);
  }
}

export function paintFasciaBanner(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  eyebrow?: string,
  variant: 'ivory' | 'navy' = 'ivory',
): void {
  const { deepNavy, industrialNavy, warmIvory, signatureOrange, slateMetal } =
    INTERNAL_SCENE_TOKENS.palette;
  const { display, body } = INTERNAL_SCENE_TOKENS.fonts;
  const isLight = variant === 'ivory';

  ctx.fillStyle = isLight ? warmIvory : deepNavy;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = isLight ? 'rgba(36,51,84,0.22)' : 'rgba(247,244,236,0.22)';
  ctx.lineWidth = Math.max(4, h * 0.028);
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = signatureOrange;
  ctx.fillRect(22, h - 20, w - 44, 7);

  if (eyebrow) {
    ctx.font = `600 ${Math.round(h * 0.14)}px ${body}`;
    ctx.fillStyle = isLight ? slateMetal : 'rgba(247,244,236,0.72)';
    drawTracked(ctx, eyebrow.toUpperCase(), w / 2, h * 0.3, 4, 'center');
  }

  let fs = Math.round(h * (eyebrow ? 0.36 : 0.44));
  ctx.font = `800 ${fs}px ${display}`;
  const maxW = w - 84;
  while (ctx.measureText(title).width + title.length * 4 > maxW && fs > 24) {
    fs -= 2;
    ctx.font = `800 ${fs}px ${display}`;
  }
  ctx.fillStyle = isLight ? industrialNavy : warmIvory;
  drawTracked(ctx, title.toUpperCase(), w / 2, h * (eyebrow ? 0.72 : 0.62), 4, 'center');
}

export function paintGateHeroBanner(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { deepNavy, industrialNavy, warmIvory, signatureOrange } =
    INTERNAL_SCENE_TOKENS.palette;
  const { display } = INTERNAL_SCENE_TOKENS.fonts;
  ctx.fillStyle = warmIvory;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(36,51,84,0.24)';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.fillStyle = signatureOrange;
  ctx.fillRect(260, h - 30, w - 310, 8);
  drawInternalBrandMark(ctx, 136, h / 2, 144);
  ctx.fillStyle = 'rgba(36,51,84,0.26)';
  ctx.fillRect(232, 42, 3, h - 84);

  ctx.font = `800 96px ${display}`;
  const baseW =
    ctx.measureText('RRGI EXHIBITION ').width +
    ctx.measureText('2026').width +
    20 * 6;
  let sx = (w - baseW) / 2 + 95;
  ctx.fillStyle = industrialNavy;
  sx += drawTracked(ctx, 'RRGI ', sx, h * 0.63, 7, 'left') + 16;
  ctx.fillStyle = deepNavy;
  sx += drawTracked(ctx, 'EXHIBITION ', sx, h * 0.63, 6, 'left') + 16;
  ctx.fillStyle = signatureOrange;
  drawTracked(ctx, '2026', sx, h * 0.63, 6, 'left');
}

export function paintVerticalBanner(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topText: string,
  bottomText: string,
): void {
  const { deepNavy, warmIvory, signatureOrange } = INTERNAL_SCENE_TOKENS.palette;
  const { display, body } = INTERNAL_SCENE_TOKENS.fonts;
  ctx.fillStyle = deepNavy;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(247,244,236,0.22)';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 16, w - 28, h - 32);
  ctx.fillStyle = signatureOrange;
  ctx.fillRect(28, 36, w - 56, 10);
  ctx.fillRect(28, h - 46, w - 56, 10);
  drawInternalBrandMark(ctx, w / 2, 140, 96);
  ctx.font = `800 44px ${display}`;
  ctx.fillStyle = warmIvory;
  drawTracked(ctx, topText.toUpperCase(), w / 2, h * 0.52, 4, 'center');
  ctx.font = `600 28px ${body}`;
  ctx.fillStyle = signatureOrange;
  drawTracked(ctx, bottomText.toUpperCase(), w / 2, h * 0.62, 5, 'center');
}

export function paintBookletCover(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { deepNavy, warmIvory, signatureOrange } = INTERNAL_SCENE_TOKENS.palette;
  const { display, body } = INTERNAL_SCENE_TOKENS.fonts;
  ctx.fillStyle = deepNavy;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(247,244,236,0.18)';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, w - 64, h - 64);
  drawInternalBrandMark(ctx, 118, 122, 92);
  ctx.fillStyle = signatureOrange;
  ctx.fillRect(72, 224, 132, 8);
  ctx.font = `600 26px ${body}`;
  ctx.fillStyle = 'rgba(247,244,236,0.72)';
  drawTracked(ctx, 'OFFICIAL PROGRAMME', 72, 286, 5, 'left');
  ctx.font = `800 76px ${display}`;
  ctx.fillStyle = warmIvory;
  drawTracked(ctx, 'RRGI', 72, 410, 6, 'left');
  drawTracked(ctx, 'EXHIBITION', 72, 496, 4, 'left');
  ctx.fillStyle = signatureOrange;
  drawTracked(ctx, '2026', 72, 586, 6, 'left');
  ctx.font = `500 28px ${body}`;
  ctx.fillStyle = warmIvory;
  drawTracked(ctx, 'A DAY OF DISCOVERY', 72, h - 140, 3, 'left');
  ctx.font = `500 22px ${body}`;
  ctx.fillStyle = 'rgba(247,244,236,0.68)';
  drawTracked(ctx, EVENT.venue.toUpperCase(), 72, h - 94, 3, 'left');
}

export function paintBookletInsidePage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  items: ReadonlyArray<{ idx: string; title: string; venue: string }>,
): void {
  const { deepNavy, warmIvory, signatureOrange, slateMetal } =
    INTERNAL_SCENE_TOKENS.palette;
  const { display, body } = INTERNAL_SCENE_TOKENS.fonts;
  ctx.fillStyle = warmIvory;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(16,27,53,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.fillStyle = signatureOrange;
  ctx.fillRect(54, 62, 64, 6);
  ctx.font = `700 26px ${display}`;
  ctx.fillStyle = deepNavy;
  drawTracked(ctx, 'EVENT FLOW', 54, 114, 4, 'left');
  items.forEach((item, idx) => {
    const y = 196 + idx * 140;
    ctx.font = `700 28px ${display}`;
    ctx.fillStyle = signatureOrange;
    ctx.fillText(item.idx, 54, y);
    ctx.font = `700 26px ${display}`;
    ctx.fillStyle = deepNavy;
    ctx.fillText(item.title, 116, y);
    ctx.font = `500 20px ${body}`;
    ctx.fillStyle = slateMetal;
    ctx.fillText(item.venue, 116, y + 36);
    ctx.fillStyle = 'rgba(16,27,53,0.14)';
    ctx.fillRect(54, y + 60, w - 108, 2);
  });
}
