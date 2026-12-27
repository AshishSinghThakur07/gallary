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
 *   7.0–8.0s : Complete laboratory showcase
 */
export function BiotechnologyStallBay({
  materials,
  accentColor,
  castShadow,
  isActive,
  demoTimeRef,
}: BiotechnologyStallBayProps) {
  const turretRef = useRef<THREE.Group>(null);
  const stageRef = useRef<THREE.Group>(null);
  const dnaRef = useRef<THREE.Group>(null);

  const screenTex = useMemo(() => createCanvasTexture(768, 420, drawBiomedScreen, 8), []);

  // Build genuine parametric double-helix backbone TubeGeometries
  const dnaBackbones = useMemo(() => {
    const radius = 0.08;
    const height = 0.54;
    const turns = 1.6;
    const samples = 48;

    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    for (let i = 0; i <= samples; i += 1) {
      const f = i / samples;
      const y = 0.07 + f * height;
      const ang = f * Math.PI * 2 * turns;
      ptsA.push(new THREE.Vector3(Math.cos(ang) * radius, y, Math.sin(ang) * radius));
      ptsB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * radius, y, Math.sin(ang + Math.PI) * radius));
    }

    return {
      strandA: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 48, 0.011, 8, false),
      strandB: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 48, 0.011, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      screenTex.dispose();
      dnaBackbones.strandA.dispose();
      dnaBackbones.strandB.dispose();
    };
  }, [screenTex, dnaBackbones]);

  useFrame(() => {
    const t = isActive ? Math.max(0, Math.min(8, demoTimeRef.current)) : 8;

    // Microscope objective turret rotates smoothly between 3 stops (2.5–3.5s)
    if (turretRef.current) {
      const rotU = easeInOutCubic(range01(t, 2.5, 3.5));
      turretRef.current.rotation.y = rotU * ((Math.PI * 2) / 3);
    }

    // Small, physically plausible stage focus adjustment (clear of objective tips!)
    if (stageRef.current) {
      const focusUp = easeInOutCubic(range01(t, 2.5, 3.0));
      const focusSettle = easeInOutCubic(range01(t, 3.0, 3.5));
      stageRef.current.position.y = lerp(0.15, 0.175, focusUp - focusSettle * 0.45);
    }

    // Controlled DNA double-helix rotation around central axis (4.5–7.2s)
    if (dnaRef.current) {
      const spinU = easeInOutCubic(range01(t, 4.5, 7.2));
      dnaRef.current.rotation.y = spinU * Math.PI * 2.0;
    }
  });
