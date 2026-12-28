import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ProgrammeSceneControls,
  ProgrammeSceneErrorBoundary,
} from './ProgrammeCanvasShell';
import { canUseWebGL, isProgrammeReducedMotion, PROGRAMME_TIMING, useViewportPresence } from './useProgrammeAnimation';

const DURATION = PROGRAMME_TIMING.heroSceneSec; // 6.0s

function getArenaPhase(p: number): string {
  if (p < 0.17) return '01 · Gate & Ribbon Approach';
  if (p < 0.34) return '02 · Ribbon Cut & Doors Open';
  if (p < 0.5) return '03 · Exhibition Stalls Rise';
  if (p < 0.67) return '04 · Robotics & Engine Active';
  if (p < 0.84) return '05 · Solar & Lab Activated';
  return '06 · Arena Illuminated';
}

function makeGateFasciaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#101B35';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#FF8500';
  ctx.fillRect(0, 86, c.width, 10);
  ctx.fillStyle = '#F7F4EC';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RRGI EXHIBITION 2026', 256, 46);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface InnerProps {
  progressRef: React.MutableRefObject<number>;
  playing: boolean;
  rewindingRef: React.MutableRefObject<boolean>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onProgressUi: (p: number) => void;
}

function ArenaRig({ progressRef, playing, rewindingRef, pointerRef, onProgressUi }: InnerProps) {
  const rootRef = useRef<THREE.Group>(null);
  const doorLRef = useRef<THREE.Mesh>(null);
  const doorRRef = useRef<THREE.Mesh>(null);
  const scissorsRef = useRef<THREE.Group>(null);
  const bladeARef = useRef<THREE.Mesh>(null);
  const bladeBRef = useRef<THREE.Mesh>(null);
  const ribLRef = useRef<THREE.Mesh>(null);
  const ribRRef = useRef<THREE.Mesh>(null);
  const stallRefs = useRef<(THREE.Group | null)[]>([]);
  const armRef = useRef<THREE.Group>(null);
  const flywheelRef = useRef<THREE.Mesh>(null);
  const solarRef = useRef<THREE.Mesh>(null);
  const labGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const spotLightRef = useRef<THREE.PointLight>(null);
  const uiTickRef = useRef(0);

  const fasciaTex = useMemo(() => makeGateFasciaTexture(), []);
  useEffect(() => () => fasciaTex.dispose(), [fasciaTex]);

  const stalls = useMemo(
    () => [
      { x: -1.45, z: -0.7, c: '#FF8500' },
      { x: -0.5, z: -0.95, c: '#C93632' },
      { x: 0.5, z: -0.95, c: '#F7F4EC' },
      { x: 1.45, z: -0.7, c: '#FF8500' },
      { x: -1.55, z: 0.35, c: '#F7F4EC' },
      { x: 1.55, z: 0.35, c: '#C93632' },
    ],
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (rewindingRef.current) {
      progressRef.current = Math.max(0, progressRef.current - dt / 0.42);
      if (progressRef.current <= 0) rewindingRef.current = false;
    } else if (playing) {
      progressRef.current = Math.min(1, progressRef.current + dt / DURATION);
    }

    const p = progressRef.current;
    uiTickRef.current += dt;
    if (uiTickRef.current > 0.06 || p === 1 || p === 0) {
      uiTickRef.current = 0;
      onProgressUi(p);
    }

    // Gentle orbital camera-feel sway + pointer parallax
    if (rootRef.current) {
      const baseRotY = THREE.MathUtils.lerp(0.08, -0.34, THREE.MathUtils.smoothstep(p, 0.3, 0.96));
      const targetY = baseRotY + pointerRef.current.x * 0.16;
      const targetX = 0.08 + pointerRef.current.y * 0.06;
      rootRef.current.rotation.y += (targetY - rootRef.current.rotation.y) * 0.08;
      rootRef.current.rotation.x += (targetX - rootRef.current.rotation.x) * 0.08;
    }

    // 0 - 1.0s (0 - 0.17): Golden scissors approach ribbon
    const approach = THREE.MathUtils.smoothstep(p, 0.0, 0.17);
    const snip = THREE.MathUtils.smoothstep(p, 0.17, 0.25);
    const fall = THREE.MathUtils.smoothstep(p, 0.23, 0.38);

    if (scissorsRef.current) {
      scissorsRef.current.position.set(
        THREE.MathUtils.lerp(-0.55, 0, approach),
        THREE.MathUtils.lerp(0.92, 0.64, approach) - fall * 0.28,
        THREE.MathUtils.lerp(2.25, 1.78, approach),
      );
      scissorsRef.current.visible = p < 0.42;
    }
    const spread = (1 - snip) * 0.28;
    if (bladeARef.current) bladeARef.current.rotation.z = spread;
    if (bladeBRef.current) bladeBRef.current.rotation.z = -spread;

    // Satin ribbon separates & drapes downward
    if (ribLRef.current) {
      ribLRef.current.rotation.z = fall * 0.92;
      ribLRef.current.position.y = 0.64 - fall * 0.16;
    }
    if (ribRRef.current) {
      ribRRef.current.rotation.z = -fall * 0.92;
      ribRRef.current.position.y = 0.64 - fall * 0.16;
    }

    // Doors swing open cleanly (1.0 - 2.0s)
    const doors = THREE.MathUtils.smoothstep(p, 0.24, 0.39);
    if (doorLRef.current) {
      doorLRef.current.position.x = -0.34 - doors * 0.42;
    }
    if (doorRRef.current) {
      doorRRef.current.position.x = 0.34 + doors * 0.42;
    }

    // Stalls assemble inside hall (2.0 - 3.0s)
    stallRefs.current.forEach((grp, i) => {
      if (!grp) return;
      const u = THREE.MathUtils.smoothstep(p, 0.32 + i * 0.032, 0.46 + i * 0.032);
      grp.scale.set(1, Math.max(0.01, u), 1);
      grp.position.y = 0.12 + (1 - u) * -0.15;
    });

    // Robotic arm & flywheel activate (3.0 - 4.0s+)
    const mech = THREE.MathUtils.smoothstep(p, 0.46, 0.98);
    if (armRef.current) {
      armRef.current.rotation.y = Math.sin(mech * Math.PI * 2.2) * 0.65;
      armRef.current.rotation.z = 0.22 + Math.sin(mech * Math.PI * 3.1) * 0.18;
    }
    if (flywheelRef.current) {
      flywheelRef.current.rotation.z = mech * Math.PI * 8;
    }

    // Solar panels adjust & lab glow activates (4.0 - 5.0s+)
    const eco = THREE.MathUtils.smoothstep(p, 0.62, 0.85);
    if (solarRef.current) {
      solarRef.current.rotation.x = THREE.MathUtils.lerp(-0.15, -0.58, eco);
    }
    if (labGlowRef.current) {
      labGlowRef.current.emissiveIntensity = 0.2 + eco * 1.9;
    }

    // Arena illumination swells (5.0 - 6.0s)
    const glow = THREE.MathUtils.smoothstep(p, 0.65, 1.0);
    if (spotLightRef.current) {
      spotLightRef.current.intensity = 1.6 + glow * 5.2;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.35, 0]} rotation={[0.08, -0.22, 0]}>
      {/* Deep architectural exhibition hall baseplate (conceptual miniature) */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[5.2, 0.22, 3.8]} />
        <meshStandardMaterial color="#182747" roughness={0.68} metalness={0.22} />
      </mesh>
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[5.34, 0.06, 3.94]} />
        <meshStandardMaterial color="#0A1224" roughness={0.5} metalness={0.55} />
      </mesh>
      {/* Glowing orange perimeter strip */}
      <mesh position={[0, 0.12, 1.88]}>
        <boxGeometry args={[5.2, 0.025, 0.035]} />
        <meshStandardMaterial color="#FF8500" emissive="#FF8500" emissiveIntensity={0.6} />
      </mesh>

      {/* Institutional Entrance Arch (Front — slimmed slightly so interior robotics/stalls read clearly) */}
      <group position={[0, 0.12, 1.48]}>
        <mesh position={[-1.02, 0.58, 0]} castShadow>
          <boxGeometry args={[0.2, 1.16, 0.22]} />
          <meshStandardMaterial color="#F7F4EC" roughness={0.62} />
        </mesh>
        <mesh position={[1.02, 0.58, 0]} castShadow>
          <boxGeometry args={[0.2, 1.16, 0.22]} />
          <meshStandardMaterial color="#F7F4EC" roughness={0.62} />
        </mesh>
        {/* Signage Fascia */}
        <mesh position={[0, 1.16, 0.04]} castShadow>
          <boxGeometry args={[2.32, 0.34, 0.24]} />
          <meshStandardMaterial color="#101B35" roughness={0.42} metalness={0.3} />
        </mesh>
        <mesh position={[0, 1.16, 0.165]}>
          <planeGeometry args={[2.22, 0.3]} />
          <meshStandardMaterial
            map={fasciaTex}
            emissive="#101B35"
            emissiveMap={fasciaTex}
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Opening double doors */}
        <mesh ref={doorLRef} position={[-0.36, 0.48, 0.02]}>
          <boxGeometry args={[0.64, 0.96, 0.05]} />
          <meshStandardMaterial color="#274074" opacity={0.72} transparent roughness={0.2} metalness={0.4} />
        </mesh>
        <mesh ref={doorRRef} position={[0.36, 0.48, 0.02]}>
          <boxGeometry args={[0.64, 0.96, 0.05]} />
          <meshStandardMaterial color="#274074" opacity={0.72} transparent roughness={0.2} metalness={0.4} />
        </mesh>
      </group>

      {/* Brass Stanchions + Red Satin Ceremonial Ribbon */}
      <group position={[0, 0.12, 1.72]}>
        {[-1.08, 1.08].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.06, 16]} />
              <meshStandardMaterial color="#D8AA46" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.62, 12]} />
              <meshStandardMaterial color="#E6BA56" roughness={0.22} metalness={0.88} />
            </mesh>
            <mesh position={[0, 0.66, 0]}>
              <sphereGeometry args={[0.05, 14, 14]} />
              <meshStandardMaterial color="#F3CE74" roughness={0.2} metalness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Two ribbon halves pivoting cleanly from each stanchion */}
        <mesh ref={ribLRef} position={[-0.54, 0.64, 0]}>
          <boxGeometry args={[1.08, 0.075, 0.02]} />
          <meshStandardMaterial color="#C93632" roughness={0.42} />
        </mesh>
        <mesh ref={ribRRef} position={[0.54, 0.64, 0]}>
          <boxGeometry args={[1.08, 0.075, 0.02]} />
          <meshStandardMaterial color="#C93632" roughness={0.42} />
        </mesh>
      </group>

      {/* Golden Ceremonial Scissors */}
      <group ref={scissorsRef} position={[0, 0.64, 1.88]}>
        <mesh ref={bladeARef} position={[0.14, 0.02, 0]}>
          <boxGeometry args={[0.38, 0.035, 0.022]} />
          <meshStandardMaterial color="#F3CE74" roughness={0.18} metalness={0.92} />
        </mesh>
        <mesh ref={bladeBRef} position={[0.14, -0.02, 0]}>
          <boxGeometry args={[0.38, 0.035, 0.022]} />
          <meshStandardMaterial color="#D8AA46" roughness={0.2} metalness={0.92} />
        </mesh>
      </group>

      {/* Conceptual Exhibition Stalls */}
      {stalls.map((s, i) => (
        <group
          key={i}
          ref={(el) => { stallRefs.current[i] = el; }}
          position={[s.x, 0.12, s.z]}
        >
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.72, 0.48, 0.56]} />
            <meshStandardMaterial color="#213560" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.78, 0.06, 0.62]} />
            <meshStandardMaterial color="#F7F4EC" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.62, -0.22]}>
            <boxGeometry args={[0.56, 0.16, 0.05]} />
            <meshStandardMaterial color={s.c} emissive={s.c} emissiveIntensity={0.28} />
          </mesh>
        </group>
      ))}

      {/* Central Robotic Arm + Mechanical Flywheel */}
      <group position={[-0.42, 0.14, 0.18]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.16, 18]} />
          <meshStandardMaterial color="#2C4273" roughness={0.4} metalness={0.65} />
        </mesh>
        <group ref={armRef} position={[0, 0.16, 0]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <boxGeometry args={[0.1, 0.68, 0.1]} />
            <meshStandardMaterial color="#F7F4EC" roughness={0.32} metalness={0.35} />
          </mesh>
          <mesh position={[0.22, 0.64, 0]} rotation={[0, 0, -1.1]} castShadow>
            <boxGeometry args={[0.08, 0.52, 0.08]} />
            <meshStandardMaterial color="#FF8500" roughness={0.32} metalness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Mechanical Flywheel */}
      <mesh ref={flywheelRef} position={[0.38, 0.44, 0.18]} castShadow>
        <torusGeometry args={[0.22, 0.05, 10, 24]} />
        <meshStandardMaterial color="#CBD1DC" roughness={0.26} metalness={0.84} />
      </mesh>

      {/* Tilting Solar Array */}
      <group position={[0.98, 0.14, 0.62]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 0.36, 10]} />
          <meshStandardMaterial color="#CBD1DC" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh ref={solarRef} position={[0, 0.38, 0]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[0.64, 0.035, 0.42]} />
          <meshStandardMaterial color="#1C4E8A" roughness={0.2} metalness={0.65} />
        </mesh>
      </group>

      {/* Glowing Scientific Lab Beaker */}
      <group position={[-1.02, 0.14, 0.72]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.14, 0.17, 0.42, 18]} />
          <meshStandardMaterial
            color="#E8F3FF"
            transparent
            opacity={0.42}
            roughness={0.12}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.125, 0.145, 0.2, 18]} />
          <meshStandardMaterial
            ref={labGlowRef}
            color="#FF8500"
            emissive="#FF8500"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Overhead Arena Accent Light */}
      <pointLight
        ref={spotLightRef}
        position={[0, 2.5, 0.2]}
        color="#FFCF94"
        intensity={5.4}
        distance={8.5}
        decay={1.5}
      />
    </group>
  );
}

function StaticArenaFallback() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0D1629] text-ivory p-6">
      <svg viewBox="0 0 360 220" className="w-full max-w-[360px] h-auto" aria-hidden="true">
        <polygon points="40,162 180,204 320,162 180,120" fill="#182747" stroke="rgba(247,244,236,0.25)" />
        <rect x="116" y="74" width="128" height="22" fill="#101B35" stroke="#FF8500" strokeWidth="1.2" />
        <text x="180" y="88" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#F7F4EC" textAnchor="middle">
          RRGI EXHIBITION 2026
        </text>
        <rect x="122" y="96" width="12" height="58" fill="#F7F4EC" />
        <rect x="226" y="96" width="12" height="58" fill="#F7F4EC" />
        <path d="M98 134 Q142 146 164 162" fill="none" stroke="#C93632" strokeWidth="4" />
        <path d="M262 134 Q218 146 196 162" fill="none" stroke="#C93632" strokeWidth="4" />
        <circle cx="180" cy="128" r="14" fill="#FF8500" opacity="0.22" />
      </svg>
      <p className="m-0 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ivory/75">
        Day 02 · Conceptual Arena Preview
      </p>
    </div>
  );
}

/**
 * Day 02 — 6-second cinematic 3D Exhibition Arena.
 * Conceptual architectural miniature — lazy-mounted & offscreen-suspended.
 */
export function ExhibitionArenaScene({ reducedMotion }: { reducedMotion: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { hasEntered, isVisible } = useViewportPresence(wrapRef, '200px 0px');
  const progressRef = useRef<number>(reducedMotion ? 1 : 0);
  const rewindingRef = useRef<boolean>(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [playing, setPlaying] = useState(!reducedMotion);
  const [uiProgress, setUiProgress] = useState(reducedMotion ? 1 : 0);
  const [webglOk] = useState(() => canUseWebGL());

  const isReduced = isProgrammeReducedMotion(reducedMotion);
  const displayProgress = isReduced ? 1 : uiProgress;
  const displayPlaying = isReduced ? false : playing;

  const handleReplay = () => {
    if (isReduced) {
      progressRef.current = 1;
      setUiProgress(1);
      return;
    }
    rewindingRef.current = true;
    setPlaying(true);
  };

  const handleScrub = (val: number) => {
    rewindingRef.current = false;
    progressRef.current = val;
    setUiProgress(val);
    setPlaying(false);
  };

  const handleTogglePlay = () => {
    if (progressRef.current >= 0.995 && !playing) {
      progressRef.current = 0;
      setUiProgress(0);
    }
    rewindingRef.current = false;
    setPlaying((p) => !p);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
      className="flex flex-col w-full border border-ivory/20 bg-[#0D1629] overflow-hidden shadow-[0_20px_48px_rgba(0,0,0,0.34)]"
    >
      {/* Top instrument label bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-ivory/15 bg-[#0C1529]">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory">
          <span className="w-2 h-2 bg-orange inline-block" aria-hidden="true" />
          DAY 02 · EXHIBITION ARENA
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ivory/65">
          CONCEPTUAL MODEL
        </span>
      </div>

      {/* 3D Viewport */}
      <div className="relative w-full aspect-[16/10] bg-[#0D1629]">
        {hasEntered && webglOk ? (
          <ProgrammeSceneErrorBoundary fallback={<StaticArenaFallback />}>
            <Canvas
              dpr={[1, 1.5]}
              shadows="percentage"
              camera={{ position: [0.3, 3.85, 7.6], fov: 35 }}
              frameloop={isVisible ? 'always' : 'never'}
              gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
              onCreated={({ gl }) => {
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = 1.08;
              }}
            >
              <color attach="background" args={['#0D1629']} />
              <fog attach="fog" args={['#0D1629', 12, 22]} />
              <ambientLight intensity={0.55} color="#C9DBF2" />
              <directionalLight
                position={[3.6, 5.4, 4.4]}
                intensity={1.55}
                color="#FFE8C2"
                castShadow
                shadow-mapSize={[512, 512]}
              />
              <directionalLight position={[-4, 2.8, -3]} intensity={0.75} color="#8BAAD6" />
              <ArenaRig
                progressRef={progressRef}
                playing={displayPlaying && isVisible}
                rewindingRef={rewindingRef}
                pointerRef={pointerRef}
                onProgressUi={setUiProgress}
              />
            </Canvas>
          </ProgrammeSceneErrorBoundary>
        ) : (
          <StaticArenaFallback />
        )}
      </div>

      <ProgrammeSceneControls
        tone="navy"
        playing={displayPlaying}
        progress={displayProgress}
        durationSec={DURATION}
        phaseLabel={getArenaPhase(displayProgress)}
        onTogglePlay={handleTogglePlay}
        onReplay={handleReplay}
        onScrub={handleScrub}
        labelPrefix="Day 02 Exhibition Arena"
      />
    </div>
  );
}
