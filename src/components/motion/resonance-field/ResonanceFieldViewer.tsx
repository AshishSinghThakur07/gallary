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

export interface ResonancePointerState {
  nx: number;
  ny: number;
  inside: boolean;
  clickSeq?: number;
  clickNx?: number;
  clickNy?: number;
}

export interface ResonanceFieldViewerProps {
  className?: string;
  variant?: 'framed' | 'background';
  externalPointerRef?: { current: ResonancePointerState };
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

  const mode: ResonanceMode = 'wave';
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

  useEffect(() => {
    if (hasEntranceSettled || failed) return;
    // Prefetch lazy WebGL scene chunk quietly behind the preloader so the Hero
    // mounts immediately after the gateway doors part (no concurrent WebGL ctx).
    const timer = window.setTimeout(() => {
      import('./ResonanceFieldScene').catch(() => {
        // Safe to ignore; Suspense retry/error boundary handles real failures
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [hasEntranceSettled, failed]);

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
          style={isBg ? { opacity: 0.92 } : undefined}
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
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          opacity: liveReady ? 0 : 1,
          transition: 'opacity var(--duration-card) var(--ease-natural)',
        }}
      >
        <ResonanceFieldFallback variant={variant} />
      </div>

      {/* Minimalist pause/play toggle (fixed waveform mode) */}
      {liveReady && (
        <div
          className={
            isBg
              ? 'pointer-events-auto absolute bottom-3 right-3 sm:bottom-5 sm:right-8 lg:right-12 z-20 flex items-center gap-1.5'
              : 'pointer-events-auto absolute bottom-2.5 right-2.5 z-10 flex items-center'
          }
        >
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play kinetic sculpture' : 'Pause kinetic sculpture'}
            aria-pressed={paused}
            className={
              isBg
                ? 'inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-navy/15 bg-ivory/92 text-navy/75 transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange cursor-pointer'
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
