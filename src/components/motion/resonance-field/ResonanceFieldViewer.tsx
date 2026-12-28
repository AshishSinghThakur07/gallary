import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { RESONANCE_CONFIG, type ResonanceMode } from './resonanceConfig';
import { ResonanceFieldFallback } from './ResonanceFieldFallback';

const ResonanceFieldScene = lazy(() => import('./ResonanceFieldScene'));

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export interface ResonanceFieldViewerProps {
  className?: string;
  variant?: 'framed' | 'background';
  externalPointerRef?: { current: { nx: number; ny: number; inside: boolean } };
}

export function ResonanceFieldViewer({
  className,
  variant = 'framed',
  externalPointerRef,
}: ResonanceFieldViewerProps) {
  const isBg = variant === 'background';
  const hostRef = useRef<HTMLDivElement>(null);
  const localPointerRef = useRef({ nx: 0, ny: 0, inside: false });
  const pointerRef = externalPointerRef ?? localPointerRef;
  const prefersReducedMotion = useReducedMotion();
  const { hasEntranceSettled } = useRouteTransition();

  const [mode, setMode] = useState<ResonanceMode>(() => {
    if (typeof window === 'undefined') return RESONANCE_CONFIG.defaultMode;
    const q = new URLSearchParams(window.location.search).get('resonanceMode')?.toLowerCase();
    return q === 'spiral' || q === 'pulse' || q === 'wave' ? q : RESONANCE_CONFIG.defaultMode;
  });
  const [paused, setPaused] = useState(false);
  const [liveReady, setLiveReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const sync = () => setTabHidden(document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const handleFirstFrame = useCallback(() => setLiveReady(true), []);
  const handleError = useCallback(() => {
    setFailed(true);
    setLiveReady(false);
  }, []);

  const effectivePaused = paused || !visible || tabHidden;
  const canRender = hasEntranceSettled && !failed;

  return (
    <div
      ref={hostRef}
      data-resonance-field
      data-resonance-variant={variant}
      data-resonance-mode={mode}
      data-resonance-ready={liveReady ? 'true' : 'false'}
      className={className ?? 'relative w-full h-full overflow-hidden'}
      style={{ background: isBg ? 'transparent' : RESONANCE_CONFIG.palette.studioBg }}
    >
      {/* Live WebGL 3D Kinetic Pin Sculpture */}
      {canRender && (
        <div
          className="absolute inset-0"
          style={isBg ? { opacity: 0.78 } : undefined}
        >
          <SceneErrorBoundary
            fallback={<ResonanceFieldFallback variant={variant} />}
            onError={handleError}
          >
            <Suspense fallback={null}>
              <ResonanceFieldScene
                mode={mode}
                variant={variant}
                paused={effectivePaused}
                reducedMotion={prefersReducedMotion}
                pointerRef={pointerRef}
                onFirstFrame={handleFirstFrame}
                onContextLost={handleError}
              />
            </Suspense>
          </SceneErrorBoundary>
        </div>
      )}

      {/* Zero-WebGL isometric dot-wave fallback fading cleanly after first valid frame */}
      <div
        aria-hidden={liveReady}
        className="absolute inset-0 z-[2] transition-opacity duration-300 ease-out pointer-events-none"
        style={{ opacity: liveReady ? 0 : 1 }}
      >
        <ResonanceFieldFallback variant={variant} />
      </div>

      {/* Minimalist subtle controls — bottom-right strip above marquee when in background mode */}
      {liveReady && (
        <div
          className={
            isBg
              ? 'pointer-events-auto absolute bottom-5 right-5 sm:right-8 lg:right-12 z-20 flex items-center gap-1.5'
              : 'pointer-events-auto absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between'
          }
        >
          <div
            role="group"
            aria-label="Resonance pattern modes"
            className={
              isBg
                ? 'flex items-center gap-0.5 rounded-[2px] border border-navy/15 bg-ivory/80 backdrop-blur-[2px] p-0.5'
                : 'flex items-center gap-0.5 rounded-[2px] border border-ivory/20 bg-[#0A1120]/70 p-0.5'
            }
          >
            {RESONANCE_CONFIG.modes.map((m) => {
              const active = m.id === mode;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={active}
                  className={`min-h-11 min-w-11 rounded-[1px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.09em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-orange text-navy font-semibold'
                      : isBg
                        ? 'text-navy/60 hover:text-navy'
                        : 'text-ivory/72 hover:text-ivory'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play kinetic sculpture' : 'Pause kinetic sculpture'}
            aria-pressed={paused}
            className={
              isBg
                ? 'inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-navy/15 bg-ivory/80 backdrop-blur-[2px] text-navy/75 transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange cursor-pointer'
                : 'inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-ivory/20 bg-[#0A1120]/70 text-ivory/82 transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange cursor-pointer'
            }
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export default ResonanceFieldViewer;
