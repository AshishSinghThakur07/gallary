import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  RESONANCE_CONFIG,
  type ResonanceMode,
} from './resonanceConfig';
import type { ResonancePointerState } from './ResonanceFieldViewer';
import { createResonanceSimulation } from './resonanceSimulation';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function StudioSoftboxEnv({ light }: { light: boolean }) {
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const { scene, gl } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(light ? '#F5F1E8' : '#0E1729');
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

    if (light) {
      panel('#FFFFFF', 1.65, [7, 9, 5], [10, 6]);
      panel('#EAE3D4', 1.15, [-8, 5, 4], [10, 6]);
      panel('#FFF6EA', 1.3, [0, 10, -3], [12, 4]);
    } else {
      panel('#FFF3E2', 2.8, [7, 8, 5], [9, 5]);
      panel('#A9C7EE', 1.45, [-8, 4, 4], [10, 6]);
      panel('#F7F4EC', 1.9, [0, 10, -2], [11, 3.5]);
      panel('#FF9A2E', 1.2, [0, 3, -8], [10, 2.5]);
    }

    const rt = pmrem.fromScene(envScene, 0.05);
    scene.environment = rt.texture;
    scene.environmentIntensity = light ? 0.55 : 0.85;
    invalidate();

    quad.dispose();
    for (const mat of mats) mat.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === rt.texture) scene.environment = null;
      rt.dispose();
    };
  }, [get, invalidate, light]);

  return null;
}

interface KineticMatrixProps {
  mode: ResonanceMode;
  variant: 'framed' | 'background';
  paused: boolean;
  reducedMotion: boolean;
  pointerRef: { current: ResonancePointerState };
  onFirstFrame: () => void;
}

function KineticMatrix({
  mode,
  variant,
  paused,
  reducedMotion,
  pointerRef,
  onFirstFrame,
}: KineticMatrixProps) {
  const isBg = variant === 'background';
  const invalidate = useThree((s) => s.invalidate);
  const viewportW = useThree((s) => s.size.width);
  const isMobileBg = isBg && viewportW < 768;
  const {
    gridCount,
    spacing: baseSpacing,
    shaftRadius: baseShaftR,
    capRadius: baseCapR,
    capHeight,
    minHeight,
    maxHeight,
    palette,
    lightPalette,
    physics,
  } = RESONANCE_CONFIG;

  const N = isBg ? 24 : gridCount;
  const spacing = isBg ? 0.36 : baseSpacing;
  const shaftRadius = isBg ? 0.125 : baseShaftR;
  const capRadius = isBg ? 0.128 : baseCapR;
  const half = (N - 1) * 0.5;
  const traySpan = N * spacing + 0.36;

  const pal = useMemo(() => {
    const src = isBg ? lightPalette : palette;
    return {
      cTrough: new THREE.Color(src.capTrough),
      cMid: new THREE.Color(src.capMid),
      cIvory: new THREE.Color(src.capIvory),
      cCrest: new THREE.Color(src.capCrest),
      cImpulse: new THREE.Color(src.capImpulse),
      shaftHex: src.shaftColor,
    };
  }, [isBg, lightPalette, palette]);

  const sim = useMemo(() => createResonanceSimulation(N, spacing), [N, spacing]);
  const rigRef = useRef<THREE.Group>(null);
  const shaftsRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(1.65);
  const firstRef = useRef(false);
  const camTiltRef = useRef({ rx: 0, ry: 0 });
  const finePointerRef = useRef(false);
  const lastHoverCellRef = useRef({ x: -1, z: -1 });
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
    const shaft = new THREE.CylinderGeometry(shaftRadius, shaftRadius * 1.04, 1, isBg ? 14 : 20);
    shaft.translate(0, 0.5, 0);
    const cap = new THREE.CylinderGeometry(capRadius * 0.96, capRadius, capHeight, isBg ? 14 : 20);
    const tray = new THREE.BoxGeometry(traySpan, 0.24, traySpan);
    const rim = new THREE.BoxGeometry(traySpan + 0.14, 0.06, traySpan + 0.14);
    const hitPlane = new THREE.PlaneGeometry(traySpan, traySpan);
    return { shaft, cap, tray, rim, hitPlane };
  }, [shaftRadius, capRadius, capHeight, traySpan, isBg]);

  const materials = useMemo(() => {
    const shaftMat = new THREE.MeshStandardMaterial({
      color: pal.shaftHex,
      roughness: isBg ? 0.66 : 0.42,
      metalness: isBg ? 0.12 : 0.72,
    });
    // MUST stay pure #FFFFFF so instancedMesh.setColorAt multiplies true hues
    const capMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: isBg ? 0.48 : 0.3,
      metalness: isBg ? 0.12 : 0.26,
    });
    const trayMat = new THREE.MeshStandardMaterial({
      color: palette.trayColor,
      roughness: 0.68,
      metalness: 0.32,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#2B3A52',
      roughness: 0.4,
      metalness: 0.76,
    });
    return { shaftMat, capMat, trayMat, rimMat };
  }, [pal.shaftHex, isBg, palette.trayColor]);

  useEffect(() => {
    return () => {
      geometries.shaft.dispose();
      geometries.cap.dispose();
      geometries.tray.dispose();
      geometries.rim.dispose();
      geometries.hitPlane.dispose();
      materials.shaftMat.dispose();
      materials.capMat.dispose();
      materials.trayMat.dispose();
      materials.rimMat.dispose();
    };
  }, [geometries, materials]);

  const writeInstances = () => {
    const shafts = shaftsRef.current;
    const caps = capsRef.current;
    if (!shafts || !caps) return;

    const hRange = (isBg ? 2.15 : maxHeight) - minHeight;
    for (let z = 0; z < N; z += 1) {
      const zPos = (z - half) * spacing;
      const zOff = z * N;
      for (let x = 0; x < N; x += 1) {
        const i = zOff + x;
        const xPos = (x - half) * spacing;
        const hNorm = sim.heights[i];
        const e = sim.energy[i];
        const imp = sim.impulse[i];
        const h = minHeight + hNorm * hRange;

        _dummy.position.set(xPos, 0, zPos);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, h, 1);
        _dummy.updateMatrix();
        shafts.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(xPos, h + capHeight * 0.46, zPos);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        caps.setMatrixAt(i, _dummy.matrix);

        if (isBg) {
          // Soft architectural ivory-stone field with restrained orange crests
          if (e < 0.36) {
            _color.lerpColors(pal.cTrough, pal.cMid, e / 0.36);
          } else if (e < 0.66) {
            _color.lerpColors(pal.cMid, pal.cIvory, (e - 0.36) / 0.3);
          } else {
            _color.lerpColors(pal.cIvory, pal.cCrest, Math.min(1, (e - 0.66) / 0.28));
          }
        } else if (e < 0.28) {
          _color.lerpColors(pal.cTrough, pal.cMid, e / 0.28);
        } else if (e < 0.56) {
          _color.lerpColors(pal.cMid, pal.cIvory, (e - 0.28) / 0.28);
        } else {
          _color.lerpColors(pal.cIvory, pal.cCrest, Math.min(1, (e - 0.56) / 0.26));
        }
        if (imp > 0.02) {
          _color.lerp(pal.cImpulse, Math.min(0.68, imp * 0.68));
        }
        caps.setColorAt(i, _color);
      }
    }
    shafts.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    if (caps.instanceColor) caps.instanceColor.needsUpdate = true;
  };

  useEffect(() => {
    sim.step(timeRef.current, 0, mode);
    writeInstances();
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, invalidate]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, Math.max(0, rawDelta));

    // Forward hero click ripples directly into the simulation even over scrims
    const clickSeq = pointerRef.current.clickSeq ?? 0;
    if (isBg && clickSeq !== lastClickSeqRef.current) {
      lastClickSeqRef.current = clickSeq;
      const cnx = pointerRef.current.clickNx ?? 0;
      const cny = pointerRef.current.clickNy ?? 0;
      const gx = (cnx * 0.42 + 0.5) * (N - 1);
      const gz = (cny * 0.42 + 0.5) * (N - 1);
      sim.disturbGrid(gx, gz, physics.clickImpulse * 1.15, 3.4);
      sim.step(timeRef.current, 0.016, mode);
      writeInstances();
      invalidate();
    }

    // In background mode, moving pointer anywhere over the Hero emits responsive ripples
    if (isBg && finePointerRef.current && pointerRef.current.inside && !reducedMotion) {
      const { nx, ny } = pointerRef.current;
      const moved =
        Math.hypot(nx - lastGlobalPtrRef.current.nx, ny - lastGlobalPtrRef.current.ny);
      if (moved > 0.025) {
        lastGlobalPtrRef.current = { nx, ny };
        const gx = (nx * 0.42 + 0.5) * (N - 1);
        const gz = (ny * 0.42 + 0.5) * (N - 1);
        sim.disturbGrid(gx, gz, physics.hoverImpulse * 1.65, 2.5);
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

    const rig = rigRef.current;
    if (rig) {
      const canTilt = finePointerRef.current && pointerRef.current.inside && !reducedMotion;
      const targetRx = canTilt
        ? pointerRef.current.ny * (isBg ? 0.024 : 0.052)
        : 0;
      const targetRy = canTilt
        ? pointerRef.current.nx * (isBg ? 0.036 : 0.075)
        : 0;
      // Independent slow ambient harmonic drift (disabled on reduced motion)
      const driftX = !paused && !reducedMotion ? Math.cos(timeRef.current * 0.17) * 0.008 : 0;
      const driftY = !paused && !reducedMotion ? Math.sin(timeRef.current * 0.24) * 0.014 : 0;
      const alpha = 1 - Math.exp(-4.2 * dt);
      camTiltRef.current.rx += (targetRx + driftX - camTiltRef.current.rx) * alpha;
      camTiltRef.current.ry += (targetRy + driftY - camTiltRef.current.ry) * alpha;
      rig.rotation.x = camTiltRef.current.rx;
      rig.rotation.y = Math.PI * (isBg ? 0.22 : 0.25) + camTiltRef.current.ry;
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

  const handlePlaneMove = (e: ThreeEvent<PointerEvent>) => {
    if (reducedMotion || !rigRef.current) return;
    const local = rigRef.current.worldToLocal(e.point.clone());
    const gx = Math.round(local.x / spacing + half);
    const gz = Math.round(local.z / spacing + half);
    if (gx !== lastHoverCellRef.current.x || gz !== lastHoverCellRef.current.z) {
      lastHoverCellRef.current = { x: gx, z: gz };
      sim.disturbWorld(local.x, local.z, physics.hoverImpulse, 2.2);
      if (paused) {
        sim.step(timeRef.current, 0.016, mode);
        writeInstances();
        invalidate();
      }
    }
  };

  const handlePlaneDown = (e: ThreeEvent<PointerEvent>) => {
    if (!rigRef.current) return;
    const local = rigRef.current.worldToLocal(e.point.clone());
    sim.disturbWorld(local.x, local.z, physics.clickImpulse, 3.2);
    sim.step(timeRef.current, 0.016, mode);
    writeInstances();
    invalidate();
  };

  return (
    <group
      ref={rigRef}
      rotation={[0, Math.PI * (isBg ? 0.22 : 0.25), 0]}
      position={isBg ? (isMobileBg ? [0.35, -0.62, -0.35] : [1.65, -0.78, -0.45]) : [0, -0.52, 0]}
      scale={isMobileBg ? 0.92 : 1}
    >
      {/* Hide plinth tray in full-bleed background mode so rods rise straight from warm ivory */}
      {!isBg && (
        <>
          <mesh geometry={geometries.tray} material={materials.trayMat} position={[0, -0.12, 0]} receiveShadow />
          <mesh geometry={geometries.rim} material={materials.rimMat} position={[0, -0.02, 0]} receiveShadow />
        </>
      )}

      {/* Brushed shafts (1 draw call) */}
      <instancedMesh
        ref={shaftsRef}
        args={[geometries.shaft, materials.shaftMat, N * N]}
        castShadow
        receiveShadow
      />

      {/* Anodized color-shifting caps (1 draw call) */}
      <instancedMesh
        ref={capsRef}
        args={[geometries.cap, materials.capMat, N * N]}
        receiveShadow
      />

      {/* Raycastable surface matching field height */}
      <mesh
        geometry={geometries.hitPlane}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.85, 0]}
        onPointerMove={handlePlaneMove}
        onPointerDown={handlePlaneDown}
        onPointerLeave={() => {
          lastHoverCellRef.current = { x: -1, z: -1 };
        }}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export interface ResonanceFieldSceneProps {
  mode: ResonanceMode;
  variant?: 'framed' | 'background';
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
  variant = 'framed',
  paused,
  reducedMotion,
  pointerRef,
  onFirstFrame,
  onContextLost,
}: ResonanceFieldSceneProps) {
  const isBg = variant === 'background';
  const isMobileInit = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    [],
  );
  const shadowSize = isMobileInit ? 512 : 1024;
  return (
    <Canvas
      frameloop={paused || reducedMotion ? 'demand' : 'always'}
      dpr={[1, isMobileInit ? 1.2 : isBg ? 1.35 : 1.5]}
      shadows="percentage"
      camera={{
        position: isBg ? [0.2, 5.1, 8.2] : [0, 6.4, 9.6],
        fov: isBg ? 32 : 28,
        near: 0.1,
        far: 44,
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: isBg ? 'default' : 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isBg ? 1.05 : 1.1,
      }}
      onCreated={({ gl, camera }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = isBg ? 1.05 : 1.1;
        camera.lookAt(isBg ? 0.45 : 0, isBg ? 0.12 : 0.14, 0);
      }}
      style={{ width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' }}
      aria-label="Resonance Field kinetic background sculpture"
      role="img"
    >
      <ContextGuard onContextLost={onContextLost} />
      <StudioSoftboxEnv light={isBg} />

      <hemisphereLight
        args={isBg ? ['#FFFFFF', '#DDD5C4', 1.25] : ['#DCE8F7', '#182438', 0.92]}
      />
      <directionalLight
        position={isBg ? [6.5, 9.5, 4.8] : [6.2, 9.2, 4.4]}
        intensity={isBg ? 1.65 : 2.65}
        color={isBg ? '#FFF9F0' : '#FFF4E4'}
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={isBg ? -6.2 : -4.6}
        shadow-camera-right={isBg ? 6.2 : 4.6}
        shadow-camera-top={isBg ? 6.2 : 4.6}
        shadow-camera-bottom={isBg ? -6.2 : -4.6}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={3.5}
      />
      <directionalLight
        position={[-6.0, 4.0, 3.2]}
        intensity={isBg ? 0.72 : 1.15}
        color={isBg ? '#EDE7DA' : '#B8D2F0'}
      />
      <directionalLight
        position={[0.4, 3.8, -6.4]}
        intensity={isBg ? 0.85 : 1.5}
        color={isBg ? '#FFECD4' : '#FFE4C2'}
      />

      <KineticMatrix
        mode={mode}
        variant={variant}
        paused={paused}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        onFirstFrame={onFirstFrame}
      />
    </Canvas>
  );
}

export default ResonanceFieldScene;
