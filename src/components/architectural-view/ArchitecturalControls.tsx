import type { RefObject } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { ARCHITECTURAL_EXPERIENCE_CONFIG } from '@/config/architecturalExperience';
import { cn } from '@/lib/cn';

export interface ArchitecturalControlsProps {
  canPlay: boolean;
  isPlaying: boolean;
  hasCompleted: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  stageLabel: string;
  progressBarRef: RefObject<HTMLDivElement | null>;
  onTogglePlay: () => void;
  onReplay: () => void;
  onToggleFullscreen: () => void;
}

const { labels } = ARCHITECTURAL_EXPERIENCE_CONFIG;

/**
 * Compact hairline media controls anchored near the lower edge of the
 * Architectural View card. Accessible, keyboard/touch-ready, zero bloat.
 */
export function ArchitecturalControls({
  canPlay,
  isPlaying,
  hasCompleted,
  isFullscreen,
  fullscreenSupported,
  stageLabel,
  progressBarRef,
  onTogglePlay,
  onReplay,
  onToggleFullscreen,
}: ArchitecturalControlsProps) {
  const showPlayIcon = !isPlaying;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col">
      {/* Subtle 1.5px playback progress hairline (updated imperatively) */}
      <div
        aria-hidden="true"
        className="w-full h-[2px] bg-ivory/12 overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-orange will-change-transform"
          style={{ transform: hasCompleted ? 'scaleX(1)' : 'scaleX(0)' }}
        />
      </div>

      {/* Lower control bar */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 sm:px-3 bg-gradient-to-t from-[#0B1328]/88 via-[#0B1328]/60 to-transparent">
        <span
          aria-live="polite"
          className="max-sm:sr-only pointer-events-none select-none font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory/82 truncate"
        >
          {stageLabel}
        </span>

        <div className="pointer-events-auto flex items-center gap-1 shrink-0">
          {canPlay && !hasCompleted && (
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? labels.pause : labels.play}
              title={isPlaying ? 'Pause' : 'Play'}
              className={cn(
                'inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-ivory/22 bg-navy/82 text-ivory backdrop-blur-xs transition-colors cursor-pointer',
                'hover:border-orange hover:bg-orange hover:text-navy',
                'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-1',
              )}
            >
              {showPlayIcon ? (
                <Play size={13} aria-hidden="true" className="translate-x-[0.5px]" />
              ) : (
                <Pause size={13} aria-hidden="true" />
              )}
            </button>
          )}

          {canPlay && hasCompleted && (
            <button
              type="button"
              onClick={onReplay}
              aria-label={labels.replay}
              title="Replay"
              className={cn(
                'inline-flex h-11 min-w-11 items-center justify-center gap-1 px-2 rounded-[2px] border border-ivory/22 bg-navy/82 text-ivory backdrop-blur-xs transition-colors cursor-pointer',
                'hover:border-orange hover:bg-orange hover:text-navy',
                'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-1',
              )}
            >
              <RotateCcw size={12.5} aria-hidden="true" />
              <span className="hidden sm:inline font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em]">
                Replay
              </span>
            </button>
          )}

          {fullscreenSupported && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? labels.exitFullscreen : labels.enterFullscreen}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className={cn(
                'inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-ivory/22 bg-navy/82 text-ivory backdrop-blur-xs transition-colors cursor-pointer',
                'hover:border-orange hover:bg-orange hover:text-navy',
                'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-1',
              )}
            >
              {isFullscreen ? (
                <Minimize2 size={13} aria-hidden="true" />
              ) : (
                <Maximize2 size={13} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
