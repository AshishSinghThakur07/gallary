import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCanvasTexture } from '../../branding/signageCanvas';
import { easeInOutCubic, lerp, range01 } from '../../animation/demoMath';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';

export interface BiotechnologyStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

function drawBiomedScreen(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#0F2224';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(45,140,133,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.font = `700 ${Math.round(h * 0.08)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.display}`;
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillText('BIOLOGICAL RESEARCH MODEL', 40, 62);

  ctx.font = `600 ${Math.round(h * 0.058)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.body}`;
  ctx.fillStyle = '#5BB8B0';
  ctx.fillText('Optical Bench (Microscope)  |  Molecular Scale (DNA)', 40, 120);

  // Subtle decorative helix schematic
  ctx.strokeStyle = '#5BB8B0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 60; x < w - 60; x += 6) {
    const p = ((x - 60) / (w - 120)) * Math.PI * 4;
    const y = h * 0.56 + Math.sin(p) * 34;
    if (x === 60) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.beginPath();
  for (let x = 60; x < w - 60; x += 6) {
    const p = ((x - 60) / (w - 120)) * Math.PI * 4;
    const y = h * 0.56 - Math.sin(p) * 34;
    if (x === 60) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.font = `600 ${Math.round(h * 0.052)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.body}`;
  ctx.fillStyle = 'rgba(240,236,226,0.68)';
  ctx.fillText('Educational Visualization — Separate Scale Models', 40, h - 34);
}

/**
 * IE-10 — Biotechnology & Healthcare (8.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.2s : Approach clean laboratory stall
 *   1.2–2.5s : Optical microscope focus
 *   2.5–3.5s : Objective turret rotates cleanly between lens positions + stage focus
 *   3.5–4.5s : Laboratory display schematic highlights optical vs molecular scale
 *   4.5–7.0s : Parametric DNA double-helix rotates smoothly on central plinth
