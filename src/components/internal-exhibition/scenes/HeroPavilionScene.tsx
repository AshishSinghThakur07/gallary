import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BrandedSignage } from '../BrandedSignage';
import { ExhibitionStall } from '../ExhibitionStall';
import { INTERNAL_SCENE_TOKENS } from '../exhibitionVisualTokens';
import { ScrollSceneController } from '../ScrollSceneController';
import {
  paintGateHeroBanner,
  paintVerticalBanner,
} from '../signageCanvas';
import { StudioRig } from '../StudioRig';

const WAYPOINTS = [
  { t: 0.0, pos: new THREE.Vector3(7.4, 4.1, 10.6), look: new THREE.Vector3(0, 1.35, 0), fov: 42 },
  { t: 0.22, pos: new THREE.Vector3(3.2, 2.55, 7.6), look: new THREE.Vector3(0, 1.45, 0.4), fov: 38 },
  { t: 0.48, pos: new THREE.Vector3(-3.8, 2.7, 7.4), look: new THREE.Vector3(-0.3, 1.3, -0.4), fov: 39 },
  { t: 0.76, pos: new THREE.Vector3(5.6, 3.6, 9.6), look: new THREE.Vector3(0, 1.3, -0.2), fov: 43 },
  { t: 1.0, pos: new THREE.Vector3(4.6, 3.1, 8.8), look: new THREE.Vector3(0, 1.35, 0), fov: 40 },
];

function HeroCameraSequence() {
  const { get, size } = useThree();
  const elapsedRef = useRef(0);
  const posCurve = useMemo(
    () => new THREE.CatmullRomCurve3(WAYPOINTS.map((w) => w.pos), false, 'centripetal', 0.5),
    [],
  );
  const lookCurve = useMemo(
    () => new THREE.CatmullRomCurve3(WAYPOINTS.map((w) => w.look), false, 'centripetal', 0.5),
    [],
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    elapsedRef.current = Math.min(10, elapsedRef.current + dt);
    const t = elapsedRef.current / 10;
    const cam = get().camera;

    // Subtle scroll-linked parallax nudge after landing
    const scrollFactor =
      typeof window !== 'undefined' ? Math.min(1, window.scrollY / 680) : 0;

    const p = posCurve.getPoint(t);
    const l = lookCurve.getPoint(t);
    const aspect = Math.max(1, size.width) / Math.max(1, size.height);
    const mobilePull = aspect < 0.85 ? 1.32 : 1;

    cam.position.set(
      p.x * mobilePull,
      p.y + scrollFactor * 0.55,
      p.z * mobilePull + scrollFactor * 0.85,
    );
    cam.lookAt(l.x, l.y - scrollFactor * 0.15, l.z);

    if (cam instanceof THREE.PerspectiveCamera) {
      const targetFov = aspect < 0.85 ? 48 : 40 + (1 - t) * 2;
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = targetFov;
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}

function HeroPavilionWorld() {
  const { materials, palette } = INTERNAL_SCENE_TOKENS;
  const drawBannerL = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      paintVerticalBanner(ctx, w, h, 'RRGI', 'SHOWCASE'),
    [],
  );
  const drawBannerR = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      paintVerticalBanner(ctx, w, h, '2026', 'SIX ZONES'),
    [],
  );

  return (
    <group name="HeroPavilionWorld">
      <StudioRig background={palette.deepNavy} contactShadowScale={22} />
      <HeroCameraSequence />

      {/* Ground plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[54, 54]} />
        <meshStandardMaterial color={palette.deepNavy} roughness={0.96} metalness={0.02} />
      </mesh>

      {/* Main stepped architectural entrance plinth */}
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.28, 8.2]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>
      <mesh position={[0, 0.34, 0]} receiveShadow castShadow>
        <boxGeometry args={[12.4, 0.12, 7.8]} />
        <meshStandardMaterial {...materials.ivory} />
      </mesh>
      {/* Signature orange threshold edge strip */}
      <mesh position={[0, 0.28, 3.92]}>
        <boxGeometry args={[4.4, 0.04, 0.04]} />
        <meshStandardMaterial {...materials.orange} />
      </mesh>

      {/* Grand entrance portal directly facing hero establishing camera */}
      <group position={[0, 0.4, 3.15]}>
        <mesh position={[-2.2, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.7, 0.28]} />
          <meshStandardMaterial {...materials.charcoal} />
        </mesh>
        <mesh position={[2.2, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.7, 0.28]} />
          <meshStandardMaterial {...materials.charcoal} />
        </mesh>
        <mesh position={[0, 2.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.85, 0.56, 0.34]} />
          <meshStandardMaterial {...materials.ivory} />
        </mesh>
        <mesh position={[0, 2.95, -0.02]}>
          <boxGeometry args={[4.95, 0.64, 0.28]} />
          <meshStandardMaterial {...materials.navyFrame} />
        </mesh>
        <BrandedSignage
          cacheKey="hero-gate-fascia"
          width={4.75}
          height={0.5}
          resolution={[2048, 224]}
          draw={paintGateHeroBanner}
          position={[0, 2.95, 0.175]}
        />
      </group>

      {/* Vertical institutional banners flanking the entrance */}
      <group position={[-3.3, 0.4, 3.1]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[0.06, 2.5, 0.06]} />
          <meshStandardMaterial {...materials.charcoal} />
        </mesh>
        <BrandedSignage
          cacheKey="hero-banner-left"
          width={0.76}
          height={1.65}
          resolution={[320, 680]}
          draw={drawBannerL}
          position={[0, 1.48, 0.05]}
        />
      </group>
      <group position={[3.3, 0.4, 3.1]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[0.06, 2.5, 0.06]} />
          <meshStandardMaterial {...materials.charcoal} />
        </mesh>
        <BrandedSignage
          cacheKey="hero-banner-right"
          width={0.76}
          height={1.65}
          resolution={[320, 680]}
          draw={drawBannerR}
          position={[0, 1.48, 0.05]}
        />
      </group>

      {/* Three flanking rear exhibition stalls providing architectural depth */}
      <ExhibitionStall id="hero-sci" code="01" title="SCIENCE" position={[-3.5, 0.4, -1.6]} />
      <ExhibitionStall id="hero-tech" code="02" title="TECHNOLOGY" position={[0, 0.4, -1.9]} height={2.1} />
      <ExhibitionStall id="hero-art" code="04" title="CREATIVE ARTS" position={[3.5, 0.4, -1.6]} accentColor={palette.editorialRed} />
    </group>
  );
}

export function HeroPavilionStage() {
  return (
    <ScrollSceneController
      cameraPosition={[7.4, 4.1, 10.6]}
      cameraFov={42}
      fallbackTitle="RRGI Exhibition 2026 Pavilion"
      fallbackVariant="pavilion"
      ariaLabel="Interactive 3D architectural entrance pavilion for RRGI Exhibition 2026"
    >
      <HeroPavilionWorld />
    </ScrollSceneController>
  );
}

export default HeroPavilionStage;
