import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ProgrammeSceneControls,
  ProgrammeSceneErrorBoundary,
} from './ProgrammeCanvasShell';
import { canUseWebGL, isProgrammeReducedMotion, PROGRAMME_TIMING, useViewportPresence } from './useProgrammeAnimation';

const DURATION = PROGRAMME_TIMING.heroSceneSec; // 6.0s

function getWorkspacePhase(p: number): string {
  if (p < 0.13) return '01 · Lamp & Sketch';
  if (p < 0.27) return '02 · Drafting Concept';
  if (p < 0.4) return '03 · Laptop Opens';
  if (p < 0.57) return '04 · Slides Assemble';
  if (p < 0.72) return '05 · Deck Packages';
  if (p < 0.87) return '06 · Illustrative Upload';
  return '07 · Confirmed Preview';
}

function makeSlideTexture(title: string, subtitle: string, accent: string, stepIdx: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FAF7F0';
  ctx.fillRect(0, 0, c.width, c.height);

  // Header strip
  ctx.fillStyle = '#101B35';
  ctx.fillRect(0, 0, c.width, 54);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 50, c.width, 4);

  ctx.fillStyle = '#FF8500';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`0${stepIdx + 1} / ILLUSTRATIVE`, 24, 34);

  ctx.fillStyle = '#101B35';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(title, 24, 108);

  ctx.fillStyle = '#59626E';
  ctx.font = '20px sans-serif';
  ctx.fillText(subtitle, 24, 142);

  // Abstract wireframe diagram
  ctx.strokeStyle = '#101B35';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 168, 220, 120);
  ctx.fillStyle = 'rgba(255,133,0,0.22)';
  ctx.fillRect(42, 198, 72, 68);
  ctx.strokeStyle = accent;
  ctx.beginPath();
  ctx.moveTo(126, 232);
  ctx.lineTo(176, 198);
  ctx.lineTo(222, 246);
  ctx.stroke();

  // Mini bars
  [44, 68, 92, 112].forEach((h, i) => {
    ctx.fillStyle = i === 3 ? '#FF8500' : '#101B35';
    ctx.fillRect(284 + i * 50, 286 - h, 34, h);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePortalTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#101B35';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#FF8500';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 284);
  ctx.fillStyle = '#F7F4EC';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ONLINE SUBMISSION', 256, 86);
  ctx.fillStyle = '#FF8500';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('ILLUSTRATIVE PREVIEW ONLY', 256, 130);
  ctx.strokeStyle = '#F7F4EC';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 210, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#FF8500';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(234, 210);
  ctx.lineTo(250, 226);
  ctx.lineTo(282, 192);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface InnerProps {
  progressRef: React.MutableRefObject<number>;
  playing: boolean;
  rewindingRef: React.MutableRefObject<boolean>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onProgressUi: (p: number) => void;
}

function WorkspaceRig({ progressRef, playing, rewindingRef, pointerRef, onProgressUi }: InnerProps) {
  const rootRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const coverRef = useRef<THREE.Group>(null);
  const pencilRef = useRef<THREE.Group>(null);
  const protoRef = useRef<THREE.Group>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampLightRef = useRef<THREE.PointLight>(null);
  const slideRefs = useRef<(THREE.Mesh | null)[]>([]);
  const fileRef = useRef<THREE.Mesh>(null);
  const portalRef = useRef<THREE.Mesh>(null);
  const checkBarRef = useRef<THREE.Mesh>(null);
  const uiTickRef = useRef(0);

  const slideTextures = useMemo(
    () => [
      makeSlideTexture('Problem Statement', 'Real-world challenge & scope', '#C93632', 0),
      makeSlideTexture('Proposed Idea', 'Core innovation & concept', '#FF8500', 1),
      makeSlideTexture('Working Principle', 'Mechanism & architecture', '#101B35', 2),
      makeSlideTexture('Expected Application', 'Practical impact & next steps', '#FF8500', 3),
    ],
    [],
  );
  const portalTex = useMemo(() => makePortalTexture(), []);

  useEffect(() => {
    return () => {
      slideTextures.forEach((t) => t.dispose());
      portalTex.dispose();
    };
  }, [slideTextures, portalTex]);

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

    // Subtle pointer parallax on miniature plinth
    if (rootRef.current) {
      const targetRotY = -0.32 + pointerRef.current.x * 0.14 + Math.sin(p * Math.PI) * 0.06;
      const targetRotX = 0.06 + pointerRef.current.y * 0.06;
      rootRef.current.rotation.y += (targetRotY - rootRef.current.rotation.y) * 0.08;
      rootRef.current.rotation.x += (targetRotX - rootRef.current.rotation.x) * 0.08;
    }

    // 0.0 - 0.8s (0.00 - 0.13): Desk lamp + notebook open
    const lampOn = THREE.MathUtils.clamp(p / 0.14, 0, 1);
    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = 0.15 + lampOn * 2.2;
    }
    if (lampLightRef.current) {
      lampLightRef.current.intensity = 0.4 + lampOn * 4.2;
    }
    const bookOpen = THREE.MathUtils.clamp((p - 0.02) / 0.14, 0, 1);
    if (coverRef.current) {
      coverRef.current.rotation.z = THREE.MathUtils.lerp(0.12, Math.PI - 0.14, bookOpen);
    }

    // 0.8 - 1.6s (0.13 - 0.27): Pencil writes across notebook
    const writeT = THREE.MathUtils.clamp((p - 0.13) / 0.16, 0, 1);
    if (pencilRef.current) {
      const isWriting = p >= 0.12 && p <= 0.34;
      pencilRef.current.position.x = -1.65 + writeT * 0.48 + (isWriting ? Math.sin(p * 85) * 0.025 : 0);
      pencilRef.current.position.z = 0.72 + Math.sin(writeT * Math.PI * 3) * 0.16;
      pencilRef.current.position.y = isWriting ? 0.34 : 0.22;
      pencilRef.current.rotation.z = isWriting ? 0.32 + Math.sin(p * 60) * 0.05 : 1.48;
    }

    // 1.6 - 2.4s (0.27 - 0.40): Laptop lid hinges open smoothly
    const lidT = THREE.MathUtils.smoothstep(p, 0.24, 0.42);
    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 - 0.06, -0.26, lidT);
    }

    // 2.4 - 3.4s (0.40 - 0.57): Slides assemble sequentially out of laptop
    const packT = THREE.MathUtils.smoothstep(p, 0.57, 0.72);
    slideRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const appear = THREE.MathUtils.smoothstep(p, 0.38 + i * 0.045, 0.47 + i * 0.045);
      const spreadX = (i - 1.5) * 0.62 * (1 - packT);
      const spreadY = 1.05 + (i % 2) * 0.16 * (1 - packT);
      const spreadZ = 0.2 + i * 0.08 * (1 - packT) - packT * 0.18;
      mesh.position.set(
        THREE.MathUtils.lerp(0.1, spreadX, appear),
        THREE.MathUtils.lerp(0.55, spreadY, appear) + packT * 0.15,
        THREE.MathUtils.lerp(-0.25, spreadZ, appear),
      );
      mesh.scale.setScalar(0.01 + appear * (1 - packT * 0.45));
      mesh.visible = appear > 0.01 && p < 0.76;
    });

    // 3.4 - 5.2s (0.57 - 0.87): Combined deck moves into online upload portal
    const fileAppear = THREE.MathUtils.smoothstep(p, 0.68, 0.74);
    const uploadMove = THREE.MathUtils.smoothstep(p, 0.72, 0.88);
    if (fileRef.current) {
      fileRef.current.visible = fileAppear > 0.01 && uploadMove < 0.98;
      fileRef.current.position.set(
        THREE.MathUtils.lerp(0.0, 1.58, uploadMove),
        1.15 + Math.sin(uploadMove * Math.PI) * 0.24,
        THREE.MathUtils.lerp(0.05, 0.0, uploadMove),
      );
      fileRef.current.rotation.y = uploadMove * Math.PI * 0.5;
      fileRef.current.scale.setScalar(Math.max(0.01, (1 - uploadMove * 0.65) * fileAppear));
    }

    // 4.3 - 6.0s (0.72 - 1.00): Upload portal + progress bar + confirmation
    const portalIn = THREE.MathUtils.smoothstep(p, 0.64, 0.76);
    if (portalRef.current) {
      portalRef.current.scale.setScalar(0.001 + portalIn * 1);
      portalRef.current.position.y = 0.88 + (1 - portalIn) * -0.25;
    }
    const barFill = THREE.MathUtils.smoothstep(p, 0.72, 0.92);
    if (checkBarRef.current) {
      checkBarRef.current.scale.x = Math.max(0.001, barFill);
      checkBarRef.current.position.x = 1.58 - (1 - barFill) * 0.44;
    }

    // Continuous subtle rotation of conceptual prototype
    if (protoRef.current) {
      protoRef.current.rotation.y = p * Math.PI * 1.4;
      protoRef.current.position.y = 0.42 + Math.sin(p * Math.PI * 2) * 0.04;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.32, 0]} rotation={[0.06, -0.32, 0]}>
      {/* Warm Ivory architectural studio desk plinth */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.22, 3.3]} />
        <meshStandardMaterial color="#E9E3D5" roughness={0.82} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[5.52, 0.06, 3.42]} />
        <meshStandardMaterial color="#101B35" roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Beveled Navy desk mat */}
      <mesh position={[0.05, 0.125, -0.05]} receiveShadow>
        <boxGeometry args={[3.4, 0.03, 2.15]} />
        <meshStandardMaterial color="#172442" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* Articulated Mechanical Desk Lamp (Left Rear) */}
      <group position={[-2.0, 0.12, -0.82]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.36, 0.08, 24]} />
          <meshStandardMaterial color="#101B35" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0.14, 0.52, 0]} rotation={[0, 0, -0.24]} castShadow>
          <boxGeometry args={[0.07, 1.0, 0.07]} />
          <meshStandardMaterial color="#253860" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0.48, 1.08, 0.12]} rotation={[0, 0, -1.12]} castShadow>
          <boxGeometry args={[0.06, 0.78, 0.06]} />
          <meshStandardMaterial color="#253860" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0.84, 1.18, 0.18]} rotation={[0.12, 0, 0.62]} castShadow>
          <coneGeometry args={[0.26, 0.3, 20]} />
          <meshStandardMaterial color="#FF8500" roughness={0.32} metalness={0.4} />
        </mesh>
        <mesh position={[0.88, 1.06, 0.2]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial
            ref={bulbMatRef}
            color="#FFF5D8"
            emissive="#FFA43A"
            emissiveIntensity={2.0}
          />
        </mesh>
        <pointLight
          ref={lampLightRef}
          position={[0.9, 0.92, 0.35]}
          color="#FFD69C"
          intensity={4.2}
          distance={5.2}
          decay={1.8}
        />
      </group>

      {/* Hardcover Engineering Notebook (Left Front) */}
      <group position={[-1.48, 0.13, 0.72]}>
        {/* Right fixed page block */}
        <mesh position={[0.26, 0.025, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.05, 0.78]} />
          <meshStandardMaterial color="#FAF7F0" roughness={0.9} />
        </mesh>
        {/* Spine */}
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[0.05, 0.06, 0.8]} />
          <meshStandardMaterial color="#FF8500" roughness={0.6} />
        </mesh>
        {/* Opening left cover/page */}
        <group ref={coverRef} position={[0, 0.04, 0]}>
          <mesh position={[0.26, 0, 0]} castShadow>
            <boxGeometry args={[0.52, 0.032, 0.79]} />
            <meshStandardMaterial color="#101B35" roughness={0.58} />
          </mesh>
          <mesh position={[0.25, 0.02, 0]}>
            <boxGeometry args={[0.48, 0.01, 0.73]} />
            <meshStandardMaterial color="#F7F4EC" roughness={0.92} />
          </mesh>
        </group>
      </group>

      {/* Moving Graphite Pencil */}
      <group ref={pencilRef} position={[-1.25, 0.24, 0.72]} rotation={[0, 0.2, 1.48]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.62, 6]} />
          <meshStandardMaterial color="#FF8500" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <coneGeometry args={[0.024, 0.1, 6]} />
          <meshStandardMaterial color="#E2C39A" roughness={0.8} />
        </mesh>
      </group>

      {/* Brushed Metallic Steel Ruler */}
      <mesh position={[-0.78, 0.135, 1.18]} rotation={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[1.15, 0.018, 0.14]} />
        <meshStandardMaterial color="#CBD1DC" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Miniature Conceptual Engineering Prototype (Rear Right) */}
      <group ref={protoRef} position={[-0.95, 0.42, -0.82]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#FF8500" roughness={0.32} metalness={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.022, 10, 28]} />
          <meshStandardMaterial color="#101B35" roughness={0.35} metalness={0.75} />
        </mesh>
      </group>

      {/* Premium Laptop (Center) */}
      <group position={[0.08, 0.15, -0.1]}>
        {/* Aluminum Base */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.07, 1.16]} />
          <meshStandardMaterial color="#D4D9E2" roughness={0.28} metalness={0.78} />
        </mesh>
        {/* Dark keyboard well */}
        <mesh position={[0, 0.038, -0.09]}>
          <boxGeometry args={[1.42, 0.012, 0.62]} />
          <meshStandardMaterial color="#152038" roughness={0.72} />
        </mesh>
        {/* Trackpad */}
        <mesh position={[0, 0.037, 0.36]}>
          <boxGeometry args={[0.48, 0.008, 0.28]} />
          <meshStandardMaterial color="#B8C0CE" roughness={0.3} metalness={0.5} />
        </mesh>
        {/* Articulated Hinged Lid */}
        <group ref={lidRef} position={[0, 0.035, -0.56]}>
          <mesh position={[0, 0.54, 0]} castShadow>
            <boxGeometry args={[1.64, 1.08, 0.05]} />
            <meshStandardMaterial color="#C8CFD9" roughness={0.28} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.54, 0.028]}>
            <planeGeometry args={[1.5, 0.94]} />
            <meshStandardMaterial
              map={slideTextures[1]}
              emissive="#FAF7F0"
              emissiveMap={slideTextures[1]}
              emissiveIntensity={0.42}
              roughness={0.25}
            />
          </mesh>
        </group>
      </group>

      {/* Floating Conceptual Presentation Slides (2.4 - 4.3s) */}
      {slideTextures.map((tex, i) => (
        <mesh
          key={i}
          ref={(el) => { slideRefs.current[i] = el; }}
          position={[0, 1.0, 0.2]}
        >
          <boxGeometry args={[0.58, 0.36, 0.018]} />
          <meshStandardMaterial map={tex} roughness={0.38} />
        </mesh>
      ))}

      {/* Packaged Presentation File Gliding into Upload Portal */}
      <mesh ref={fileRef} visible={false} position={[0, 1.15, 0.05]} castShadow>
        <boxGeometry args={[0.38, 0.48, 0.045]} />
        <meshStandardMaterial color="#FF8500" roughness={0.32} metalness={0.25} />
      </mesh>

      {/* Illustrative Online Upload Portal Screen (Right) */}
      <group>
        <mesh ref={portalRef} position={[1.58, 0.88, 0]} rotation={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[1.08, 0.72, 0.045]} />
          <meshStandardMaterial
            map={portalTex}
            emissive="#101B35"
            emissiveMap={portalTex}
            emissiveIntensity={0.35}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[1.58, 0.42, 0.02]} rotation={[0, -0.22, 0]}>
          <boxGeometry args={[0.92, 0.06, 0.03]} />
          <meshStandardMaterial color="#101B35" opacity={0.22} transparent />
        </mesh>
        <mesh ref={checkBarRef} position={[1.58, 0.42, 0.04]} rotation={[0, -0.22, 0]}>
          <boxGeometry args={[0.88, 0.045, 0.035]} />
          <meshStandardMaterial color="#FF8500" emissive="#FF8500" emissiveIntensity={0.55} />
        </mesh>
      </group>

      {/* Small Glowing Lightbulb Accent on Stand */}
      <group position={[1.9, 0.14, 0.92]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.14, 16]} />
          <meshStandardMaterial color="#101B35" roughness={0.38} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color="#FFF3D2"
            emissive="#FF8500"
            emissiveIntensity={1.4}
            roughness={0.18}
          />
        </mesh>
      </group>
    </group>
  );
}

function StaticWorkspaceFallback() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#EFEAE0] text-navy p-6">
      <svg viewBox="0 0 360 220" className="w-full max-w-[360px] h-auto" aria-hidden="true">
        <polygon points="40,162 180,204 320,162 180,120" fill="#E1DACB" stroke="rgba(16,27,53,0.2)" />
        <rect x="112" y="76" width="120" height="72" rx="4" fill="#101B35" />
        <rect x="119" y="83" width="106" height="58" fill="#FAF7F0" />
        <rect x="126" y="92" width="44" height="5" fill="#FF8500" />
        <rect x="126" y="102" width="84" height="3" fill="rgba(16,27,53,0.3)" />
        <polygon points="94,148 250,148 238,158 106,158" fill="#C9D0DA" stroke="#101B35" />
        <circle cx="82" cy="84" r="14" fill="#FF8500" opacity="0.28" />
        <circle cx="82" cy="84" r="7" fill="#FF8500" />
        <rect x="248" y="88" width="54" height="36" fill="#101B35" stroke="#FF8500" strokeWidth="1.5" />
        <path d="M266 106 l6 6 12 -12" fill="none" stroke="#FF8500" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <p className="m-0 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">
        Day 01 · Digital Workspace Preview
      </p>
    </div>
  );
}

/**
 * Day 01 — 6-second cinematic 3D Digital Workspace.
 * Lazy-mounted via IntersectionObserver, suspended offscreen, with Play/Pause/Replay/Scrub.
 */
export function DigitalWorkspaceScene({ reducedMotion }: { reducedMotion: boolean }) {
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
      className="flex flex-col w-full border border-navy/22 bg-[#EFEAE0] overflow-hidden shadow-[0_14px_34px_rgba(16,27,53,0.08)]"
    >
      {/* Top instrument label bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-navy/15 bg-white">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-navy">
          <span className="w-2 h-2 bg-orange inline-block" aria-hidden="true" />
          DAY 01 · DIGITAL WORKSPACE
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-ink">
          ILLUSTRATIVE 3D
        </span>
      </div>

      {/* 3D Viewport */}
      <div className="relative w-full aspect-[16/10] bg-[#EFEAE0]">
        {hasEntered && webglOk ? (
          <ProgrammeSceneErrorBoundary fallback={<StaticWorkspaceFallback />}>
            <Canvas
              dpr={[1, 1.5]}
              shadows="percentage"
              camera={{ position: [0.15, 3.05, 7.15], fov: 36 }}
              frameloop={isVisible ? 'always' : 'never'}
              gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
              onCreated={({ gl }) => {
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = 1.05;
              }}
            >
              <color attach="background" args={['#EFEAE0']} />
              <fog attach="fog" args={['#EFEAE0', 11, 20]} />
              <ambientLight intensity={0.72} color="#FFF8EC" />
              <directionalLight
                position={[3.8, 5.6, 4.2]}
                intensity={1.6}
                color="#FFF3DC"
                castShadow
                shadow-mapSize={[512, 512]}
              />
              <directionalLight position={[-4, 3, -3]} intensity={0.62} color="#C9DBF2" />
              <WorkspaceRig
                progressRef={progressRef}
                playing={displayPlaying && isVisible}
                rewindingRef={rewindingRef}
                pointerRef={pointerRef}
                onProgressUi={setUiProgress}
              />
            </Canvas>
          </ProgrammeSceneErrorBoundary>
        ) : (
          <StaticWorkspaceFallback />
        )}
      </div>

      <ProgrammeSceneControls
        tone="ivory"
        playing={displayPlaying}
        progress={displayProgress}
        durationSec={DURATION}
        phaseLabel={getWorkspacePhase(displayProgress)}
        onTogglePlay={handleTogglePlay}
        onReplay={handleReplay}
        onScrub={handleScrub}
        labelPrefix="Day 01 Digital Workspace"
      />
    </div>
  );
}
