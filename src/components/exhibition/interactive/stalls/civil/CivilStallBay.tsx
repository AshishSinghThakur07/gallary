import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { createCanvasTexture } from '../../branding/signageCanvas';
import { easeOutCubic, lerp, range01 } from '../../animation/demoMath';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';

export interface CivilStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

function drawLoadPlaque(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.fillRect(0, 0, w, 12);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.font = `700 ${Math.round(h * 0.28)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.display}`;
  ctx.fillText('ILLUSTRATIVE LOAD PATH', w / 2, h * 0.44);
  ctx.fillStyle = 'rgba(240,236,226,0.72)';
  ctx.font = `600 ${Math.round(h * 0.17)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.body}`;
  ctx.fillText('DECK  →  GIRDERS  →  PIERS  →  FOUNDATIONS', w / 2, h * 0.74);
}

/**
 * IE-09 — Civil Engineering (9.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.3s : Approach architectural model
 *   1.3–2.5s : Foundations & end abutments settle
 *   2.5–4.0s : Piers, bearings & steel girders assemble
 *   4.0–5.4s : Bridge deck slabs, asphalt road & safety barriers seat
 *   5.4–6.8s : Illustrative load path arrows travel deck -> piers -> foundations
 *   6.8–7.8s : Secondary building structural frame rises cleanly
 *   7.8–9.0s : Complete civil engineering stall reveal
 */
export function CivilStallBay({
  materials,
  castShadow,
  isActive,
  demoTimeRef,
}: CivilStallBayProps) {
  const foundationsRef = useRef<THREE.Group>(null);
  const piersRef = useRef<THREE.Group>(null);
  const girdersRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const loadArrowsRef = useRef<THREE.Group>(null);
  const floorRefs = useRef<(THREE.Group | null)[]>([]);

  const plaqueTex = useMemo(() => createCanvasTexture(768, 160, drawLoadPlaque, 8), []);

  useEffect(() => {
    return () => {
      plaqueTex.dispose();
    };
  }, [plaqueTex]);

  useFrame(() => {
    const t = isActive ? Math.max(0, Math.min(9, demoTimeRef.current)) : 9;

    if (foundationsRef.current) {
      const u = easeOutCubic(range01(t, 1.3, 2.3));
      foundationsRef.current.position.y = lerp(0.18, 0, u);
      foundationsRef.current.visible = t >= 1.2 || !isActive;
    }

    if (piersRef.current) {
      const u = easeOutCubic(range01(t, 2.5, 3.4));
      piersRef.current.position.y = lerp(0.32, 0, u);
      piersRef.current.visible = t >= 2.4 || !isActive;
    }
