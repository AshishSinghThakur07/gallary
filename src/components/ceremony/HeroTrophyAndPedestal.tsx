import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CEREMONY_PALETTE,
  CEREMONY_TIMING,
  periodicPhase,
  type IntensityProfile,
  type QualityPreset,
} from './ceremonyConfig';
import type { CeremonyTextureSet } from './ceremonyTextures';

export interface HeroTrophyAndPedestalProps {
  textures: CeremonyTextureSet;
  preset: QualityPreset;
  intensity: IntensityProfile;
  trophyVariant: 'gold' | 'silver' | 'bronze' | 'none';
  showEngineeringSculpture?: boolean;
  showLamp?: boolean;
  clockRef: React.MutableRefObject<number>;
  trophyHighlightRef: React.MutableRefObject<number>;
  finaleBoostRef: React.MutableRefObject<number>;
}

/**
 * Hero Championship Trophy + Grand Multi-Layered Circular Pedestal:
 *  - True hollow LatheGeometry golden cup with thick rolled metallic rim
 *  - Sculpted symmetrical twin curved handles along CatmullRomCurve3
 *  - Obsidian black-marble base + engraved front champagne-gold plaque
 *  - Grounded ±12° Y-oscillation (2 smooth cycles / 60s)
 *  - Three independent concentric pedestal rings (CW / CCW / travelling pulse)
 *  - Optional Opening-mode engineering sculpture & Inauguration brass lamp
 */
export function HeroTrophyAndPedestal({
  textures,
  preset,
  intensity,
  trophyVariant,
  showEngineeringSculpture = false,
  showLamp = false,
  clockRef,
  trophyHighlightRef,
  finaleBoostRef,
}: HeroTrophyAndPedestalProps) {
  const trophyRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3MatRef = useRef<THREE.MeshStandardMaterial>(null);
  const underglowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const emblemMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const sculptureRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);

  // High-density LatheGeometry for hollow championship cup + thick rolled rim
  const { cupGeo, stemGeo, handleLeftGeo, handleRightGeo } = useMemo(() => {
    const segs = preset.radialSegments;

    // Outer wall up -> thick rounded rim -> inner hollow cavity back down
    const cupPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.18, 0.02),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.54, 0.42),
      new THREE.Vector2(0.72, 0.88),
      new THREE.Vector2(0.82, 1.38),
      new THREE.Vector2(0.86, 1.48),
      new THREE.Vector2(0.84, 1.54),
      new THREE.Vector2(0.78, 1.56),
      new THREE.Vector2(0.73, 1.51),
      new THREE.Vector2(0.7, 1.36),
      new THREE.Vector2(0.56, 0.82),
      new THREE.Vector2(0.34, 0.34),
      new THREE.Vector2(0.0, 0.2),
    ];
    const cup = new THREE.LatheGeometry(cupPts, segs);
    cup.computeVertexNormals();

    // Precision-machined fluted stem with layered decorative collars
    const stemPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.46, 0.08),
      new THREE.Vector2(0.34, 0.15),
      new THREE.Vector2(0.26, 0.24),
      new THREE.Vector2(0.15, 0.34),
      new THREE.Vector2(0.14, 0.56),
      new THREE.Vector2(0.24, 0.64),
      new THREE.Vector2(0.25, 0.72),
      new THREE.Vector2(0.15, 0.78),
      new THREE.Vector2(0.17, 1.02),
      new THREE.Vector2(0.3, 1.12),
      new THREE.Vector2(0.22, 1.2),
      new THREE.Vector2(0.0, 1.2),
    ];
    const stem = new THREE.LatheGeometry(stemPts, segs);
    stem.computeVertexNormals();

    // Symmetrical sculpted curved twin handles
    const buildHandle = (side: -1 | 1) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.72, 1.28, 0),
        new THREE.Vector3(side * 1.16, 1.42, 0),
        new THREE.Vector3(side * 1.36, 1.08, 0),
        new THREE.Vector3(side * 1.24, 0.62, 0),
        new THREE.Vector3(side * 0.92, 0.34, 0),
        new THREE.Vector3(side * 0.56, 0.26, 0),
      ]);
      return new THREE.TubeGeometry(curve, 36, 0.068, 16, false);
    };

    return {
      cupGeo: cup,
      stemGeo: stem,
      handleLeftGeo: buildHandle(-1),
      handleRightGeo: buildHandle(1),
    };
  }, [preset.radialSegments]);

  useEffect(() => {
    return () => {
      cupGeo.dispose();
      stemGeo.dispose();
      handleLeftGeo.dispose();
      handleRightGeo.dispose();
    };
  }, [cupGeo, stemGeo, handleLeftGeo, handleRightGeo]);

  const metalColor =
    trophyVariant === 'silver'
      ? CEREMONY_PALETTE.silver
      : trophyVariant === 'bronze'
        ? CEREMONY_PALETTE.bronze
        : CEREMONY_PALETTE.metallicGold;

  useFrame(() => {
    const t = periodicPhase(clockRef.current, CEREMONY_TIMING.loopDurationSec);
    const boost = finaleBoostRef.current + trophyHighlightRef.current;

    // 1. Slow ±12° oscillating Y-axis rotation completing 2 cycles in 60s
    if (trophyRef.current) {
      const swingRad = (intensity.trophySwingDeg * Math.PI) / 180;
      trophyRef.current.rotation.y = Math.sin(t * Math.PI * 4) * swingRad;
    }

    // 2. Pedestal Ring 01 CW (1 rev/60s), Ring 02 CCW (1 rev/60s), Ring 03 travelling pulse
    if (ring1Ref.current) ring1Ref.current.rotation.y = -t * Math.PI * 2;
    if (ring2Ref.current) ring2Ref.current.rotation.y = t * Math.PI * 2;
    if (ring3MatRef.current) {
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 6);
      ring3MatRef.current.emissiveIntensity = 0.25 + pulse * 0.65 + boost * 0.6;
    }

    // 3. Soft breathing underglow beneath upper marble tier
    if (underglowMatRef.current) {
      const breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      underglowMatRef.current.opacity = 0.28 + breath * 0.24 + boost * 0.25;
    }

    // 4. Illuminated front geometric achievement emblem
    if (emblemMatRef.current) {
      const ePulse = 0.5 + 0.5 * Math.sin((t * 3 + 0.1) * Math.PI * 2);
      emblemMatRef.current.emissiveIntensity = 0.28 + ePulse * 0.5 + boost * 0.75;
    }

    // 5. Moving reflection highlight gliding across the curved gold cup
    if (sweepLightRef.current) {
      const sweepAngle = Math.sin(t * Math.PI * 4) * 1.65;
      sweepLightRef.current.position.set(
        Math.sin(sweepAngle) * 2.4,
        2.95 + Math.cos(t * Math.PI * 6) * 0.45,
        Math.cos(sweepAngle) * 2.4,
      );
      sweepLightRef.current.intensity = 1.6 + boost * 2.4;
    }

    // 6. Opening-mode engineering sculpture smooth rotation
    if (sculptureRef.current) {
      sculptureRef.current.rotation.y = t * Math.PI * 2;
    }

    // 7. Inauguration brass ceremonial lamp flame subtle flicker
    if (flameRef.current) {
      const f = 1 + Math.sin(t * Math.PI * 24) * 0.08 + Math.cos(t * Math.PI * 36) * 0.05;
      flameRef.current.scale.set(1, f, 1);
    }
  });

  // Top of 3rd ceremonial marble step sits at y = 0.49
  return (
    <group name="HeroTrophyAndPedestal" position={[0, 0.49, -1.25]}>
      {/* ================================================================ */}
      {/* GRAND MULTI-LAYERED CIRCULAR CEREMONIAL PEDESTAL                  */}
      {/* ================================================================ */}
      {/* Wide circular ivory marble foundation */}
      <mesh position={[0, 0.12, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
        <cylinderGeometry args={[1.62, 1.72, 0.24, preset.radialSegments]} />
        <meshStandardMaterial
          color={CEREMONY_PALETTE.royalIvory}
          map={textures.ivoryMarbleMap}
          roughness={0.38}
          metalness={0.04}
        />
      </mesh>
      {/* Ring 01 — Clockwise rotating notched champagne-gold outer ring */}
      <mesh ref={ring1Ref} position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.56, 0.036, 12, 64]} />
        <meshStandardMaterial
          color={CEREMONY_PALETTE.champagneGold}
          metalness={1}
          roughness={0.22}
          roughnessMap={textures.goldBrushedRough}
        />
      </mesh>

      {/* Recessed warm-white underglow collar */}
      <mesh position={[0, 0.31, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.07, 48]} />
        <meshBasicMaterial
          ref={underglowMatRef}
          color={CEREMONY_PALETTE.highlightGold}
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Obsidian black-marble accent tier */}
      <mesh position={[0, 0.46, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
        <cylinderGeometry args={[1.28, 1.36, 0.26, preset.radialSegments]} />
        <meshStandardMaterial
          color={CEREMONY_PALETTE.obsidian}
          map={textures.obsidianMarbleMap}
          roughness={0.18}
          metalness={0.12}
        />
      </mesh>

      {/* Ring 02 — Counter-clockwise rotating machined inner gold trim */}
      <mesh ref={ring2Ref} position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.028, 12, 64]} />
        <meshStandardMaterial color={CEREMONY_PALETTE.metallicGold} metalness={1} roughness={0.18} />
      </mesh>

      {/* Upper polished ivory marble presentation cap */}
      <mesh position={[0, 0.69, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
        <cylinderGeometry args={[1.08, 1.16, 0.18, preset.radialSegments]} />
        <meshStandardMaterial
          color="#FAF7F1"
          map={textures.ivoryMarbleMap}
          roughness={0.16}
          metalness={0.06}
        />
      </mesh>

      {/* Ring 03 — Stationary gold groove with travelling golden pulse */}
      <mesh position={[0, 0.785, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.04, 0.02, 10, 64]} />
        <meshStandardMaterial
          ref={ring3MatRef}
          color={CEREMONY_PALETTE.champagneGold}
          emissive={CEREMONY_PALETTE.highlightGold}
          emissiveIntensity={0.45}
          metalness={1}
          roughness={0.18}
        />
      </mesh>

      {/* Engraved gold front pedestal identification plate */}
      <mesh position={[0, 0.46, 1.34]}>
        <boxGeometry args={[0.78, 0.14, 0.04]} />
        <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.22} />
      </mesh>

      {/* Moving local reflection accent revealing curved cup contours */}
      <pointLight
        ref={sweepLightRef}
        color={CEREMONY_PALETTE.highlightGold}
        intensity={2.0}
        distance={6.5}
        decay={2}
      />

      {/* ================================================================ */}
      {/* HERO CHAMPIONSHIP TROPHY (grounded cleanly at pedestal y = 0.78)  */}
      {/* ================================================================ */}
      {trophyVariant !== 'none' && (
        <group ref={trophyRef} position={[0, 0.78, 0]} scale={[0.84, 0.84, 0.84]} name="ChampionshipTrophy">
          {/* Stepped obsidian black-marble lower trophy plinth */}
          <mesh position={[0, 0.12, 0]} castShadow={preset.shadows}>
            <boxGeometry args={[1.18, 0.24, 1.18]} />
            <meshPhysicalMaterial
              color={CEREMONY_PALETTE.obsidian}
              map={textures.obsidianMarbleMap}
              roughness={0.16}
              metalness={0.15}
              clearcoat={0.5}
              clearcoatRoughness={0.12}
            />
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow={preset.shadows}>
            <boxGeometry args={[0.98, 0.09, 0.98]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow={preset.shadows}>
            <boxGeometry args={[0.84, 0.26, 0.84]} />
            <meshPhysicalMaterial
              color={CEREMONY_PALETTE.obsidian}
              map={textures.obsidianMarbleMap}
              roughness={0.15}
              metalness={0.15}
              clearcoat={0.45}
            />
          </mesh>
          {/* Front engraved nameplate */}
          <mesh position={[0, 0.44, 0.43]}>
            <boxGeometry args={[0.56, 0.13, 0.025]} />
            <meshStandardMaterial
              color={CEREMONY_PALETTE.champagneGold}
              metalness={1}
              roughness={0.22}
              bumpMap={textures.goldBrushedBump}
              bumpScale={0.004}
            />
          </mesh>

          {/* Precision-machined golden stem & collars */}
          <mesh geometry={stemGeo} position={[0, 0.57, 0]} castShadow={preset.shadows}>
            <meshPhysicalMaterial
              color={metalColor}
              metalness={1}
              roughness={0.2}
              roughnessMap={textures.goldBrushedRough}
              bumpMap={textures.goldBrushedBump}
              bumpScale={0.006}
              clearcoat={0.38}
              clearcoatRoughness={0.18}
            />
          </mesh>

          {/* Deep hollow polished championship bowl */}
          <mesh geometry={cupGeo} position={[0, 1.74, 0]} castShadow={preset.shadows}>
            <meshPhysicalMaterial
              color={metalColor}
              metalness={1}
              roughness={0.18}
              roughnessMap={textures.goldBrushedRough}
              bumpMap={textures.goldBrushedBump}
              bumpScale={0.005}
              clearcoat={0.48}
              clearcoatRoughness={0.15}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Sculpted symmetrical twin curved handles */}
          <mesh geometry={handleLeftGeo} position={[0, 1.74, 0]} castShadow={preset.shadows}>
            <meshPhysicalMaterial color={metalColor} metalness={1} roughness={0.19} clearcoat={0.42} />
          </mesh>
          <mesh geometry={handleRightGeo} position={[0, 1.74, 0]} castShadow={preset.shadows}>
            <meshPhysicalMaterial color={metalColor} metalness={1} roughness={0.19} clearcoat={0.42} />
          </mesh>

          {/* Illuminated geometric achievement emblem mounted cleanly on cup front */}
          <mesh position={[0, 2.66, 0.77]} rotation={[0, 0, Math.PI / 4]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              ref={emblemMatRef}
              color={CEREMONY_PALETTE.highlightGold}
              emissive={CEREMONY_PALETTE.metallicGold}
              emissiveIntensity={0.5}
              metalness={1}
              roughness={0.15}
            />
          </mesh>
        </group>
      )}

      {/* Optional Opening-mode Golden Engineering Sculpture (gears / orbital rings) */}
      {showEngineeringSculpture && trophyVariant === 'none' && (
        <group ref={sculptureRef} position={[0, 2.05, 0]} name="EngineeringInnovationSculpture">
          <mesh>
            <torusGeometry args={[1.05, 0.045, 16, 64]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.metallicGold} metalness={1} roughness={0.2} />
          </mesh>
          <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
            <torusGeometry args={[0.82, 0.036, 14, 56]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.22} />
          </mesh>
          <mesh rotation={[-Math.PI / 3, Math.PI / 5, 0]}>
            <torusGeometry args={[0.62, 0.03, 12, 48]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.antiqueGold} metalness={1} roughness={0.25} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial
              color={CEREMONY_PALETTE.highlightGold}
              emissive={CEREMONY_PALETTE.metallicGold}
              emissiveIntensity={0.6}
              metalness={1}
              roughness={0.12}
            />
          </mesh>
        </group>
      )}

      {/* Optional Inauguration Brass Ceremonial Lamp (Screen 03 Lamp Lighting) */}
      {showLamp && (
        <group position={[0, 0.78, 0]} name="CeremonialLamp">
          <mesh position={[0, 0.14, 0]} castShadow={preset.shadows}>
            <cylinderGeometry args={[0.42, 0.56, 0.28, 36]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow={preset.shadows}>
            <cylinderGeometry args={[0.075, 0.16, 1.35, 24]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.metallicGold} metalness={1} roughness={0.18} />
          </mesh>
          <mesh position={[0, 1.56, 0]} castShadow={preset.shadows}>
            <cylinderGeometry args={[0.46, 0.16, 0.18, 32]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.metallicGold} metalness={1} roughness={0.16} />
          </mesh>
          <mesh ref={flameRef} position={[0, 1.82, 0]}>
            <coneGeometry args={[0.09, 0.34, 16]} />
            <meshBasicMaterial color="#FFCC66" />
          </mesh>
          <pointLight position={[0, 1.9, 0]} color="#FFAE42" intensity={3.2} distance={7} decay={2} />
        </group>
      )}
    </group>
  );
}
