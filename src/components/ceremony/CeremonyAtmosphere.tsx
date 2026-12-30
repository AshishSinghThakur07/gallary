import { useEffect, useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CEREMONY_PALETTE,
  CEREMONY_TIMING,
  periodicPhase,
  type IntensityProfile,
  type QualityPreset,
} from './ceremonyConfig';

/** Soft additive GLSL volumetric light cone with smooth edge & height falloff. */
const BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    // Fade toward tip (vUv.y = 1) and edges (fresnel) so beam never looks hard/triangular
    float edge = pow(abs(dot(vNormalView, vViewDir)), 1.75);
    float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
    gl_FragColor = vec4(uColor, edge * vert * uOpacity);
  }
`;

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface CeremonyAtmosphereProps {
  preset: QualityPreset;
  intensity: IntensityProfile;
  movingSpotlights: boolean;
  particlesEnabled: boolean;
  clockRef: React.MutableRefObject<number>;
  confettiBurstRef: React.MutableRefObject<number>;
  trophyHighlightRef: React.MutableRefObject<number>;
  finaleBoostRef: React.MutableRefObject<number>;
}

/**
 * Theatrical Lighting, Volumetric Beams, 5-Layer Deterministic Particle System,
 * Symmetrical 3D Golden Laurel Wreath & Flowing Champagne-Gold Spline Ribbons.
 */
export function CeremonyAtmosphere({
  preset,
  intensity,
  movingSpotlights,
  particlesEnabled,
  clockRef,
  confettiBurstRef,
  trophyHighlightRef,
  finaleBoostRef,
}: CeremonyAtmosphereProps) {
  const beamLeftRef = useRef<THREE.Group>(null);
  const beamRightRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const dustRef = useRef<THREE.InstancedMesh>(null);
  const bokehRef = useRef<THREE.InstancedMesh>(null);
  const flakeRef = useRef<THREE.InstancedMesh>(null);
  const auraRef = useRef<THREE.InstancedMesh>(null);
  const confettiRef = useRef<THREE.InstancedMesh>(null);
  const laurelMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const ribbonLeftRef = useRef<THREE.Mesh>(null);
  const ribbonRightRef = useRef<THREE.Mesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Scaled particle counts based on hardware quality preset
  const dustCount = Math.round(140 * preset.particleFactor);
  const bokehCount = Math.round(28 * preset.particleFactor);
  const flakeCount = Math.round(48 * preset.particleFactor);
  const auraCount = Math.round(40 * preset.particleFactor);
  const confettiCount = Math.round(120 * preset.particleFactor);

  // Precomputed deterministic periodic seeds so loop t=1 wraps cleanly into t=0
  const seeds = useMemo(() => {
    const r = seeded(2026);
    const makeList = (n: number) =>
      Array.from({ length: n }, () => ({
        x: (r() - 0.5) * 14,
        y: 0.6 + r() * 6.4,
        z: -2.4 + r() * 4.4,
        p: r(),
        s: 0.5 + r() * 1.1,
        spd: 1 + Math.floor(r() * 3), // integer harmonic for exact 60s periodicity!
        dir: r() > 0.5 ? 1 : -1,
        tint: r(),
      }));
    return {
      dust: makeList(160),
      bokeh: makeList(36).map((b) => ({
        ...b,
        // Keep bokeh mainly near outer edges leaving title readable
        x: (b.dir * (3.6 + b.p * 4.6)),
        z: -1.8 + b.s * 1.4,
      })),
      flakes: makeList(60),
      aura: makeList(50).map((a) => ({
        ...a,
        ang: a.p * Math.PI * 2,
        rad: 0.9 + a.s * 0.9,
      })),
      confetti: Array.from({ length: 140 }, (_, i) => ({
        side: i % 2 === 0 ? -1 : 1,
        ox: 3.4 + r() * 3.8,
        oy: 6.2 + r() * 1.5,
        oz: -0.6 + (r() - 0.5) * 2.4,
        drift: (r() - 0.35) * 2.4,
        phase: r(),
        rotSpd: 2 + Math.floor(r() * 4),
        isIvory: r() > 0.62,
        scale: 0.7 + r() * 0.65,
      })),
    };
  }, []);

  const beamMatRef = useRef<THREE.ShaderMaterial | null>(null);

  // Build volumetric shader materials
  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: new THREE.Color(CEREMONY_PALETTE.highlightGold) },
          uOpacity: { value: 0.08 },
        },
      }),
    [],
  );

  useEffect(() => {
    beamMatRef.current = beamMat;
  }, [beamMat]);

  // Subtle flowing champagne-gold ribbons low behind pedestal (never crossing title!)
  const { ribbonLeftGeo, ribbonRightGeo } = useMemo(() => {
    const makeRibbon = (side: -1 | 1) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 6.4, 0.85, -2.65),
        new THREE.Vector3(side * 4.2, 1.85, -2.72),
        new THREE.Vector3(side * 2.35, 1.25, -2.78),
        new THREE.Vector3(side * 1.45, 2.05, -2.82),
        new THREE.Vector3(side * 2.95, 2.8, -2.78),
      ]);
      return new THREE.TubeGeometry(curve, 56, 0.022, 8, false);
    };
    return { ribbonLeftGeo: makeRibbon(-1), ribbonRightGeo: makeRibbon(1) };
  }, []);

  // Graceful continuous laurel stem arcs framing the trophy below title
  const { laurelStemLeftGeo, laurelStemRightGeo, laurelLeaves } = useMemo(() => {
    const makeArc = (side: -1 | 1) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const ang = -Math.PI * 0.42 + u * Math.PI * 0.56;
        pts.push(new THREE.Vector3(side * (Math.cos(ang) * 1.95 + 0.14), 2.15 + Math.sin(ang) * 1.48, -2.02));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.024, 8, false);
    };
    const items: { x: number; y: number; z: number; rz: number; idx: number }[] = [];
    for (const side of [-1, 1] as const) {
      for (let i = 0; i < 10; i++) {
        const u = i / 9;
        const ang = -Math.PI * 0.42 + u * Math.PI * 0.56;
        items.push({
          x: side * (Math.cos(ang) * 1.95 + 0.14),
          y: 2.15 + Math.sin(ang) * 1.48,
          z: -2.0,
          rz: side * (-0.52 + u * 1.15),
          idx: i,
        });
      }
    }
    return { laurelStemLeftGeo: makeArc(-1), laurelStemRightGeo: makeArc(1), laurelLeaves: items };
  }, []);

  useEffect(() => {
    // Assign champagne gold / warm ivory variation to confetti instances once
    if (confettiRef.current) {
      const cGold = new THREE.Color(CEREMONY_PALETTE.metallicGold);
      const cIvory = new THREE.Color(CEREMONY_PALETTE.warmWhite);
      for (let i = 0; i < confettiCount; i++) {
        confettiRef.current.setColorAt(i, seeds.confetti[i].isIvory ? cIvory : cGold);
      }
      if (confettiRef.current.instanceColor) confettiRef.current.instanceColor.needsUpdate = true;
    }
  }, [confettiCount, seeds.confetti]);

  useEffect(() => {
    return () => {
      beamMat.dispose();
      ribbonLeftGeo.dispose();
      ribbonRightGeo.dispose();
      laurelStemLeftGeo.dispose();
      laurelStemRightGeo.dispose();
    };
  }, [beamMat, ribbonLeftGeo, ribbonRightGeo, laurelStemLeftGeo, laurelStemRightGeo]);

  useFrame((_, delta) => {
    const elapsed = clockRef.current;
    const t = periodicPhase(elapsed, CEREMONY_TIMING.loopDurationSec);
    const boost = finaleBoostRef.current;
    const hl = trophyHighlightRef.current;

    // Gentle decay on one-shot manual triggers
    if (confettiBurstRef.current > 0) {
      confettiBurstRef.current = Math.max(0, confettiBurstRef.current - delta * 0.14);
    }
    if (trophyHighlightRef.current > 0) {
      trophyHighlightRef.current = Math.max(0, trophyHighlightRef.current - delta * 0.25);
    }

    // 1. Coordinated slow theatrical volumetric spotlight beams
    if (beamLeftRef.current && beamRightRef.current) {
      const sweep = movingSpotlights ? Math.sin(t * Math.PI * 4) * 0.16 * intensity.spotlightSweep : 0;
      beamLeftRef.current.rotation.z = -0.52 + sweep;
      beamRightRef.current.rotation.z = 0.52 - sweep;
      if (beamMatRef.current) {
        beamMatRef.current.uniforms.uOpacity.value =
          (movingSpotlights ? 0.068 : 0.036) * (1 + boost * 0.75 + hl * 0.55);
      }
    }
    if (spotRef.current) {
      spotRef.current.intensity = 42 + Math.sin(t * Math.PI * 4) * 8 + boost * 28 + hl * 36;
    }

    // 2. Layer 01 — Periodic microscopic golden dust
    if (dustRef.current && particlesEnabled) {
      for (let i = 0; i < dustCount; i++) {
        const d = seeds.dust[i];
        const ph = (t * d.spd + d.p) * Math.PI * 2;
        dummy.position.set(
          d.x + Math.sin(ph) * 0.35,
          0.5 + ((d.y + Math.sin(ph * 0.5) * 0.45) % 6.8),
          d.z + Math.cos(ph) * 0.25,
        );
        const s = 0.022 * d.s * (0.65 + 0.35 * Math.sin(ph * 2));
        dummy.scale.setScalar(s);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        dustRef.current.setMatrixAt(i, dummy.matrix);
      }
      dustRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Layer 02 — Outer-edge golden bokeh halos
    if (bokehRef.current && particlesEnabled) {
      for (let i = 0; i < bokehCount; i++) {
        const b = seeds.bokeh[i];
        const ph = (t * b.spd + b.p) * Math.PI * 2;
        dummy.position.set(b.x + Math.cos(ph) * 0.28, b.y + Math.sin(ph) * 0.32, b.z);
        dummy.scale.setScalar(0.11 * b.s);
        dummy.updateMatrix();
        bokehRef.current.setMatrixAt(i, dummy.matrix);
      }
      bokehRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Layer 03 — Rotating metallic gold flakes
    if (flakeRef.current && particlesEnabled) {
      for (let i = 0; i < flakeCount; i++) {
        const f = seeds.flakes[i];
        const cyc = (t * f.spd + f.p) % 1;
        dummy.position.set(
          f.x + Math.sin(cyc * Math.PI * 2) * 0.4,
          7.2 - cyc * 6.8,
          f.z,
        );
        dummy.rotation.set(cyc * Math.PI * 6, cyc * Math.PI * 4, f.p * Math.PI);
        dummy.scale.set(0.045 * f.s, 0.025 * f.s, 0.008);
        dummy.updateMatrix();
        flakeRef.current.setMatrixAt(i, dummy.matrix);
      }
      flakeRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Layer 04 — Rising trophy aura (dissolves cleanly well below the title!)
    if (auraRef.current && particlesEnabled) {
      for (let i = 0; i < auraCount; i++) {
        const a = seeds.aura[i];
        const cyc = (t * 2 + a.p) % 1;
        const y = 0.8 + cyc * 3.1; // stays below title safe zone!
        const fade = Math.sin(cyc * Math.PI);
        dummy.position.set(
          Math.cos(a.ang + cyc * 1.4) * a.rad,
          y,
          -1.35 + Math.sin(a.ang + cyc * 1.4) * 0.45,
        );
        dummy.scale.setScalar(0.032 * a.s * fade);
        dummy.updateMatrix();
        auraRef.current.setMatrixAt(i, dummy.matrix);
      }
      auraRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. Layer 05 — Controlled celebration confetti (30–35s loop window, finale, or manual C burst)
    if (confettiRef.current && particlesEnabled) {
      const loopWindow =
        intensity.confettiEnabled && t >= 0.5 && t <= 0.65
          ? Math.sin(((t - 0.5) / 0.15) * Math.PI)
          : 0;
      const activeAmp = Math.max(loopWindow, confettiBurstRef.current, boost > 0.3 ? boost : 0);

      for (let i = 0; i < confettiCount; i++) {
        const c = seeds.confetti[i];
        if (activeAmp <= 0.01) {
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          confettiRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const drop = (t * 4 + c.phase) % 1;
        const y = c.oy - drop * 6.4;
        const x = c.side * (c.ox - drop * Math.abs(c.drift) * 0.65 + Math.sin(drop * Math.PI * 4) * 0.25);
        dummy.position.set(x, y, c.oz);
        dummy.rotation.set(drop * Math.PI * c.rotSpd * 2, drop * Math.PI * c.rotSpd, c.phase * Math.PI);
        const vis = Math.sin(drop * Math.PI) * activeAmp * c.scale;
        dummy.scale.set(0.075 * vis, 0.045 * vis, 0.008);
        dummy.updateMatrix();
        confettiRef.current.setMatrixAt(i, dummy.matrix);
      }
      confettiRef.current.instanceMatrix.needsUpdate = true;
    }

    // 7. Sequential upward golden illumination across the symmetrical laurel wreath
    laurelMatRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const leafIdx = i % 10;
      const wave = 0.5 + 0.5 * Math.sin((t * 3 - leafIdx * 0.08) * Math.PI * 2);
      mat.emissiveIntensity = 0.06 + wave * 0.42 + boost * 0.45;
    });

    // 8. Gentle ceremonial drift on background champagne-gold spline ribbons
    if (ribbonLeftRef.current) {
      ribbonLeftRef.current.position.y = Math.sin(t * Math.PI * 2) * 0.14;
      ribbonLeftRef.current.rotation.z = Math.cos(t * Math.PI * 2) * 0.025;
    }
    if (ribbonRightRef.current) {
      ribbonRightRef.current.position.y = Math.sin((t + 0.5) * Math.PI * 2) * 0.14;
      ribbonRightRef.current.rotation.z = -Math.cos(t * Math.PI * 2) * 0.025;
    }
  });

  return (
    <group name="CeremonyAtmosphere">
      {/* Cached procedural studio HDR-like softboxes (100% offline, zero CDN fetch!) */}
      <Environment resolution={128} frames={1} environmentIntensity={0.95}>
        <Lightformer form="rect" intensity={2.6} color="#FFF8EA" position={[0, 8, 4]} rotation={[Math.PI / 2.2, 0, 0]} scale={[14, 6, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#FFE7A3" position={[-8, 3, 2]} rotation={[0, Math.PI / 2.5, 0]} scale={[6, 8, 1]} />
        <Lightformer form="rect" intensity={1.9} color="#F2D492" position={[8, 3, 2]} rotation={[0, -Math.PI / 2.5, 0]} scale={[6, 8, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#FFFFFF" position={[0, 4, 8]} scale={[5, 5, 1]} />
        <Lightformer form="rect" intensity={0.85} color="#650F20" position={[-9, 2, -2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={0.85} color="#650F20" position={[9, 2, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 6, 1]} />
      </Environment>

      {/* Soft Architectural Fill & Balanced Ivory Theatrical Lighting Rig */}
      <hemisphereLight args={[CEREMONY_PALETTE.warmWhite, CEREMONY_PALETTE.marbleCream, 0.92]} />
      <directionalLight
        position={[-4, 9, 8]}
        intensity={1.55}
        color={CEREMONY_PALETTE.warmWhite}
        castShadow={preset.shadows}
        shadow-mapSize={[preset.shadowMapSize, preset.shadowMapSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={3}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-2}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
      {/* Left & Right Champagne-Gold Rim Lights */}
      <directionalLight position={[-8, 5, 2]} intensity={0.75} color="#FFE3A8" />
      <directionalLight position={[8, 5, 2]} intensity={0.75} color="#FFE3A8" />
      {/* Warm Overhead Trophy Spotlight */}
      <spotLight
        ref={spotRef}
        position={[0, 8.2, 2.6]}
        angle={0.42}
        penumbra={0.85}
        intensity={46}
        distance={18}
        decay={2}
        color={CEREMONY_PALETTE.warmWhite}
      />
      {/* Pillar Warm Uplighting Accents */}
      <pointLight position={[-5.4, 1.4, -2.4]} color="#FFE0A6" intensity={4.5} distance={7} decay={2} />
      <pointLight position={[5.4, 1.4, -2.4]} color="#FFE0A6" intensity={4.5} distance={7} decay={2} />

      {/* Subtle Additive Volumetric Light Cones */}
      {preset.enableVolumetrics && (
        <>
          <group ref={beamLeftRef} position={[-6.8, 7.6, -1.8]} rotation={[0, 0, -0.52]}>
            <mesh position={[0, -4.4, 0]}>
              <coneGeometry args={[2.1, 8.8, 24, 1, true]} />
              <primitive object={beamMat} attach="material" />
            </mesh>
          </group>
          <group ref={beamRightRef} position={[6.8, 7.6, -1.8]} rotation={[0, 0, 0.52]}>
            <mesh position={[0, -4.4, 0]}>
              <coneGeometry args={[2.1, 8.8, 24, 1, true]} />
              <primitive object={beamMat} attach="material" />
            </mesh>
          </group>
        </>
      )}

      {/* Symmetrical 3D Golden Laurel Wreath behind pedestal */}
      <group name="GoldenLaurelWreath">
        <mesh geometry={laurelStemLeftGeo}>
          <meshStandardMaterial color={CEREMONY_PALETTE.antiqueGold} metalness={1} roughness={0.28} />
        </mesh>
        <mesh geometry={laurelStemRightGeo}>
          <meshStandardMaterial color={CEREMONY_PALETTE.antiqueGold} metalness={1} roughness={0.28} />
        </mesh>
        {laurelLeaves.map((leaf, i) => (
          <mesh
            key={i}
            position={[leaf.x, leaf.y, leaf.z]}
            rotation={[0, 0, leaf.rz]}
            scale={[0.24, 0.08, 0.028]}
          >
            <octahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              ref={(el) => {
                laurelMatRefs.current[i] = el;
              }}
              color={CEREMONY_PALETTE.metallicGold}
              emissive={CEREMONY_PALETTE.highlightGold}
              emissiveIntensity={0.18}
              metalness={1}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Two Ultra-Thin Champagne-Gold Flowing Spline Ribbons */}
      <mesh ref={ribbonLeftRef} geometry={ribbonLeftGeo}>
        <meshStandardMaterial
          color={CEREMONY_PALETTE.champagneGold}
          metalness={1}
          roughness={0.2}
          transparent
          opacity={intensity.ribbonOpacity}
        />
      </mesh>
      <mesh ref={ribbonRightRef} geometry={ribbonRightGeo}>
        <meshStandardMaterial
          color={CEREMONY_PALETTE.champagneGold}
          metalness={1}
          roughness={0.2}
          transparent
          opacity={intensity.ribbonOpacity}
        />
      </mesh>

      {/* 5-Layer GPU-Instanced Particle System */}
      {particlesEnabled && (
        <group name="CeremonyParticles">
          <instancedMesh ref={dustRef} args={[undefined, undefined, dustCount]} frustumCulled={false}>
            <sphereGeometry args={[1, 6, 6]} />
            <meshBasicMaterial color={CEREMONY_PALETTE.highlightGold} transparent opacity={0.45 * intensity.particleOpacity} depthWrite={false} />
          </instancedMesh>
          <instancedMesh ref={bokehRef} args={[undefined, undefined, bokehCount]} frustumCulled={false}>
            <circleGeometry args={[1, 16]} />
            <meshBasicMaterial color="#F2D89B" transparent opacity={0.14 * intensity.particleOpacity} depthWrite={false} />
          </instancedMesh>
          <instancedMesh ref={flakeRef} args={[undefined, undefined, flakeCount]} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.metallicGold} metalness={1} roughness={0.18} />
          </instancedMesh>
          <instancedMesh ref={auraRef} args={[undefined, undefined, auraCount]} frustumCulled={false}>
            <sphereGeometry args={[1, 6, 6]} />
            <meshBasicMaterial color={CEREMONY_PALETTE.highlightGold} transparent opacity={0.55 * intensity.particleOpacity} depthWrite={false} />
          </instancedMesh>
          <instancedMesh ref={confettiRef} args={[undefined, undefined, confettiCount]} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial metalness={0.82} roughness={0.26} />
          </instancedMesh>
        </group>
      )}
    </group>
  );
}
