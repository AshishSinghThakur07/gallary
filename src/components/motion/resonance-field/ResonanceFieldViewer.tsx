import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import ResonanceFieldScene from './ResonanceFieldScene';
import { ResonanceFieldFallback } from './ResonanceFieldFallback';

export interface ResonancePointerState {
  nx: number;
  ny: number;
  inside: boolean;
}

export default function ResonanceFieldViewer() {
  const pointerRef = useRef({ nx: 0, ny: 0, inside: false });
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);
  if (failed) return <ResonanceFieldFallback />;

  return (
    <div className="absolute inset-0" data-resonance-ready={ready}>
      <ResonanceFieldScene
        mode="wave"
        variant="background"
        paused={paused || hidden}
        reducedMotion={false}
        pointerRef={pointerRef}
        onFirstFrame={handleReady}
        onContextLost={handleError}
      />
      <div aria-hidden className="absolute inset-0 pointer-events-none bg-ivory transition-opacity duration-300"
        style={{ opacity: ready ? 0 : 1 }}>
        <ResonanceFieldFallback />
      </div>
      {ready && (
        <button type="button" onClick={() => setPaused(p => !p)}
          className="absolute bottom-0 right-0 size-11 grid place-items-center cursor-pointer hover:text-red"
          aria-label={paused ? 'Play kinetic sculpture' : 'Pause kinetic sculpture'}>
          {paused ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
        </button>
      )}
    </div>
  );
}
