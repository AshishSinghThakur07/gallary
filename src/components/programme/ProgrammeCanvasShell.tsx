import { Component, type ReactNode } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Safe WebGL ErrorBoundary — falls back cleanly to a crisp editorial SVG
 * composition whenever GPU context loss or WebGL creation fails.
 */
export class ProgrammeSceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally silent in production UI; fallback SVG preserves full storytelling.
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export interface ProgrammeSceneControlsProps {
  tone: 'ivory' | 'navy';
  playing: boolean;
  progress: number;
  durationSec: number;
  phaseLabel: string;
  onTogglePlay: () => void;
  onReplay: () => void;
  onScrub: (p: number) => void;
  labelPrefix: string;
}

/**
 * Shared editorial playback bar for Day 01 & Day 02 6-second cinematic 3D scenes.
 * Supports keyboard scrubbing, play/pause, and rewind-and-replay.
 */
export function ProgrammeSceneControls({
  tone,
  playing,
  progress,
  durationSec,
  phaseLabel,
  onTogglePlay,
  onReplay,
  onScrub,
  labelPrefix,
}: ProgrammeSceneControlsProps) {
  const isDark = tone === 'navy';
  const secStr = `${(progress * durationSec).toFixed(1)}s / ${durationSec.toFixed(1)}s`;

  return (
    <div
      className={cn(
        'flex flex-col gap-2 px-3.5 py-2.5 border-t',
        isDark
          ? 'bg-[#0C1529] border-ivory/15 text-ivory'
          : 'bg-white border-navy/15 text-navy',
      )}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={`${playing ? 'Pause' : 'Play'} ${labelPrefix}`}
          className={cn(
            'inline-flex items-center justify-center w-11 h-11 border rounded-none cursor-pointer transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
            isDark
              ? 'border-ivory/25 bg-navy text-ivory hover:border-orange hover:text-orange'
              : 'border-navy/25 bg-ivory text-navy hover:border-navy hover:bg-orange',
          )}
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={onReplay}
          aria-label={`Rewind and replay ${labelPrefix}`}
          title="Rewind and replay"
          className={cn(
            'inline-flex items-center gap-1.5 h-11 px-2.5 border rounded-none font-mono text-[10px] font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
            isDark
              ? 'border-ivory/25 bg-navy text-ivory hover:border-orange hover:text-orange'
              : 'border-navy/25 bg-ivory text-navy hover:border-navy hover:bg-orange',
          )}
        >
          <RotateCcw size={11} aria-hidden="true" />
          <span>Replay</span>
        </button>

        <div className="flex-1 flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'font-mono text-[10px] font-semibold uppercase tracking-[0.09em] truncate',
                isDark ? 'text-orange' : 'text-red',
              )}
            >
              {phaseLabel}
            </span>
            <span
              className={cn(
                'font-mono text-[10px] type-tabular shrink-0',
                isDark ? 'text-ivory/75' : 'text-slate-ink',
              )}
            >
              {secStr}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.005}
            value={progress}
            onChange={(e) => onScrub(parseFloat(e.target.value))}
            aria-label={`Scrub ${labelPrefix} timeline`}
            className="w-full h-1.5 accent-[#FF8500] cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
