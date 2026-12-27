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

    if (girdersRef.current) {
      const u = easeOutCubic(range01(t, 3.1, 4.0));
      girdersRef.current.position.y = lerp(0.36, 0, u);
      girdersRef.current.visible = t >= 3.0 || !isActive;
    }

    if (deckRef.current) {
      const u = easeOutCubic(range01(t, 4.0, 5.4));
      deckRef.current.position.y = lerp(0.42, 0, u);
      deckRef.current.visible = t >= 3.9 || !isActive;
    }

    // Illustrative load path arrows (5.4–6.8s)
    if (loadArrowsRef.current) {
      const show = t >= 5.35 && t <= 7.4;
      loadArrowsRef.current.visible = show;
      if (show) {
        const cycle = (range01(t, 5.4, 6.8) * 1.4) % 1;
        loadArrowsRef.current.position.y = lerp(0.38, 0.14, cycle);
      }
    }

    // Multi-storey structural frame rises floor by floor (6.8–7.8s)
    floorRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const start = 6.75 + idx * 0.25;
      const u = easeOutCubic(range01(t, start, start + 0.45));
      grp.scale.set(1, Math.max(0.01, u), 1);
      grp.visible = u > 0.02 || !isActive;
    });
  });

  return (
    <group name="CivilBayInteractive">
      {/* Coherent Girder Bridge Model on central counter (y = 0.77) */}
      <group position={[-0.02, 0.77, 0.08]}>
        {/* Stage 01: Concrete Foundations & End Abutments */}
        <group ref={foundationsRef}>
          {[-0.54, 0.54].map((ax, i) => (
            <mesh key={`abut-${i}`} position={[ax, 0.06, 0]} material={materials.concrete} castShadow={castShadow} receiveShadow>
              <boxGeometry args={[0.16, 0.12, 0.4]} />
            </mesh>
          ))}
          {[-0.22, 0.22].map((fx, i) => (
            <mesh key={`foot-${i}`} position={[fx, 0.025, 0]} material={materials.concrete} receiveShadow>
              <boxGeometry args={[0.18, 0.05, 0.36]} />
            </mesh>
          ))}
        </group>

        {/* Stage 02: Piers, Pier Caps & Steel Bearings */}
        <group ref={piersRef}>
          {[-0.22, 0.22].map((px, i) => (
            <group key={`pier-${i}`} position={[px, 0, 0]}>
              <mesh position={[0, 0.11, 0]} material={materials.ivoryPanel} castShadow={castShadow}>
                <boxGeometry args={[0.08, 0.14, 0.28]} />
              </mesh>
              <mesh position={[0, 0.19, 0]} material={materials.navyFrame}>
                <boxGeometry args={[0.1, 0.032, 0.34]} />
              </mesh>
              {[-0.1, 0.1].map((bz, bi) => (
                <mesh key={bi} position={[0, 0.212, bz]} material={materials.charcoal}>
                  <boxGeometry args={[0.05, 0.016, 0.05]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* Stage 03: Steel I-Beam Girders & Cross Bracing */}
        <group ref={girdersRef}>
          {[-0.1, 0.1].map((gz, i) => (
            <mesh key={`g-${i}`} position={[0, 0.24, gz]} material={materials.navyFrame} castShadow={castShadow}>
              <boxGeometry args={[1.18, 0.045, 0.035]} />
            </mesh>
          ))}
          {[-0.38, 0, 0.38].map((bx, i) => (
            <mesh key={`b-${i}`} position={[bx, 0.24, 0]} material={materials.brushedAluminium}>
              <boxGeometry args={[0.025, 0.028, 0.22]} />
            </mesh>
          ))}
        </group>

        {/* Stage 04: Bridge Deck, Asphalt Road Surface & Safety Barriers */}
        <group ref={deckRef}>
          <mesh position={[0, 0.28, 0]} material={materials.concrete} castShadow={castShadow} receiveShadow>
            <boxGeometry args={[1.26, 0.036, 0.38]} />
          </mesh>
          <mesh position={[0, 0.302, 0]} material={materials.charcoal}>
            <boxGeometry args={[1.24, 0.008, 0.28]} />
          </mesh>
          {[-0.17, 0.17].map((sz, i) => (
            <mesh key={`rail-${i}`} position={[0, 0.325, sz]} material={materials.ivoryPanel}>
              <boxGeometry args={[1.24, 0.046, 0.018]} />
            </mesh>
          ))}
        </group>

        {/* Stage 05: Illustrative Load Path Directional Arrows */}
        <group ref={loadArrowsRef} visible={false}>
          {[-0.22, 0, 0.22].map((lx, i) => (
            <group key={i} position={[lx, 0, 0]}>
              <mesh position={[0, 0.04, 0]} material={materials.signatureOrange}>
                <cylinderGeometry args={[0.012, 0.012, 0.08, 10]} />
              </mesh>
              <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]} material={materials.signatureOrange}>
                <coneGeometry args={[0.03, 0.05, 10]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Physical plinth label clarifying illustrative nature */}
        <mesh position={[0, 0.012, 0.24]} rotation={[-Math.PI / 2 + 0.55, 0, 0]}>
          <planeGeometry args={[0.72, 0.15]} />
          <meshStandardMaterial map={plaqueTex} roughness={0.62} />
        </mesh>
      </group>

      {/* Secondary Multi-Storey Building Structural Frame */}
      <group position={[1.04, 0.08, -0.22]}>
        <mesh position={[0, 0.04, 0]} material={materials.concrete} receiveShadow>
          <boxGeometry args={[0.58, 0.08, 0.5]} />
        </mesh>
        {[0, 1, 2].map((level) => (
          <group
            key={level}
            ref={(el) => {
              floorRefs.current[level] = el;
            }}
            position={[0, 0.08 + level * 0.28, 0]}
          >
            {[-0.2, 0.2].map((cx) =>
              [-0.16, 0.16].map((cz) => (
                <mesh key={`${cx}-${cz}`} position={[cx, 0.14, cz]} material={materials.charcoal}>
                  <boxGeometry args={[0.036, 0.28, 0.036]} />
                </mesh>
              )),
            )}
            <mesh position={[0, 0.28, 0]} material={materials.ivoryPanel} castShadow={castShadow}>
              <boxGeometry args={[0.48, 0.036, 0.4]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
