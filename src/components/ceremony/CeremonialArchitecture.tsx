import { useEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CEREMONY_PALETTE,
  CEREMONY_TIMING,
  periodicPhase,
  type QualityPreset,
} from './ceremonyConfig';
import type { CeremonyTextureSet } from './ceremonyTextures';

/**
 * Custom GLSL shader driving travelling symmetrical golden illumination
 * up both legs of the three concentric Roman arches, meeting cleanly at the crown.
 */
const ARCH_PULSE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARCH_PULSE_FRAG = /* glsl */ `
  uniform float uPhase;
  uniform float uBoost;
  uniform vec3 uBaseGold;
  uniform vec3 uHighGold;
  varying vec2 vUv;

  void main() {
    // Symmetric progress from both ends (0 & 1) up to crown center (0.5)
    float s = 1.0 - abs(vUv.x * 2.0 - 1.0);
    float d1 = abs(s - uPhase);
    float d2 = abs(s - fract(uPhase + 0.5));
    float pulse = exp(-d1 * d1 * 28.0) + 0.65 * exp(-d2 * d2 * 36.0);
    vec3 col = mix(uBaseGold, uHighGold, clamp(pulse * 0.92 * uBoost, 0.0, 1.0));
    gl_FragColor = vec4(col * (0.95 + pulse * 0.95 * uBoost), 1.0);
  }
`;

export interface CeremonialArchitectureProps {
  textures: CeremonyTextureSet;
  preset: QualityPreset;
  clockRef: React.MutableRefObject<number>;
  openingProgressRef: React.MutableRefObject<number>;
  finaleBoostRef: React.MutableRefObject<number>;
}

/**
 * Grand ivory ceremonial auditorium:
 *  - Deep recessed apse wall with veined warm ivory marble
 *  - 3 concentric bevelled Roman arches with staggered GLSL gold light sweeps
 *  - 8 symmetrical fluted classical pillars with capitals, gold collars & groove lights
 *  - Coffered ceiling with 2 understated crystal chandeliers
 *  - 3 shallow marble steps with sequential 20s golden edge lighting
 *  - Controlled planar-reflective marble cream floor (SAFE preset uses PBR matte)
 */
export function CeremonialArchitecture({
  textures,
  preset,
  clockRef,
  openingProgressRef,
  finaleBoostRef,
}: CeremonialArchitectureProps) {
  const stepEdgeRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const pillarStripRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const chandelierSparkRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  const archMaterials = useMemo(() => {
    return [0, 1, 2].map(
      () =>
        new THREE.ShaderMaterial({
          vertexShader: ARCH_PULSE_VERT,
          fragmentShader: ARCH_PULSE_FRAG,
          uniforms: {
            uPhase: { value: 0 },
            uBoost: { value: 1 },
            uBaseGold: { value: new THREE.Color(CEREMONY_PALETTE.antiqueGold) },
            uHighGold: { value: new THREE.Color(CEREMONY_PALETTE.highlightGold) },
          },
        }),
    );
  }, []);

  // Build 3 concentric Roman arch tube geometries (bottom-left -> crown -> bottom-right)
  const archGeometries = useMemo(() => {
    const specs = [
      { rx: 5.55, ry: 4.35, r: 0.085 },
      { rx: 5.05, ry: 3.92, r: 0.068 },
      { rx: 4.55, ry: 3.52, r: 0.052 },
    ];
    return specs.map(({ rx, ry, r }) => {
      const pts: THREE.Vector3[] = [];
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const angle = Math.PI - u * Math.PI; // PI -> 0
        pts.push(new THREE.Vector3(Math.cos(angle) * rx, 1.95 + Math.sin(angle) * ry, 0));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 72, r, 14, false);
    });
  }, []);

  // Deep extruded concentric masonry arch walls
  const outerArchWall = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-11, -0.2);
    s.lineTo(11, -0.2);
    s.lineTo(11, 9.2);
    s.lineTo(-11, 9.2);
    s.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-5.55, 0);
    hole.lineTo(-5.55, 1.95);
    hole.absellipse(0, 1.95, 5.55, 4.35, Math.PI, 0, true, 0);
    hole.lineTo(5.55, 0);
    hole.closePath();
    s.holes.push(hole);

    return new THREE.ExtrudeGeometry(s, {
      depth: 0.55,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 48,
    });
  }, []);

  const midArchFrame = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5.55, 0);
    s.lineTo(-5.55, 1.95);
    s.absellipse(0, 1.95, 5.55, 4.35, Math.PI, 0, true, 0);
    s.lineTo(5.55, 0);
    s.lineTo(5.05, 0);
    s.lineTo(5.05, 1.95);
    s.absellipse(0, 1.95, 5.05, 3.92, 0, Math.PI, false, 0);
    s.lineTo(-5.05, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 48,
    });
  }, []);

  const innerArchFrame = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5.05, 0);
    s.lineTo(-5.05, 1.95);
    s.absellipse(0, 1.95, 5.05, 3.92, Math.PI, 0, true, 0);
    s.lineTo(5.05, 0);
    s.lineTo(4.55, 0);
    s.lineTo(4.55, 1.95);
    s.absellipse(0, 1.95, 4.55, 3.52, 0, Math.PI, false, 0);
    s.lineTo(-4.55, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
      curveSegments: 48,
    });
  }, []);

  useEffect(() => {
    return () => {
      archMaterials.forEach((m) => m.dispose());
      archGeometries.forEach((g) => g.dispose());
      outerArchWall.dispose();
      midArchFrame.dispose();
      innerArchFrame.dispose();
    };
  }, [archMaterials, archGeometries, outerArchWall, midArchFrame, innerArchFrame]);

  useFrame(() => {
    const elapsed = clockRef.current;
    const t = periodicPhase(elapsed, CEREMONY_TIMING.loopDurationSec);
    const boost = 1 + finaleBoostRef.current * 0.9;
    const reveal = openingProgressRef.current;

    // Staggered travelling illumination across the 3 concentric arches
    archMaterials.forEach((mat, i) => {
      const staggered = (t * 2 + i * 0.22) % 1;
      mat.uniforms.uPhase.value = staggered;
      mat.uniforms.uBoost.value = boost * reveal;
    });

    // Subtle vertical light propagation up the fluted pillar grooves
    pillarStripRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const wave = 0.5 + 0.5 * Math.sin((t * 4 + (i % 4) * 0.18) * Math.PI * 2);
      mat.opacity = (0.14 + wave * 0.22 * boost) * reveal;
    });

    // Sequential golden edge lighting across the 3 shallow ceremonial steps every 20s
    const st = periodicPhase(elapsed, CEREMONY_TIMING.stairPulseCycleSec);
    stepEdgeRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const dist = Math.abs(st - (i * 0.24 + 0.16));
      const pulse = Math.exp(-dist * dist * 46);
      mat.emissiveIntensity = (0.28 + pulse * 1.15 * boost) * reveal;
    });

    // Gentle crystal chandelier sparkle
    chandelierSparkRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const s = 0.55 + 0.45 * Math.sin((t * 6 + i * 1.7) * Math.PI * 2);
      mat.opacity = (0.45 + s * 0.55) * reveal;
    });
  });

  const pillarXPositions = [-8.1, -6.9, -5.85, -4.85, 4.85, 5.85, 6.9, 8.1];

  return (
    <group name="CeremonialArchitecture">
      {/* Deep warm-ivory recessed apse backdrop */}
      <mesh position={[0, 4.4, -4.85]} receiveShadow={preset.shadows}>
        <planeGeometry args={[22, 10.6]} />
        <meshStandardMaterial
          color={CEREMONY_PALETTE.royalIvory}
          map={textures.ivoryMarbleMap}
          bumpMap={textures.ivoryMarbleBump}
          bumpScale={0.015}
          roughnessMap={textures.ivoryMarbleRough}
          roughness={0.58}
          metalness={0.02}
        />
      </mesh>

      {/* Subtle architectural geometric engineering relief behind pillars */}
      {[-6.55, 6.55].map((xSide, idx) => (
        <group key={xSide} position={[xSide, 3.05, -4.35]}>
          <mesh>
            <ringGeometry args={[0.72, 0.76, 48]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={0.9} roughness={0.32} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <ringGeometry args={[0.42, 0.45, 4]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={0.9} roughness={0.34} />
          </mesh>
          <mesh position={[0, idx === 0 ? -1.15 : -1.15, 0]}>
            <boxGeometry args={[1.15, 0.03, 0.02]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.antiqueGold} metalness={0.85} roughness={0.38} />
          </mesh>
        </group>
      ))}

      {/* Three concentric layered bevelled Roman arch walls */}
      <mesh geometry={outerArchWall} position={[0, 0.0, -3.55]} receiveShadow={preset.shadows}>
        <meshStandardMaterial
          color={CEREMONY_PALETTE.royalIvory}
          map={textures.ivoryMarbleMap}
          bumpMap={textures.ivoryMarbleBump}
          bumpScale={0.018}
          roughness={0.52}
          metalness={0.03}
        />
      </mesh>
      <mesh geometry={midArchFrame} position={[0, 0.0, -3.82]} receiveShadow={preset.shadows}>
        <meshStandardMaterial
          color="#F2ECE0"
          map={textures.ivoryMarbleMap}
          roughness={0.48}
          metalness={0.04}
        />
      </mesh>
      <mesh geometry={innerArchFrame} position={[0, 0.0, -4.12]} receiveShadow={preset.shadows}>
        <meshStandardMaterial
          color="#EAE2D3"
          map={textures.ivoryMarbleMap}
          roughness={0.5}
          metalness={0.04}
        />
      </mesh>

      {/* Travelling GLSL golden illumination cleanly in front of all 3 concentric arch walls */}
      {archGeometries.map((g, i) => (
        <mesh
          key={i}
          geometry={g}
          material={archMaterials[i]}
          position={[0, 0, i === 0 ? -2.86 : i === 1 ? -3.38 : -3.76]}
        />
      ))}

      {/* Architectural entablature cornice across top */}
      <mesh position={[0, 7.65, -3.1]} receiveShadow={preset.shadows}>
        <boxGeometry args={[21.4, 0.42, 1.35]} />
        <meshStandardMaterial color="#EFEAE0" map={textures.ivoryMarbleMap} roughness={0.48} />
      </mesh>
      <mesh position={[0, 7.42, -2.42]}>
        <boxGeometry args={[21.6, 0.09, 0.14]} />
        <meshStandardMaterial
          color={CEREMONY_PALETTE.champagneGold}
          metalness={1}
          roughness={0.22}
          roughnessMap={textures.goldBrushedRough}
        />
      </mesh>

      {/* 8 Symmetrical fluted classical pillars with gold collars & light strips */}
      {pillarXPositions.map((px, i) => {
        const z = i === 3 || i === 4 ? -3.12 : -2.86;
        const radius = i === 3 || i === 4 ? 0.3 : 0.34;
        return (
          <group key={px} position={[px, 0, z]}>
            {/* Stepped square plinth */}
            <mesh position={[0, 0.18, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
              <boxGeometry args={[radius * 2.8, 0.36, radius * 2.8]} />
              <meshStandardMaterial color="#EAE3D5" map={textures.ivoryMarbleMap} roughness={0.5} />
            </mesh>
            {/* Base gold collar */}
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[radius * 1.18, radius * 1.24, 0.12, 24]} />
              <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.24} />
            </mesh>
            {/* Fluted shaft (12-facet crisp classical fluting feel) */}
            <mesh position={[0, 3.85, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
              <cylinderGeometry args={[radius * 0.92, radius, 6.8, 16]} />
              <meshStandardMaterial
                color={CEREMONY_PALETTE.royalIvory}
                map={textures.ivoryMarbleMap}
                bumpMap={textures.ivoryMarbleBump}
                bumpScale={0.015}
                roughness={0.44}
              />
            </mesh>
            {/* Subtle vertical golden groove illumination */}
            <mesh position={[0, 3.85, radius * 0.98]}>
              <planeGeometry args={[0.045, 6.4]} />
              <meshBasicMaterial
                ref={(el) => {
                  pillarStripRefs.current[i] = el;
                }}
                color={CEREMONY_PALETTE.highlightGold}
                transparent
                opacity={0.2}
                depthWrite={false}
              />
            </mesh>
            {/* Capital gold collar & sculpted abacus */}
            <mesh position={[0, 7.18, 0]}>
              <cylinderGeometry args={[radius * 1.22, radius * 1.05, 0.14, 24]} />
              <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.22} />
            </mesh>
            <mesh position={[0, 7.34, 0]}>
              <boxGeometry args={[radius * 2.65, 0.22, radius * 2.65]} />
              <meshStandardMaterial color="#EFEAE0" map={textures.ivoryMarbleMap} roughness={0.46} />
            </mesh>
          </group>
        );
      })}

      {/* Recessed Coffered Ceiling */}
      <mesh position={[0, 7.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial color="#EDE7DC" roughness={0.62} />
      </mesh>
      {[-4.2, 0, 4.2].map((cx) => (
        <mesh key={cx} position={[cx, 7.82, -0.8]}>
          <boxGeometry args={[0.28, 0.22, 8.6]} />
          <meshStandardMaterial color="#E0D8C8" roughness={0.55} />
        </mesh>
      ))}

      {/* Two Understated Luxury Crystal Chandeliers */}
      {[-3.6, 3.6].map((cx, ci) => (
        <group key={cx} position={[cx, 6.65, 0.4]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.4, 8]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.62, 0.032, 12, 32]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.42, 0.025, 10, 28]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.22} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const ang = (k / 6) * Math.PI * 2;
            const r = 0.62;
            return (
              <mesh
                key={k}
                position={[Math.cos(ang) * r, -0.1, Math.sin(ang) * r]}
              >
                <octahedronGeometry args={[0.075, 0]} />
                <meshBasicMaterial
                  ref={(el) => {
                    chandelierSparkRefs.current[ci * 6 + k] = el;
                  }}
                  color={CEREMONY_PALETTE.highlightGold}
                  transparent
                  opacity={0.75}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Three Shallow Ceremonial Marble Steps with Sequential Golden Edge Lighting */}
      {[0, 1, 2].map((i) => {
        const w = 13.6 - i * 1.1;
        const d = 4.6 - i * 0.72;
        const y = 0.09 + i * 0.16;
        const z = -0.75 - i * 0.34;
        return (
          <group key={i} position={[0, y, z]}>
            <mesh receiveShadow={preset.shadows} castShadow={preset.shadows}>
              <boxGeometry args={[w, 0.16, d]} />
              <meshStandardMaterial
                color={CEREMONY_PALETTE.marbleCream}
                map={textures.ivoryMarbleMap}
                roughness={0.34}
                metalness={0.04}
              />
            </mesh>
            {/* Front recessed warm-gold edge light strip */}
            <mesh position={[0, -0.055, d / 2 + 0.008]}>
              <boxGeometry args={[w - 0.1, 0.032, 0.025]} />
              <meshStandardMaterial
                ref={(el) => {
                  stepEdgeRefs.current[i] = el;
                }}
                color={CEREMONY_PALETTE.champagneGold}
                emissive={CEREMONY_PALETTE.highlightGold}
                emissiveIntensity={0.4}
                metalness={0.9}
                roughness={0.22}
              />
            </mesh>
          </group>
        );
      })}

      {/* Polished Warm Marble Cream Stage Floor (soft planar reflections on ULTRA/HIGH/BALANCED) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} receiveShadow={preset.shadows}>
        <planeGeometry args={[28, 18]} />
        {preset.enableReflector ? (
          <MeshReflectorMaterial
            resolution={preset.reflectorResolution}
            blur={[260, 90]}
            mixBlur={0.92}
            mixStrength={0.32}
            depthScale={0.45}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={CEREMONY_PALETTE.marbleCream}
            map={textures.floorTileMap}
            roughnessMap={textures.floorTileRough}
            roughness={0.55}
            metalness={0.08}
            mirror={0.18}
          />
        ) : (
          <meshStandardMaterial
            color={CEREMONY_PALETTE.marbleCream}
            map={textures.floorTileMap}
            roughnessMap={textures.floorTileRough}
            roughness={0.44}
            metalness={0.08}
          />
        )}
      </mesh>
    </group>
  );
}
