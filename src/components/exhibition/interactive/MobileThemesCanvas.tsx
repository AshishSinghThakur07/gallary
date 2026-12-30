import { Fragment, useEffect, useMemo, useRef } from 'react';
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OVERVIEW_CYCLE_SEC } from '@/components/engineering-illustrations/overview/config/overviewLayout';
import { createOverviewMaterials } from '@/components/engineering-illustrations/overview/config/overviewMaterials';
import { MiniBridge } from '@/components/engineering-illustrations/overview/models/MiniBridge';
import { MiniCommunicationTower } from '@/components/engineering-illustrations/overview/models/MiniCommunicationTower';
import { MiniDNA } from '@/components/engineering-illustrations/overview/models/MiniDNA';
import { MiniEngine } from '@/components/engineering-illustrations/overview/models/MiniEngine';
import { MiniProcessor } from '@/components/engineering-illustrations/overview/models/MiniProcessor';
import { MiniRobot } from '@/components/engineering-illustrations/overview/models/MiniRobot';
import { MiniWindTurbine } from '@/components/engineering-illustrations/overview/models/MiniWindTurbine';
import type { ExhibitionThemeId } from './types/exhibition.types';

interface TileCameraSpec {
  id: ExhibitionThemeId;
  cam: readonly [number, number, number];
  target: readonly [number, number, number];
  fov: number;
}

const TILE_SPECS: readonly TileCameraSpec[] = [
  { id: 'computing-ai', cam: [1.62, 1.48, 1.82], target: [0, 0.08, 0], fov: 28 },
  { id: 'robotics-mechatronics', cam: [1.55, 1.15, 1.75], target: [0.06, 0.34, 0], fov: 34 },
  { id: 'mechanical-engineering', cam: [1.55, 0.96, 1.72], target: [0.05, 0.34, 0], fov: 34 },
  { id: 'electronics-communication', cam: [1.88, 1.15, 2.08], target: [0.02, 0.65, -0.02], fov: 36 },
  { id: 'civil-engineering', cam: [1.95, 1.48, 3.35], target: [0, 0.36, 0], fov: 35 },
  { id: 'biotechnology-healthcare', cam: [1.55, 0.92, 1.75], target: [0, 0.52, 0], fov: 35 },
  { id: 'energy-sustainability', cam: [2.52, 1.66, 3.45], target: [0.1, 0.96, 0.08], fov: 38 },
];

const NOOP = () => {};
const NOOP_HOVER = () => {};

function TileLights() {
  return (
    <>
      <hemisphereLight args={['#F5ECD9', '#1A2840', 1.2]} />
      <directionalLight color="#FFE9C8" intensity={2.65} position={[-3.5, 6.2, 4.5]} />
      <directionalLight color="#BBD2F0" intensity={1.15} position={[4.5, 3.2, 2.5]} />
      <directionalLight color="#DCE8FA" intensity={1.38} position={[1.6, 3.8, -5.0]} />
    </>
  );
}

interface ScissorScenesProps {
  stageRefs: { current: Partial<Record<ExhibitionThemeId, HTMLDivElement | null>> };
  active: boolean;
  onFirstFrame: () => void;
}

function ScissorScenes({ stageRefs, active, onFirstFrame }: ScissorScenesProps) {
  const materials = useMemo(() => createOverviewMaterials(), []);
  const timeRef = useRef(2.6);
  const readyRef = useRef(false);

  const views = useMemo(() => {
    return TILE_SPECS.map((spec) => ({
      ...spec,
      scene: new THREE.Scene(),
    }));
  }, []);
  const camerasRef = useRef<THREE.PerspectiveCamera[]>([]);
  const firstFrameRafRef = useRef<number | null>(null);

  useEffect(() => {
    camerasRef.current = TILE_SPECS.map((spec) => {
      const camera = new THREE.PerspectiveCamera(spec.fov, 1.25, 0.1, 40);
      camera.position.set(spec.cam[0], spec.cam[1], spec.cam[2]);
      camera.lookAt(spec.target[0], spec.target[1], spec.target[2]);
      return camera;
    });
    return () => {
      if (firstFrameRafRef.current !== null) {
        window.cancelAnimationFrame(firstFrameRafRef.current);
        firstFrameRafRef.current = null;
      }
      camerasRef.current = [];
      materials.dispose();
    };
  }, [materials]);

  // Priority 1 replaces R3F's single default scene render with scissor multi-view rendering
  useFrame((state, rawDelta) => {
    const dt = Math.min(0.05, Math.max(0, rawDelta));
    if (active) {
      timeRef.current = (timeRef.current + dt) % OVERVIEW_CYCLE_SEC;
    }

    const renderer = state.gl;
    const canvas = renderer.domElement;
    const canvasRect = canvas.getBoundingClientRect();
    if (canvasRect.width <= 1 || canvasRect.height <= 1) return;

    const cameras = camerasRef.current;
    if (cameras.length !== views.length) return;

    renderer.setScissorTest(false);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.setScissorTest(true);

    const vh = window.innerHeight || 900;
    for (let i = 0; i < views.length; i += 1) {
      const v = views[i];
      const cam = cameras[i];
      const el = stageRefs.current[v.id];
      if (!el || !cam) continue;
      const r = el.getBoundingClientRect();
      // Skip offscreen tiles to conserve mobile GPU cycles
      if (r.width <= 2 || r.height <= 2 || r.bottom < -40 || r.top > vh + 40) continue;

      const left = r.left - canvasRect.left;
      const bottom = canvasRect.bottom - r.bottom;
      const aspect = r.width / r.height;
      if (Math.abs(cam.aspect - aspect) > 0.002) {
        cam.aspect = aspect;
        cam.updateProjectionMatrix();
      }
      renderer.setViewport(left, bottom, r.width, r.height);
      renderer.setScissor(left, bottom, r.width, r.height);
      renderer.render(v.scene, cam);
    }

    renderer.setScissorTest(false);

    if (!readyRef.current) {
      readyRef.current = true;
      firstFrameRafRef.current = window.requestAnimationFrame(() => {
        firstFrameRafRef.current = null;
        onFirstFrame();
      });
    }
  }, 1);

  return (
    <>
      {views.map((v) => (
        <Fragment key={v.id}>
          {createPortal(
            <>
              <TileLights />
              {v.id === 'computing-ai' && (
                <MiniProcessor
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
              {v.id === 'robotics-mechatronics' && (
                <MiniRobot
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
              {v.id === 'mechanical-engineering' && (
                <MiniEngine
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
              {v.id === 'electronics-communication' && (
                <MiniCommunicationTower
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
              {v.id === 'civil-engineering' && (
                <MiniBridge
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
              {v.id === 'biotechnology-healthcare' && (
                <MiniDNA
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
              {v.id === 'energy-sustainability' && (
                <MiniWindTurbine
                  materials={materials}
                  timeRef={timeRef}
                  position={[0, 0, 0]}
                  hovered={false}
                  onHover={NOOP_HOVER}
                  onSelect={NOOP}
                  enableShadows={false}
                />
              )}
            </>,
            v.scene,
          )}
        </Fragment>
      ))}
    </>
  );
}

export interface MobileThemesCanvasProps {
  stageRefs: { current: Partial<Record<ExhibitionThemeId, HTMLDivElement | null>> };
  active: boolean;
  onFirstFrame: () => void;
  onContextLost: () => void;
}

/**
 * Single shared WebGL context rendering all seven animated engineering theme
 * tiles via scissor viewports. Zero duplicate WebGL contexts on mobile.
 */
function ContextLostGuard({ onContextLost }: { onContextLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    el.addEventListener('webglcontextlost', onLost, false);
    return () => el.removeEventListener('webglcontextlost', onLost, false);
  }, [gl, onContextLost]);
  return null;
}

export default function MobileThemesCanvas({
  stageRefs,
  active,
  onFirstFrame,
  onContextLost,
}: MobileThemesCanvasProps) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={[1, 1.25]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'default',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
      style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <ContextLostGuard onContextLost={onContextLost} />
      <ScissorScenes
        stageRefs={stageRefs}
        active={active}
        onFirstFrame={onFirstFrame}
      />
    </Canvas>
  );
}
