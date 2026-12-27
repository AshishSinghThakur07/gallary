import * as THREE from 'three';
import type { ExhibitThemeId } from '../config/exhibitConfig';
import {
  exhibitionBranding,
  type StallBrandingSpec,
} from './ExhibitionBranding';

type DrawFn = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) => void;

interface CachedTextureEntry {
  readonly texture: THREE.CanvasTexture;
  readonly canvas: HTMLCanvasElement;
  readonly draw: DrawFn;
  refCount: number;
}

const textureCache = new Map<string, CachedTextureEntry>();
let fontsListenerAttached = false;

function ensureFontReadyRedraw(): void {
  if (fontsListenerAttached || typeof document === 'undefined' || !document.fonts) {
    return;
  }
  fontsListenerAttached = true;
  void document.fonts.ready.then(() => {
    textureCache.forEach((entry) => {
      const ctx = entry.canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
      entry.draw(ctx, entry.canvas.width, entry.canvas.height);
      entry.texture.needsUpdate = true;
    });
  });
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: CanvasTextAlign = 'left',
): number {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * trackingPx;

  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right') cursorX = x - totalWidth;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + trackingPx;
  });
  ctx.textAlign = prevAlign;
  return totalWidth;
}

function measureTrackedWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  trackingPx: number,
): number {
  const chars = Array.from(text);
  return (
    chars.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) +
    Math.max(0, chars.length - 1) * trackingPx
  );
}

/**
 * Draws the exact existing RRGI geometric site emblem from `public/favicon.svg`
 * verbatim with zero invented marks or distortion.
 */
function drawOfficialBrandMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  const s = size / 48;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);

  ctx.fillStyle = exhibitionBranding.palette.deepNavy;
  ctx.fillRect(0, 0, 48, 48);

  ctx.strokeStyle = exhibitionBranding.palette.ivory;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(24, 24, 14, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = exhibitionBranding.palette.orange;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'butt';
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

  ctx.fillStyle = exhibitionBranding.palette.red;
  ctx.beginPath();
  ctx.arc(11, 37, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function acquireSignageTexture(
  key: string,
  width: number,
  height: number,
  draw: DrawFn,
  options: { srgb?: boolean; anisotropy?: number } = {},
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) {
    existing.refCount += 1;
    return existing.texture;
  }

  ensureFontReadyRedraw();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace =
    options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.anisotropy = options.anisotropy ?? 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  textureCache.set(key, { texture, canvas, draw, refCount: 1 });
  return texture;
}

export function releaseSignageTexture(key: string): void {
  const entry = textureCache.get(key);
  if (!entry) return;
  entry.refCount -= 1;
  if (entry.refCount <= 0) {
    entry.texture.dispose();
    textureCache.delete(key);
  }
}

/* -------------------------------------------------------------------------- */
/* MAIN ENTRANCE GATE FASCIA                                                   */
/* -------------------------------------------------------------------------- */

function renderGateWordmark(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: 'color' | 'side' | 'shadow',
): void {
  const { display } = exhibitionBranding.fontFamily;
  const { navy, orange, deepNavy } = exhibitionBranding.palette;

  const fontRRGI = `700 104px ${display}`;
  const fontEXH = `800 112px ${display}`;
  const fontYear = `800 110px ${display}`;
  const gapWord = 42;
  const trackRRGI = 10;
  const trackEXH = 7;
  const trackYear = 6;

  ctx.font = fontRRGI;
  const wRRGI = measureTrackedWidth(ctx, 'RRGI', trackRRGI);
  ctx.font = fontEXH;
  const wEXH = measureTrackedWidth(ctx, 'EXHIBITION', trackEXH);
  ctx.font = fontYear;
  const wYear = measureTrackedWidth(ctx, '2026', trackYear);

  // Offset slightly right of center so the left official mark balances visually
  const groupW = wRRGI + gapWord + wEXH + gapWord + wYear;
  const startX = (w - groupW) / 2 + 114;
  const baselineY = h * 0.655;

  ctx.save();
  if (mode === 'shadow') {
    ctx.shadowColor = 'rgba(16, 27, 53, 0.42)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 9;
  }

  ctx.font = fontRRGI;
  ctx.fillStyle = mode === 'color' ? navy : mode === 'side' ? '#17223B' : 'rgba(16,27,53,0.45)';
  drawTrackedText(ctx, 'RRGI', startX, baselineY, trackRRGI, 'left');

  ctx.font = fontEXH;
  ctx.fillStyle = mode === 'color' ? deepNavy : mode === 'side' ? '#17223B' : 'rgba(16,27,53,0.45)';
  drawTrackedText(
    ctx,
    'EXHIBITION',
    startX + wRRGI + gapWord,
    baselineY,
    trackEXH,
    'left',
  );

  ctx.font = fontYear;
  ctx.fillStyle = mode === 'color' ? orange : mode === 'side' ? '#B85F00' : 'rgba(16,27,53,0.38)';
  drawTrackedText(
    ctx,
    '2026',
    startX + wRRGI + gapWord + wEXH + gapWord,
    baselineY,
    trackYear,
    'left',
  );
  ctx.restore();
}

export function drawGateFasciaBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { ivory, navy, orange } = exhibitionBranding.palette;

  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural border hairline framing the fascia plaque
  ctx.strokeStyle = 'rgba(36, 51, 84, 0.22)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 16, w - 36, h - 32);

  // Bottom signature orange datum rule spanning right of the emblem
  ctx.fillStyle = orange;
  ctx.fillRect(284, h - 34, w - 348, 8);

  // Thin industrial navy rule accent on the right margin
  ctx.fillStyle = navy;
  ctx.fillRect(w - 64, 38, 8, h - 76);

  // Exact verified site geometric emblem (from public/favicon.svg)
  drawOfficialBrandMark(ctx, 148, h / 2, 168);

  // Clean vertical hairline separating emblem from primary typography
  ctx.fillStyle = 'rgba(36, 51, 84, 0.28)';
  ctx.fillRect(256, 48, 3, h - 96);
}

export function drawGateWordmarkColor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  renderGateWordmark(ctx, w, h, 'color');
}

export function drawGateWordmarkSide(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  renderGateWordmark(ctx, w, h, 'side');
}

export function drawGateWordmarkShadow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  renderGateWordmark(ctx, w, h, 'shadow');
}

export function drawGateRearFace(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { ivory, navy, orange } = exhibitionBranding.palette;
  const { display } = exhibitionBranding.fontFamily;
  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(36, 51, 84, 0.18)';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 16, w - 36, h - 32);
  ctx.fillStyle = orange;
  ctx.fillRect(w * 0.2, h - 34, w * 0.6, 7);

  ctx.font = `700 84px ${display}`;
  ctx.fillStyle = navy;
  ctx.textAlign = 'center';
  drawTrackedText(ctx, exhibitionBranding.eventName, w / 2, h * 0.63, 9, 'center');
}

/* -------------------------------------------------------------------------- */
/* ENTRANCE PILLAR VERTICAL PLATES                                             */
/* -------------------------------------------------------------------------- */

export function drawPillarVerticalPlate(
  text: string,
  highlightOrange: boolean,
): DrawFn {
  return (ctx, w, h) => {
    const { deepNavy, ivory, orange } = exhibitionBranding.palette;
    const { display } = exhibitionBranding.fontFamily;
    ctx.fillStyle = deepNavy;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(247, 244, 236, 0.2)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 12, w - 20, h - 24);

    // Restrained orange end bar
    ctx.fillStyle = orange;
    ctx.fillRect(28, 34, w - 56, 8);
    ctx.fillRect(28, h - 42, w - 56, 8);

    const chars = Array.from(text);
    const usableH = h - 180;
    const step = usableH / Math.max(1, chars.length);
    ctx.font = `800 104px ${display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = highlightOrange ? orange : ivory;

    chars.forEach((ch, idx) => {
      ctx.fillText(ch, w / 2, 96 + step * idx + step / 2);
    });
  };
}

/* -------------------------------------------------------------------------- */
/* PLATFORM FRONT THRESHOLD BRANDING                                           */
/* -------------------------------------------------------------------------- */

export function drawPlatformEdgePlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { deepNavy, ivory, orange } = exhibitionBranding.palette;
  const { display } = exhibitionBranding.fontFamily;

  ctx.fillStyle = deepNavy;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = orange;
  ctx.fillRect(36, h / 2 - 8, 16, 16);
  ctx.fillRect(w - 52, h / 2 - 8, 16, 16);

  ctx.font = `700 44px ${display}`;
  ctx.fillStyle = ivory;
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, exhibitionBranding.eventName, w / 2, h / 2 + 2, 12, 'center');
}

/* -------------------------------------------------------------------------- */
/* STALL HEADER PANELS                                                         */
/* -------------------------------------------------------------------------- */

export function drawStallHeaderTexture(spec: StallBrandingSpec): DrawFn {
  return (ctx, w, h) => {
    const { ivory, navy, deepNavy, orange, metal } = exhibitionBranding.palette;
    const { display, body } = exhibitionBranding.fontFamily;

    ctx.fillStyle = ivory;
    ctx.fillRect(0, 0, w, h);

    // Slim navy frame border
    ctx.strokeStyle = navy;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Signature orange left vertical anchor strip
    ctx.fillStyle = orange;
    ctx.fillRect(20, 22, 14, h - 44);

    // Small stall identifier + institutional tag row
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 28px ${display}`;
    ctx.fillStyle = orange;
    drawTrackedText(ctx, spec.stallId, 58, h * 0.27, 4, 'left');

    ctx.font = `600 20px ${body}`;
    ctx.fillStyle = metal;
    drawTrackedText(ctx, 'RRGI 2026', w - 42, h * 0.26, 3, 'right');

    // Thin divider rule beneath eyebrow
    ctx.fillStyle = 'rgba(36, 51, 84, 0.16)';
    ctx.fillRect(58, h * 0.34, w - 100, 2);

    // Dominant uppercase exhibit category name (scaled cleanly to always fit)
    const maxW = w - 104;
    const tracking = spec.category.length > 18 ? 2 : 4;
    let fontSize = Math.round(h * 0.34);
    ctx.font = `800 ${fontSize}px ${display}`;
    while (measureTrackedWidth(ctx, spec.category, tracking) > maxW && fontSize > 26) {
      fontSize -= 2;
      ctx.font = `800 ${fontSize}px ${display}`;
    }
    ctx.fillStyle = deepNavy;
    drawTrackedText(ctx, spec.category, 58, h * 0.72, tracking, 'left');

    // Subtle supporting department line
    ctx.font = `500 20px ${body}`;
    ctx.fillStyle = metal;
    drawTrackedText(ctx, spec.subtitle.toUpperCase(), 58, h * 0.9, 1.5, 'left');
  };
}

/* -------------------------------------------------------------------------- */
/* STALL BACKWALL PRINTED VINYL GRAPHICS                                       */
/* -------------------------------------------------------------------------- */

function drawTechnicalDiagram(
  ctx: CanvasRenderingContext2D,
  theme: ExhibitThemeId,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const line = 'rgba(247, 244, 236, 0.56)';
  const faint = 'rgba(247, 244, 236, 0.18)';
  const orange = exhibitionBranding.palette.orange;

  ctx.save();
  ctx.translate(x, y);

  // Clean drafting frame border
  ctx.strokeStyle = faint;
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, w, h);

  // Subtle cross-axis reference ticks
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  ctx.strokeStyle = line;
  ctx.lineWidth = 4;
  ctx.lineCap = 'square';

  switch (theme) {
    case 'robotics': {
      // Articulated 2-link kinematic joint elevation diagram
      const bx = w * 0.28;
      const by = h * 0.8;
      const sx = bx;
      const sy = h * 0.62;
      const ex = w * 0.5;
      const ey = h * 0.3;
      const wx = w * 0.74;
      const wy = h * 0.44;
      ctx.fillStyle = faint;
      ctx.fillRect(bx - 42, by - 14, 84, 28);
      ctx.beginPath();
      ctx.moveTo(bx, by - 14);
      ctx.lineTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.strokeStyle = orange;
      ctx.beginPath();
      ctx.arc(sx, sy, 28, -Math.PI * 0.7, -Math.PI * 0.2);
      ctx.stroke();
      [
        [sx, sy, 14],
        [ex, ey, 11],
        [wx, wy, 9],
      ].forEach(([cx, cy, r]) => {
        ctx.fillStyle = exhibitionBranding.palette.navyPlate;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = line;
        ctx.stroke();
      });
      // Parallel gripper jaws
      ctx.beginPath();
      ctx.moveTo(wx, wy + 12);
      ctx.lineTo(wx, wy + 36);
      ctx.moveTo(wx - 16, wy + 36);
      ctx.lineTo(wx + 16, wy + 36);
      ctx.moveTo(wx - 16, wy + 36);
      ctx.lineTo(wx - 16, wy + 56);
      ctx.moveTo(wx + 16, wy + 36);
      ctx.lineTo(wx + 16, wy + 56);
      ctx.stroke();
      break;
    }
    case 'renewable-energy': {
      // Wind turbine elevation + solar array grid
      const tx = w * 0.34;
      const ty = h * 0.44;
      ctx.beginPath();
      ctx.moveTo(tx, h * 0.84);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((a) => {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + Math.sin(a) * 66, ty - Math.cos(a) * 66);
        ctx.stroke();
      });
      ctx.fillStyle = orange;
      ctx.beginPath();
      ctx.arc(tx, ty, 8, 0, Math.PI * 2);
      ctx.fill();
      // Solar array rectangle
      const px = w * 0.54;
      const py = h * 0.56;
      const pw = w * 0.32;
      const ph = h * 0.24;
      ctx.strokeRect(px, py, pw, ph);
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(px + (pw * i) / 4, py);
        ctx.lineTo(px + (pw * i) / 4, py + ph);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(px, py + ph / 2);
      ctx.lineTo(px + pw, py + ph / 2);
      ctx.stroke();
      break;
    }
    case 'space-satellite': {
      // Orbital ellipse + satellite bus + solar wings
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.28);
      ctx.strokeStyle = faint;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.38, h * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = orange;
      ctx.beginPath();
      ctx.arc(w * 0.26, -h * 0.14, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Satellite body centered
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeStyle = line;
      ctx.strokeRect(cx - 24, cy - 24, 48, 48);
      ctx.strokeRect(cx - 98, cy - 14, 64, 28);
      ctx.strokeRect(cx + 34, cy - 14, 64, 28);
      ctx.fillStyle = orange;
      ctx.beginPath();
      ctx.arc(cx, cy + 40, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'electronics': {
      // Microprocessor package & orthogonal PCB bus traces
      const cx = w / 2;
      const cy = h / 2;
      const sz = 78;
      ctx.strokeRect(cx - sz / 2, cy - sz / 2, sz, sz);
      ctx.strokeStyle = orange;
      ctx.strokeRect(cx - 22, cy - 22, 44, 44);
      ctx.strokeStyle = line;
      ctx.lineWidth = 3;
      [-26, 0, 26].forEach((offset) => {
        // Left & right leads
        ctx.beginPath();
        ctx.moveTo(cx - sz / 2, cy + offset);
        ctx.lineTo(cx - sz / 2 - 48, cy + offset);
        ctx.moveTo(cx + sz / 2, cy + offset);
        ctx.lineTo(cx + sz / 2 + 48, cy + offset);
        // Top & bottom leads
        ctx.moveTo(cx + offset, cy - sz / 2);
        ctx.lineTo(cx + offset, cy - sz / 2 - 40);
        ctx.moveTo(cx + offset, cy + sz / 2);
        ctx.lineTo(cx + offset, cy + sz / 2 + 40);
        ctx.stroke();
      });
      break;
    }
    case 'smart-infrastructure': {
      // Cable-stayed bridge elevation diagram
      const deckY = h * 0.66;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, deckY);
      ctx.lineTo(w * 0.9, deckY);
      ctx.stroke();
      [w * 0.34, w * 0.66].forEach((px) => {
        ctx.beginPath();
        ctx.moveTo(px, h * 0.82);
        ctx.lineTo(px, h * 0.24);
        ctx.stroke();
        ctx.lineWidth = 2;
        [0.14, 0.22, 0.3].forEach((span, idx) => {
          ctx.beginPath();
          ctx.moveTo(px, h * (0.28 + idx * 0.08));
          ctx.lineTo(px - w * span * 0.65, deckY);
          ctx.moveTo(px, h * (0.28 + idx * 0.08));
          ctx.lineTo(px + w * span * 0.65, deckY);
          ctx.stroke();
        });
        ctx.lineWidth = 4;
      });
      ctx.strokeStyle = orange;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, deckY + 12);
      ctx.lineTo(w * 0.9, deckY + 12);
      ctx.stroke();
      break;
    }
    case 'computing': {
      // Minimal symmetric compute rack & bus schematic
      const rackW = 72;
      const rackH = 128;
      const gap = 28;
      const startX = (w - (rackW * 3 + gap * 2)) / 2;
      const topY = h * 0.22;
      for (let i = 0; i < 3; i += 1) {
        const rx = startX + i * (rackW + gap);
        ctx.strokeRect(rx, topY, rackW, rackH);
        for (let row = 0; row < 4; row += 1) {
          ctx.fillStyle = row === 1 && i === 1 ? orange : faint;
          ctx.fillRect(rx + 12, topY + 18 + row * 26, rackW - 24, 10);
        }
      }
      ctx.strokeStyle = orange;
      ctx.beginPath();
      ctx.moveTo(startX + rackW / 2, topY + rackH + 24);
      ctx.lineTo(startX + rackW * 2.5 + gap * 2, topY + rackH + 24);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function drawStallBackwallTexture(spec: StallBrandingSpec): DrawFn {
  return (ctx, w, h) => {
    const { navyPlate, ivory, orange, mutedIvory } = exhibitionBranding.palette;
    const { display, body } = exhibitionBranding.fontFamily;

    ctx.fillStyle = navyPlate;
    ctx.fillRect(0, 0, w, h);

    // Subtle interior frame border
    ctx.strokeStyle = 'rgba(247, 244, 236, 0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Top eyebrow bar
    ctx.fillStyle = orange;
    ctx.fillRect(58, h * 0.13, 52, 6);

    ctx.font = `600 ${Math.round(Math.min(28, h * 0.068))}px ${display}`;
    ctx.fillStyle = mutedIvory;
    drawTrackedText(ctx, `${spec.stallId}  ·  ${exhibitionBranding.eventName}`, 126, h * 0.145 + 6, 4, 'left');

    // Category headline (left column)
    const leftMaxW = w * 0.54;
    const wallTrack = spec.category.length > 18 ? 2 : 4;
    let fontSize = Math.round(Math.min(82, h * 0.165));
    ctx.font = `800 ${fontSize}px ${display}`;
    while (measureTrackedWidth(ctx, spec.category, wallTrack) > leftMaxW && fontSize > 24) {
      fontSize -= 2;
      ctx.font = `800 ${fontSize}px ${display}`;
    }
    ctx.fillStyle = ivory;
    drawTrackedText(ctx, spec.category, 58, h * 0.44, wallTrack, 'left');

    // Thin orange divider rule
    ctx.fillStyle = orange;
    ctx.fillRect(58, h * 0.51, 114, 5);

    // Concise supporting manifesto
    ctx.font = `500 ${Math.round(Math.min(32, h * 0.072))}px ${body}`;
    ctx.fillStyle = ivory;
    drawTrackedText(ctx, spec.manifesto, 58, h * 0.65, 1, 'left');

    // Quiet department subtitle
    ctx.font = `400 ${Math.round(Math.min(24, h * 0.056))}px ${body}`;
    ctx.fillStyle = mutedIvory;
    drawTrackedText(ctx, spec.subtitle, 58, h * 0.77, 0.5, 'left');

    // Right column technical schematic diagram (square-aspect centered cleanly)
    const diagH = h * 0.68;
    const diagW = Math.min(w * 0.34, diagH * 1.18);
    drawTechnicalDiagram(ctx, spec.theme, w - 58 - diagW, (h - diagH) / 2, diagW, diagH);
  };
}

/* -------------------------------------------------------------------------- */
/* EXHIBIT COUNTER & PEDESTAL IDENTIFICATION PLATES                            */
/* -------------------------------------------------------------------------- */

export function drawExhibitPlateTexture(
  stallId: string,
  title: string,
  compact = false,
): DrawFn {
  return (ctx, w, h) => {
    const { deepNavy, ivory, orange, mutedIvory } = exhibitionBranding.palette;
    const { display } = exhibitionBranding.fontFamily;

    ctx.fillStyle = deepNavy;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = orange;
    ctx.fillRect(0, 0, 14, h);

    ctx.font = `700 ${compact ? 38 : 34}px ${display}`;
    ctx.fillStyle = orange;
    drawTrackedText(ctx, stallId, 34, h * 0.38, 4, 'left');

    ctx.font = `600 20px ${display}`;
    ctx.fillStyle = mutedIvory;
    drawTrackedText(ctx, 'RRGI', w - 28, h * 0.36, 3, 'right');

    const maxW = w - 62;
    let size = compact ? 36 : 38;
    ctx.font = `700 ${size}px ${display}`;
    while (measureTrackedWidth(ctx, title, 2) > maxW && size > 24) {
      size -= 2;
      ctx.font = `700 ${size}px ${display}`;
    }
    ctx.fillStyle = ivory;
    drawTrackedText(ctx, title, 34, h * 0.76, 2, 'left');
  };
}

/* -------------------------------------------------------------------------- */
/* FLOOR WAYFINDING VINYL                                                      */
/* -------------------------------------------------------------------------- */

export function drawFloorEntryVinyl(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { deepNavy, orange } = exhibitionBranding.palette;
  const { display } = exhibitionBranding.fontFamily;

  ctx.clearRect(0, 0, w, h);

  // Subtle matte directional chevron arrow pointing into the exhibition (-Z / up)
  ctx.strokeStyle = orange;
  ctx.lineWidth = 14;
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 44, 112);
  ctx.lineTo(w / 2, 62);
  ctx.lineTo(w / 2 + 44, 112);
  ctx.stroke();

  ctx.font = `800 84px ${display}`;
  ctx.fillStyle = deepNavy;
  ctx.globalAlpha = 0.78;
  drawTrackedText(ctx, exhibitionBranding.entrance.floorEntryLabel, w / 2, 232, 22, 'center');
  ctx.globalAlpha = 1;
}

export function drawFloorBoothMarker(stallId: string, arrowUp: boolean): DrawFn {
  return (ctx, w, h) => {
    const { deepNavy, orange } = exhibitionBranding.palette;
    const { display } = exhibitionBranding.fontFamily;

    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = orange;
    ctx.fillRect(w / 2 - 44, arrowUp ? 20 : h - 28, 88, 8);

    ctx.font = `700 84px ${display}`;
    ctx.fillStyle = deepNavy;
    ctx.globalAlpha = 0.62;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, stallId, w / 2, h / 2 + 2, 10, 'center');
    ctx.globalAlpha = 1;
  };
}

/* -------------------------------------------------------------------------- */
/* ROBOTIC ARM INDUSTRIAL DECALS                                               */
/* -------------------------------------------------------------------------- */

export function drawRobotArmDecal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { deepNavy, orange, metal } = exhibitionBranding.palette;
  const { display } = exhibitionBranding.fontFamily;

  ctx.clearRect(0, 0, w, h);

  // Clean subtle machined identification stencil (no fake manufacturer logo)
  ctx.fillStyle = orange;
  ctx.fillRect(14, 24, 12, h - 48);

  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 58px ${display}`;
  ctx.fillStyle = deepNavy;
  drawTrackedText(ctx, exhibitionBranding.robot.institution, 40, 96, 5, 'left');

  ctx.font = `600 21px ${display}`;
  ctx.fillStyle = metal;
  drawTrackedText(ctx, 'ROBOTICS', 40, 146, 3, 'left');
  drawTrackedText(ctx, 'LAB', 40, 174, 3, 'left');

  ctx.fillStyle = 'rgba(16, 27, 53, 0.24)';
  ctx.fillRect(40, 198, w - 64, 3);

  ctx.font = `700 44px ${display}`;
  ctx.fillStyle = deepNavy;
  drawTrackedText(ctx, exhibitionBranding.robot.unitId, 40, 260, 4, 'left');
}

export function drawRobotUnitTag(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const { ivory, orange } = exhibitionBranding.palette;
  const { display } = exhibitionBranding.fontFamily;

  ctx.fillStyle = exhibitionBranding.palette.charcoal;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = orange;
  ctx.fillRect(0, 0, w, 10);

  ctx.font = `800 64px ${display}`;
  ctx.fillStyle = ivory;
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, exhibitionBranding.robot.unitId, w / 2, h / 2 + 8, 8, 'center');
}
