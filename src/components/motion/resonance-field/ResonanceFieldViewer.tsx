import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import ResonanceFieldScene from './ResonanceFieldScene';
import { ResonanceFieldFallback } from './ResonanceFieldFallback';

export interface ResonancePointerState {
  nx: number;
  ny: number;
  inside: boolean;
  clickSeq?: number;
  clickNx?: number;
  clickNy?: number;
}

export interface ResonanceFieldViewerProps {
  externalPointerRef?: { current: ResonancePointerState };
}

export default function ResonanceFieldViewer({
  externalPointerRef,
}: ResonanceFieldViewerProps = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const localPointerRef = useRef<ResonancePointerState>({ nx: 0, ny: 0, inside: false });
  const pointerRef = externalPointerRef ?? localPointerRef;
  const reducedMotion = useReducedMotion();

  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(true);
  const [hidden, setHidden] = useState(() =>
    typeof document === 'undefined' ? false : document.hidden,
  );

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  // Suspend GPU rendering cleanly whenever the Hero scrolls offscreen
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);
  if (failed) return <ResonanceFieldFallback />;

  return (
    <div ref={wrapRef} className="absolute inset-0" data-resonance-ready={ready}>
      <ResonanceFieldScene
        mode="wave"
        paused={paused || hidden || !inView}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        onFirstFrame={handleReady}
        onContextLost={handleError}
      />

      {/* High-key white-and-orange static fallback smoothly fades out once first frame paints */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none bg-ivory transition-opacity duration-300"
        style={{ opacity: ready ? 0 : 1 }}
      >
        <ResonanceFieldFallback />
      </div>

      {/* Minimal borderless pause/resume icon control in bottom-right corner */}
      {ready && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="pointer-events-auto absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-7 sm:right-7 lg:bottom-8 lg:right-9 z-20 inline-flex size-11 items-center justify-center bg-transparent text-navy/65 transition-colors duration-200 hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange cursor-pointer"
          aria-label={paused ? 'Resume animation' : 'Pause animation'}
        >
          {paused ? <Play size={18} strokeWidth={1.6} aria-hidden /> : <Pause size={18} strokeWidth={1.6} aria-hidden />}
        </button>
      )}
    </div>
  );
}
