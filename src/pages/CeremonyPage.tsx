import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CEREMONY_SCREENS,
  CEREMONY_SYNC_CHANNEL,
  DEFAULT_CEREMONY_CONTENT,
  INTENSITY_PROFILES,
  QUALITY_ORDER,
  QUALITY_PRESETS,
  ROUTE_TO_SCREEN,
  SHORTCUT_TO_MODE,
  detectDefaultQuality,
  type CeremonyContentState,
  type CeremonyModeId,
  type CeremonyScreenPreset,
  type QualityPresetId,
} from '@/components/ceremony/ceremonyConfig';
import { CeremonyOperatorDrawer } from '@/components/ceremony/CeremonyOperatorDrawer';
import { CeremonyOverlay } from '@/components/ceremony/CeremonyOverlay';
import { CeremonyScene } from '@/components/ceremony/CeremonyScene';
import { createCeremonyTextures } from '@/components/ceremony/ceremonyTextures';
import '@/components/ceremony/ceremony.css';

class CeremonyErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export interface CeremonyPageProps {
  initialMode?: CeremonyModeId;
}

/**
 * Standalone full-screen RRGI TECHEXPO Grand Ceremonial Stage (`/ceremony/*`).
 * Completely detached from website navigation, header, footer, margins, and scrollbars.
 * Press [H] to open the hidden live-event operator console; press [F] for fullscreen.
 */
export function CeremonyPage({ initialMode = 'awards' }: CeremonyPageProps) {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const cursorTimerRef = useRef<number | null>(null);

  const initialPreset = useMemo(
    () =>
      CEREMONY_SCREENS.find((s) => s.id === ROUTE_TO_SCREEN[initialMode]) ??
      CEREMONY_SCREENS[7],
    [initialMode],
  );

  const [screen, setScreen] = useState<CeremonyScreenPreset>(initialPreset);
  const [content, setContent] = useState<CeremonyContentState>(() => ({
    ...DEFAULT_CEREMONY_CONTENT,
    eventTitle: initialPreset.title,
    subtitle: initialPreset.subtitle,
  }));
  const [quality, setQuality] = useState<QualityPresetId>(() => detectDefaultQuality());
  const [paused, setPaused] = useState(false);
  const [cameraMotion, setCameraMotion] = useState(true);
  const [movingSpotlights, setMovingSpotlights] = useState(true);
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [operatorOpen, setOperatorOpen] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [finaleActive, setFinaleActive] = useState(false);
  const [subtitleOverride, setSubtitleOverride] = useState<string | null>(null);
  const [cursorHidden, setCursorHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [curtainsClosed, setCurtainsClosed] = useState(initialPreset.mode === 'opening');
  const [replayNonce, setReplayNonce] = useState(0);
  const [confettiNonce, setConfettiNonce] = useState(0);
  const [spotlightNonce, setSpotlightNonce] = useState(0);

  const textures = useMemo(() => createCeremonyTextures(), []);
  useEffect(() => () => textures.dispose(), [textures]);

  // Sync preset when URL route switches
  const lastModeRef = useRef(initialMode);
  useEffect(() => {
    if (lastModeRef.current === initialMode) return;
    lastModeRef.current = initialMode;
    const found = CEREMONY_SCREENS.find((s) => s.id === ROUTE_TO_SCREEN[initialMode]);
    if (!found) return;
    window.queueMicrotask(() => {
      setScreen(found);
      setCurtainsClosed(found.mode === 'opening');
      setContent((prev) => ({
        ...prev,
        eventTitle: found.title,
        subtitle: found.subtitle,
      }));
      setFinaleActive(false);
      setSubtitleOverride(null);
      setReplayNonce((n) => n + 1);
    });
  }, [initialMode]);

  // Opening mode curtains stay closed 0-3s then open smoothly; transition text tone cleanly
  useEffect(() => {
    if (screen.mode !== 'opening') return;
    const t = window.setTimeout(() => setCurtainsClosed(false), 3800);
    return () => window.clearTimeout(t);
  }, [screen.mode, replayNonce]);

  // Multi-tab BroadcastChannel sync for Laptop Operator <-> Projector Window
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CEREMONY_SYNC_CHANNEL);
    channelRef.current = ch;
    ch.onmessage = (ev) => {
      const data = ev.data as
        | { type: 'content'; payload: Partial<CeremonyContentState> }
        | { type: 'screen'; payload: string }
        | { type: 'trigger'; payload: 'confetti' | 'spotlight' | 'finale' | 'replay' | 'blackout' };
      if (!data) return;
      if (data.type === 'content') {
        setContent((prev) => ({ ...prev, ...data.payload }));
      } else if (data.type === 'screen') {
        const found = CEREMONY_SCREENS.find((s) => s.id === data.payload);
        if (found) {
          setScreen(found);
          setFinaleActive(false);
          setSubtitleOverride(null);
        }
      } else if (data.type === 'trigger') {
        if (data.payload === 'confetti') setConfettiNonce((n) => n + 1);
        else if (data.payload === 'spotlight') setSpotlightNonce((n) => n + 1);
        else if (data.payload === 'replay') setReplayNonce((n) => n + 1);
        else if (data.payload === 'blackout') setBlackout((b) => !b);
        else if (data.payload === 'finale') setFinaleActive((f) => !f);
      }
    };
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  const broadcast = useCallback((msg: unknown) => {
    try {
      channelRef.current?.postMessage(msg);
    } catch {
      // Ignore closed channel
    }
  }, []);

  const handleSelectScreen = useCallback(
    (preset: CeremonyScreenPreset) => {
      setScreen(preset);
      setCurtainsClosed(preset.mode === 'opening');
      setContent((prev) => ({ ...prev, eventTitle: preset.title, subtitle: preset.subtitle }));
      setFinaleActive(false);
      setSubtitleOverride(null);
      setReplayNonce((n) => n + 1);
      broadcast({ type: 'screen', payload: preset.id });
    },
    [broadcast],
  );

  const handleUpdateContent = useCallback(
    (patch: Partial<CeremonyContentState>) => {
      setContent((prev) => ({ ...prev, ...patch }));
      broadcast({ type: 'content', payload: patch });
    },
    [broadcast],
  );

  const handleToggleFullscreen = useCallback(async () => {
    const el = rootRef.current;
    if (!el || typeof document === 'undefined') return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      // Fullscreen API may be blocked without gesture
    }
  }, []);

  // Auto-hide cursor on projector screen after 2.5s idle when operator drawer is closed
  useEffect(() => {
    const resetCursor = () => {
      setCursorHidden(false);
      if (cursorTimerRef.current !== null) window.clearTimeout(cursorTimerRef.current);
      if (!operatorOpen) {
        cursorTimerRef.current = window.setTimeout(() => setCursorHidden(true), 2500);
      }
    };
    resetCursor();
    window.addEventListener('pointermove', resetCursor);
    return () => {
      window.removeEventListener('pointermove', resetCursor);
      if (cursorTimerRef.current !== null) window.clearTimeout(cursorTimerRef.current);
    };
  }, [operatorOpen]);

  // Complete live-event keyboard shortcut matrix (ignores editable fields!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (key === 'f') {
        e.preventDefault();
        void handleToggleFullscreen();
      } else if (key === 'escape') {
        if (operatorOpen) setOperatorOpen(false);
        else if (document.fullscreenElement) void document.exitFullscreen();
      } else if (key === 'r') {
        setReplayNonce((n) => n + 1);
        broadcast({ type: 'trigger', payload: 'replay' });
      } else if (key === 'c') {
        setConfettiNonce((n) => n + 1);
        broadcast({ type: 'trigger', payload: 'confetti' });
      } else if (key === 't') {
        setSpotlightNonce((n) => n + 1);
        broadcast({ type: 'trigger', payload: 'spotlight' });
      } else if (key === 'l') {
        setMovingSpotlights((v) => !v);
      } else if (key === 'm') {
        setCameraMotion((v) => !v);
      } else if (key === 'p') {
        setParticlesEnabled((v) => !v);
      } else if (key === 'h') {
        setOperatorOpen((v) => !v);
      } else if (key === 'b') {
        setBlackout((v) => !v);
        broadcast({ type: 'trigger', payload: 'blackout' });
      } else if (key === 'q') {
        setQuality((cur) => QUALITY_ORDER[(QUALITY_ORDER.indexOf(cur) + 1) % QUALITY_ORDER.length]);
      } else if (SHORTCUT_TO_MODE[key]) {
        const nextMode = SHORTCUT_TO_MODE[key];
        navigate(`/ceremony/${nextMode}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [broadcast, handleToggleFullscreen, navigate, operatorOpen]);

  // Document title reflects ceremony mode cleanly
  useEffect(() => {
    const prev = document.title;
    document.title = `${content.eventTitle} — ${content.subtitle}`;
    return () => {
      document.title = prev;
    };
  }, [content.eventTitle, content.subtitle]);

  const preset = QUALITY_PRESETS[quality];
  const intensity = INTENSITY_PROFILES[screen.intensity];

  const fallbackBackdrop = (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{
        background: 'radial-gradient(ellipse at 50% 35%, #FFFCF5 0%, #F6F2E9 55%, #E8E1D4 100%)',
      }}
      role="img"
      aria-label={`${content.eventTitle} — ${content.subtitle}`}
    />
  );

  return (
    <main
      ref={rootRef}
      data-cursor-hidden={cursorHidden ? 'true' : 'false'}
      data-quality={quality}
      data-mode={screen.mode}
      data-curtains-closed={curtainsClosed ? 'true' : 'false'}
      className="ceremony-root"
    >
      {!contextLost ? (
        <CeremonyErrorBoundary fallback={fallbackBackdrop}>
          <Canvas
            dpr={preset.dpr}
            shadows={preset.shadows ? 'percentage' : false}
            camera={{ position: [0, 3.15, 13.4], fov: 38, near: 0.1, far: 80 }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: 'high-performance',
              preserveDrawingBuffer: true, // supports deterministic frame-by-frame export
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.04,
            }}
            onCreated={({ gl }) => {
              const onLost = (ev: Event) => {
                ev.preventDefault();
                setContextLost(true);
              };
              const onRestored = () => setContextLost(false);
              gl.domElement.addEventListener('webglcontextlost', onLost);
              gl.domElement.addEventListener('webglcontextrestored', onRestored);
            }}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <CeremonyScene
              textures={textures}
              preset={preset}
              screen={screen}
              paused={paused}
              cameraMotion={cameraMotion}
              movingSpotlights={movingSpotlights}
              particlesEnabled={particlesEnabled}
              isOpeningMode={screen.mode === 'opening'}
              finaleActive={finaleActive}
              replayNonce={replayNonce}
              confettiTriggerNonce={confettiNonce}
              spotlightTriggerNonce={spotlightNonce}
              onSequenceSubtitle={setSubtitleOverride}
            />
          </Canvas>
        </CeremonyErrorBoundary>
      ) : (
        fallbackBackdrop
      )}

      <CeremonyOverlay
        screen={screen}
        content={content}
        subtitleOverride={subtitleOverride}
        titleSweep={intensity.titleSweep}
        blackout={blackout}
      />

      <CeremonyOperatorDrawer
        open={operatorOpen}
        onClose={() => setOperatorOpen(false)}
        screen={screen}
        onSelectScreen={handleSelectScreen}
        content={content}
        onUpdateContent={handleUpdateContent}
        quality={quality}
        onChangeQuality={setQuality}
        paused={paused}
        onTogglePause={() => setPaused((p) => !p)}
        cameraMotion={cameraMotion}
        onToggleCamera={() => setCameraMotion((v) => !v)}
        movingSpotlights={movingSpotlights}
        onToggleSpotlights={() => setMovingSpotlights((v) => !v)}
        particlesEnabled={particlesEnabled}
        onToggleParticles={() => setParticlesEnabled((v) => !v)}
        blackout={blackout}
        onToggleBlackout={() => setBlackout((v) => !v)}
        finaleActive={finaleActive}
        onTriggerFinale={() => setFinaleActive((f) => !f)}
        onTriggerConfetti={() => setConfettiNonce((n) => n + 1)}
        onTriggerSpotlight={() => setSpotlightNonce((n) => n + 1)}
        onReplay={() => setReplayNonce((n) => n + 1)}
        onToggleFullscreen={() => void handleToggleFullscreen()}
      />
    </main>
  );
}

export default CeremonyPage;
