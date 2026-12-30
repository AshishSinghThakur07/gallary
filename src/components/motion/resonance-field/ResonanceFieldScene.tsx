import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  RESONANCE_CONFIG,
  type ResonanceMode,
} from './resonanceConfig';
import type { ResonancePointerState } from './ResonanceFieldViewer';
import { createResonanceSimulation } from './resonanceSimulation';

const _dummy = new THREE.Object3D();
const _capColor = new THREE.Color();
const _shaftColor = new THREE.Color();

/**
 * Bright high-key daylight studio environment keeping white ceramic pistons
 * clean and luminous (never grey or dark blue) and orange pistons vibrant.
 */
function HighKeyStudioEnv() {
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const { scene, gl } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#FFFCF6');
    const quad = new THREE.PlaneGeometry(1, 1);
    const mats: THREE.MeshBasicMaterial[] = [];

    const panel = (
      hex: string,
      mult: number,
      pos: [number, number, number],
      scale: [number, number],
    ) => {
      const m = new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex).multiplyScalar(mult),
        side: THREE.DoubleSide,
      });
      mats.push(m);
      const mesh = new THREE.Mesh(quad, m);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.scale.set(scale[0], scale[1], 1);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    };

    // Broad diffused daylight softboxes (calibrated to preserve true #FF8500 saturation)
    panel('#FFFFFF', 1.18, [6, 11, 6], [16, 10]);
    panel('#FFFCF6', 1.04, [-8, 7, 5], [14, 10]);
    panel('#FFFFFF', 1.1, [0, 12, -4], [18, 8]);
    panel('#FFF2E0', 0.96, [0, 4, -9], [14, 5]);

    const rt = pmrem.fromScene(envScene, 0.04);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.52;
    invalidate();

    quad.dispose();
    for (const mat of mats) mat.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === rt.texture) scene.environment = null;
      rt.dispose();
    };
  }, [get, invalidate]);

  return null;
}

interface KineticMatrixProps {
  mode: ResonanceMode;
  paused: boolean;
  reducedMotion: boolean;
  pointerRef: { current: ResonancePointerState };
  onFirstFrame: () => void;
}

/**
 * Builds a precision chamfered piston cap using LatheGeometry so daylight
 * glides smoothly around every rounded edge with zero polygon faceting.
 */
function createBeveledCapGeometry(radius: number, height: number, segments: number) {
  const bevel = Math.min(radius * 0.16, height * 0.42);
  const pts = [
    new THREE.Vector2(0, -height * 0.5),
    new THREE.Vector2(radius, -height * 0.5),
    new THREE.Vector2(radius, height * 0.5 - bevel),
    new THREE.Vector2(radius - bevel * 0.35, height * 0.5 - bevel * 0.28),
    new THREE.Vector2(radius - bevel, height * 0.5),
    new THREE.Vector2(0, height * 0.5),
  ];
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

function KineticMatrix({
  mode,
  paused,
  reducedMotion,
  pointerRef,
  onFirstFrame,
}: KineticMatrixProps) {
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);
  const viewportW = useThree((s) => s.size.width);
  const viewportH = useThree((s) => s.size.height);
  const isMobile = viewportW < 768;
  const isPortraitMobile = isMobile && viewportH > viewportW;

  const {
    spacing: baseSpacing,
    shaftRadius,
    capRadius,
    capHeight,
    minHeight,
    maxHeight,
    lightPalette,
    physics,
  } = RESONANCE_CONFIG;

  // Oversized isometric field extending past all four viewport edges (+15–25% overscan)
  // Mobile uses the same piston spacing as desktop so cylindrical proportions stay refined.
  const N = isMobile ? 32 : 48;
  const spacing = baseSpacing;
  const half = (N - 1) * 0.5;
  const radialSegs = isMobile ? 16 : 28;

  // Gently widen FOV on portrait mobile (<768px) to reveal balanced white & orange waves
  useEffect(() => {
    const cam = get().camera;
    if (cam instanceof THREE.PerspectiveCamera) {
      const nextFov = isPortraitMobile ? 29.5 : 25;
      if (Math.abs(cam.fov - nextFov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
        invalidate();
      }
    }
  }, [get, isPortraitMobile, invalidate]);

  const pal = useMemo(
    () => ({
      white: new THREE.Color(lightPalette.primaryWhite),
      warmWhite: new THREE.Color(lightPalette.warmWhite),
      softIvory: new THREE.Color(lightPalette.softIvory),
      lightOrange: new THREE.Color(lightPalette.lightOrange),
      warmOrange: new THREE.Color(lightPalette.warmOrange),
      orange: new THREE.Color(lightPalette.signatureOrange),
    }),
    [lightPalette],
  );

  const sim = useMemo(
    () => createResonanceSimulation(N, spacing, { quietCenter: true }),
    [N, spacing],
  );

  const shaftsRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(2.15);
  const firstRef = useRef(false);
  const finePointerRef = useRef(false);
  const lastGlobalPtrRef = useRef({ nx: 0, ny: 0 });
  const lastClickSeqRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      finePointerRef.current = mq.matches;
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const geometries = useMemo(() => {
    const shaft = new THREE.CylinderGeometry(shaftRadius, shaftRadius * 1.015, 1, radialSegs);
    shaft.translate(0, 0.5, 0);
    const cap = createBeveledCapGeometry(capRadius, capHeight, radialSegs);
    return { shaft, cap };
  }, [shaftRadius, capRadius, capHeight, radialSegs]);

  // Pure white base allows instance colors to render true ceramic white & satin orange
  const materials = useMemo(() => {
    const shaftMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.52,
      metalness: 0.03,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.44,
      metalness: 0.04,
    });
    return { shaftMat, capMat };
  }, []);

  useEffect(() => {
    return () => {
      geometries.shaft.dispose();
      geometries.cap.dispose();
      materials.shaftMat.dispose();
      materials.capMat.dispose();
    };
  }, [geometries, materials]);

  const writeInstances = () => {
    const shafts = shaftsRef.current;
    const caps = capsRef.current;
    if (!shafts || !caps) return;

    const hRange = maxHeight - minHeight;
    for (let z = 0; z < N; z += 1) {
      const zPos = (z - half) * spacing;
      const zOff = z * N;
      for (let x = 0; x < N; x += 1) {
        const i = zOff + x;
        const xPos = (x - half) * spacing;
        const hNorm = sim.heights[i];
        const oMix = sim.orangeMix[i];
        const h = minHeight + hNorm * hRange;

        _dummy.position.set(xPos, 0, zPos);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, h, 1);
        _dummy.updateMatrix();
        shafts.setMatrixAt(i, _dummy.matrix);

        // Flush seat into cylinder top (zero gap, zero floating cap)
        _dummy.position.set(xPos, h + capHeight * 0.34, zPos);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        caps.setMatrixAt(i, _dummy.matrix);

        // Strict WHITE & ORANGE color synthesis only
        if (oMix <= 0.01) {
          _capColor.lerpColors(pal.warmWhite, pal.white, Math.min(1, hNorm * 1.15));
          _shaftColor.lerpColors(pal.softIvory, pal.warmWhite, Math.min(1, hNorm * 0.95));
        } else if (oMix < 0.5) {
          const u = oMix * 2;
          _capColor.lerpColors(pal.warmWhite, pal.lightOrange, u);
          _shaftColor.lerpColors(pal.softIvory, pal.lightOrange, u * 0.88);
        } else {
          const u = (oMix - 0.5) * 2;
          _capColor.lerpColors(pal.lightOrange, pal.orange, u);
          _shaftColor.lerpColors(pal.warmOrange, pal.orange, u);
        }

        caps.setColorAt(i, _capColor);
        shafts.setColorAt(i, _shaftColor);
      }
    }

    shafts.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    if (shafts.instanceColor) shafts.instanceColor.needsUpdate = true;
    if (caps.instanceColor) caps.instanceColor.needsUpdate = true;
  };

  useEffect(() => {
    sim.step(timeRef.current, 0, mode);
    writeInstances();
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, N, spacing, invalidate]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, Math.max(0, rawDelta));

    // Map hero screen coordinates directly into the 45°-rotated grid plane
    const screenToGrid = (nx: number, ny: number) => {
      const sx = nx * (isMobile ? 0.34 : 0.42);
      const sy = ny * (isMobile ? 0.34 : 0.42);
      // Inverse 45° rotation to align pointer ripple straight under cursor
      const gx = ((sx + sy) * 0.7071 + 0.5) * (N - 1);
      const gz = ((sy - sx) * 0.7071 + 0.5) * (N - 1);
      return { gx, gz };
    };

    const clickSeq = pointerRef.current.clickSeq ?? 0;
    if (clickSeq !== lastClickSeqRef.current) {
      lastClickSeqRef.current = clickSeq;
      if (!reducedMotion) {
        const { gx, gz } = screenToGrid(
          pointerRef.current.clickNx ?? 0,
          pointerRef.current.clickNy ?? 0,
        );
        sim.disturbGrid(gx, gz, physics.clickImpulse, 4.2);
        sim.step(timeRef.current, 0.016, mode);
        writeInstances();
        invalidate();
      }
    }

    if (finePointerRef.current && pointerRef.current.inside && !reducedMotion) {
      const { nx, ny } = pointerRef.current;
      const moved = Math.hypot(nx - lastGlobalPtrRef.current.nx, ny - lastGlobalPtrRef.current.ny);
      if (moved > 0.025) {
        lastGlobalPtrRef.current = { nx, ny };
        const { gx, gz } = screenToGrid(nx, ny);
        sim.disturbGrid(gx, gz, physics.hoverImpulse, 3.8);
        if (paused) {
          sim.step(timeRef.current, 0.016, mode);
          writeInstances();
          invalidate();
        }
      }
    }

    if (!paused && !reducedMotion) {
      timeRef.current += dt;
      sim.step(timeRef.current, dt, mode);
      writeInstances();
    }

    if (!firstRef.current) {
      firstRef.current = true;
      requestAnimationFrame(() => {
        onFirstFrame();
        invalidate();
        requestAnimationFrame(() => invalidate());
      });
    }
  });

  return (
    <group
      rotation={[0, Math.PI * 0.25, 0]}
      position={isPortraitMobile ? [0, -0.82, -2.35] : [0, -0.82, -2.1]}
    >
      {/* Precision white/orange cylinder bodies (1 draw call; soft shadows enabled on mobile too) */}
      <instancedMesh
        ref={shaftsRef}
        args={[geometries.shaft, materials.shaftMat, N * N]}
        castShadow
        receiveShadow
      />

      {/* Beveled ceramic-white & satin-orange piston caps (1 draw call) */}
      <instancedMesh
        ref={capsRef}
        args={[geometries.cap, materials.capMat, N * N]}
        receiveShadow
      />
    </group>
  );
}

export interface ResonanceFieldSceneProps {
  mode: ResonanceMode;
  paused: boolean;
  reducedMotion: boolean;
  pointerRef: { current: ResonancePointerState };
  onFirstFrame: () => void;
  onContextLost: () => void;
}

function ContextGuard({ onContextLost }: { onContextLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    const handler = (ev: Event) => {
      ev.preventDefault();
      onContextLost();
    };
    el.addEventListener('webglcontextlost', handler, false);
    return () => el.removeEventListener('webglcontextlost', handler, false);
  }, [gl, onContextLost]);
  return null;
}

export function ResonanceFieldScene({
  mode,
  paused,
  reducedMotion,
  pointerRef,
  onFirstFrame,
  onContextLost,
}: ResonanceFieldSceneProps) {
  const isMobileInit = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    [],
  );
  const shadowSize = isMobileInit ? 512 : 1024;

  return (
    <Canvas
      frameloop={paused || reducedMotion ? 'demand' : 'always'}
      dpr={[1, isMobileInit ? 1.25 : 1.5]}
      shadows="percentage"
      camera={{
        position: [0, 7.6, 10.4],
        fov: 25,
        near: 0.2,
        far: 60,
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'default',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.96,
      }}
      onCreated={({ gl, camera }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.96;
        camera.lookAt(0, 0.25, 0);
      }}
      style={{ width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' }}
      aria-label="Full-screen white and orange kinetic piston field"
      role="img"
    >
      <ContextGuard onContextLost={onContextLost} />
      <HighKeyStudioEnv />

      {/* Warm high-key daylight illumination (zero black/grey shadow patches, true satin orange) */}
      <hemisphereLight args={['#FFFFFF', '#F7F4EC', 1.48]} />
      <directionalLight
        position={[7.0, 11.5, 5.5]}
        intensity={1.32}
        color="#FFFCF6"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
        shadow-radius={4}
      />
      <directionalLight
        position={[-7.5, 5.5, 4.0]}
        intensity={0.68}
        color="#FFFFFF"
      />
      <directionalLight
        position={[0.5, 4.5, -8.5]}
        intensity={0.44}
        color="#FFECD4"
      />

      <KineticMatrix
        mode={mode}
        paused={paused}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        onFirstFrame={onFirstFrame}
      />
    </Canvas>
  );
}

export default ResonanceFieldScene;
