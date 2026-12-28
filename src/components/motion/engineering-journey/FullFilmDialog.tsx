import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react';
import {
  ENGINEERING_INTRO_CONFIG,
  selectEngineeringVideoSource,
} from '@/config/engineeringIntro';

export interface FullFilmDialogProps {
  open: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Accessible lazy-loaded modal for the optional complete 25-second engineering film.
 * Downloads video media strictly when opened.
 */
export function FullFilmDialog({ open, onClose, triggerRef }: FullFilmDialogProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const media = useMemo(
    () => (open ? selectEngineeringVideoSource(ENGINEERING_INTRO_CONFIG.sources.full) : { src: null, poster: null }),
    [open],
  );

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const triggerEl = triggerRef?.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      triggerEl?.focus();
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const requestFullscreen = () => {
    videoRef.current?.requestFullscreen?.().catch(() => {});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${ENGINEERING_INTRO_CONFIG.eventName} full engineering film`}
      className="fixed inset-0 z-[130] bg-navy/95 flex flex-col items-center justify-center p-4 sm:p-8"
    >
      <div className="w-full max-w-5xl border border-ivory/20 bg-navy">
        <div className="flex items-center justify-between px-4 py-3 border-b border-ivory/15">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ivory">
            {ENGINEERING_INTRO_CONFIG.eventName} — Full Engineering Film
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close full film"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-ivory hover:text-orange focus-visible:outline-2 focus-visible:outline-orange cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="sr-only">{ENGINEERING_INTRO_CONFIG.narrativeDescription}</p>

        {media.src ? (
          <>
            <div className="aspect-video bg-navy relative">
              <video
                ref={videoRef}
                src={media.src}
                poster={media.poster ?? undefined}
                playsInline
                autoPlay
                muted
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration > 0) setProgress(v.currentTime / v.duration);
                }}
                onEnded={() => setPlaying(false)}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex items-center gap-3 px-4 py-3 border-t border-ivory/15">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? 'Pause film' : 'Play film'}
                className="p-2 text-ivory hover:text-orange focus-visible:outline-2 focus-visible:outline-orange cursor-pointer"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={replay}
                aria-label="Replay film"
                className="p-2 text-ivory hover:text-orange focus-visible:outline-2 focus-visible:outline-orange cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <input
                type="range"
                aria-label="Seek film position"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  const v = videoRef.current;
                  if (v && v.duration > 0) {
                    v.currentTime = (Number(e.target.value) / 100) * v.duration;
                  }
                }}
                className="flex-1 accent-orange"
              />
              <button
                type="button"
                onClick={requestFullscreen}
                aria-label="Enter fullscreen"
                className="p-2 text-ivory hover:text-orange focus-visible:outline-2 focus-visible:outline-orange cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="p-10 text-center text-ivory/80 font-body text-sm">
            The rendered engineering film exports are pending Blender and FFmpeg installation.
          </div>
        )}
      </div>
    </div>
  );
}
