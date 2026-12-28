import { Eye, EyeOff, Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface IllustrationControlsProps {
  isPlaying: boolean;
  isFullscreen: boolean;
  disabled?: boolean;
  showLabels?: boolean;
  durationSec: number;
  stageLabel: string;
  progressFillRef: React.RefObject<HTMLDivElement | null>;
  timeReadoutRef: React.RefObject<HTMLSpanElement | null>;
  onTogglePlayPause: () => void;
  onReplay: () => void;
  onToggleLabels?: () => void;
  onToggleFullscreen: () => void;
}

/**
 * Minimal institutional playback bar mounted cleanly beneath the viewport
 * (never obscuring hardware models). Updates progress width & time readout
 * imperatively via refs to guarantee zero React re-renders per frame.
 */
export function IllustrationControls({
  isPlaying,
  isFullscreen,
  disabled = false,
  showLabels = true,
  durationSec,
  stageLabel,
  progressFillRef,
  timeReadoutRef,
  onTogglePlayPause,
  onReplay,
  onToggleLabels,
  onToggleFullscreen,
}: IllustrationControlsProps) {
  return (
    <div
      role="group"
      aria-label="Illustration playback controls"
      className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 pt-2.5"
    >
      {/* Play / Pause */}
      <button
        type="button"
        disabled={disabled}
        onClick={onTogglePlayPause}
        aria-label={isPlaying ? 'Pause illustration animation' : 'Play illustration animation'}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 rounded-[2px] border font-sans font-semibold text-[0.75rem] tracking-[0.04em] cursor-pointer transition-colors shrink-0',
          'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
          disabled
            ? 'opacity-45 cursor-not-allowed border-navy/15 bg-ivory text-navy'
            : 'bg-navy text-ivory border-navy hover:bg-orange hover:text-navy hover:border-navy',
        )}
      >
        {isPlaying ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
        <span>{isPlaying ? 'Pause' : 'Play'}</span>
      </button>

      {/* Replay */}
      <button
        type="button"
        disabled={disabled}
        onClick={onReplay}
        aria-label="Replay illustration from beginning"
        title="Replay (R)"
        className={cn(
          'inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-2.5 rounded-[2px] border border-navy/20 bg-white text-navy font-sans font-medium text-[0.75rem] cursor-pointer transition-colors shrink-0',
          'hover:border-navy hover:bg-ivory focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
          disabled && 'opacity-45 cursor-not-allowed',
        )}
      >
        <RotateCcw size={13} aria-hidden="true" />
        <span className="hidden sm:inline">Replay</span>
      </button>

      {/* Subtle 7-second timeline track */}
      <div className="flex-1 min-w-[120px] flex flex-col gap-1 px-1">
        <div className="flex items-center justify-between gap-2 leading-none">
          <span className="font-sans text-[0.6875rem] font-medium text-navy/80 truncate">
            {stageLabel}
          </span>
          <span
            ref={timeReadoutRef}
            className="font-sans text-[0.6875rem] font-semibold type-tabular text-[#59626E] shrink-0"
          >
            0.0 / {durationSec.toFixed(1)}s
          </span>
        </div>
        <div
          aria-hidden="true"
          className="relative w-full h-[3px] bg-[#E4E0D8] rounded-[1px] overflow-hidden"
        >
          <div
            ref={progressFillRef}
            className="h-full bg-orange origin-left will-change-transform"
            style={{ width: '0%' }}
          />
        </div>
      </div>

      {/* Optional component label visibility toggle */}
      {onToggleLabels && (
        <button
          type="button"
          disabled={disabled}
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          aria-label={showLabels ? 'Hide component labels' : 'Show component labels'}
          title={showLabels ? 'Hide labels' : 'Show labels'}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-0 sm:px-2.5 rounded-[2px] border font-sans font-medium text-[0.75rem] cursor-pointer transition-colors shrink-0',
            'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
            disabled
              ? 'opacity-45 cursor-not-allowed border-navy/15 bg-ivory text-navy'
              : showLabels
                ? 'border-navy/35 bg-navy/[0.06] text-navy hover:border-navy hover:bg-ivory'
                : 'border-navy/20 bg-white text-[#59626E] hover:border-navy hover:text-navy hover:bg-ivory',
          )}
        >
          {showLabels ? (
            <Eye size={13} aria-hidden="true" />
          ) : (
            <EyeOff size={13} aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Labels</span>
        </button>
      )}

      {/* Optional Fullscreen */}
      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen view' : 'Open fullscreen view'}
        title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen (F)'}
        className={cn(
          'inline-flex items-center justify-center min-h-[44px] w-[44px] sm:min-h-[38px] sm:w-[38px] rounded-[2px] border border-navy/20 bg-white text-navy cursor-pointer transition-colors shrink-0',
          'hover:border-navy hover:bg-ivory focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
        )}
      >
        {isFullscreen ? (
          <Minimize2 size={14} aria-hidden="true" />
        ) : (
          <Maximize2 size={14} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
