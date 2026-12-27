import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCanvasTexture } from '../../branding/signageCanvas';
import { easeInOutCubic, easeOutCubic, lerp, range01 } from '../../animation/demoMath';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';

export interface SustainabilityStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

function drawSolarCellTexture(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#183052';
  ctx.fillRect(0, 0, w, h);

  // Crisp photovoltaic cell grid + silver busbars
  ctx.strokeStyle = 'rgba(210,224,240,0.42)';
  ctx.lineWidth = 3;
  const cols = 6;
  const rows = 4;
  for (let c = 1; c < cols; c += 1) {
    const x = (c / cols) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r += 1) {
    const y = (r / rows) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(240,236,226,0.18)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < cols; c += 1) {
    const x = ((c + 0.5) / cols) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
}

function drawStorageLabel(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#4A8B5C';
  ctx.fillRect(0, 0, w, 12);
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(h * 0.22)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.display}`;
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillText('ENERGY STORAGE', w / 2, h * 0.36);
  ctx.font = `600 ${Math.round(h * 0.14)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.body}`;
  ctx.fillStyle = '#8AD19F';
  ctx.fillText('RECEIVED · ACTIVE · EV LINK', w / 2, h * 0.68);
}

/**
 * IE-11 — Energy & Sustainability (9.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.3s : Approach renewable microgrid stall
 *   1.3–2.6s : Wind turbine rotor smoothly accelerates around local Z
 *   2.6–3.8s : Single-axis solar panel array pivots toward target tilt
 *   3.8–5.2s : Conceptual energy-flow beads route Wind/Solar -> Storage
 *   5.2–6.5s : Battery storage status bar activates (descriptive states only)
 *   6.5–7.8s : EV charging bollard link activates alongside simplified EV
 *   7.8–9.0s : Turbine slows smoothly & complete stall showcase
 */
export function SustainabilityStallBay({
  materials,
  accentColor,
  castShadow,
  isActive,
  demoTimeRef,
}: SustainabilityStallBayProps) {
