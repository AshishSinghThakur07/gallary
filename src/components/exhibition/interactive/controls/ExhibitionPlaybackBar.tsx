import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { EXHIBITION_THEMES } from '../config/exhibitionThemes';
import type { ExhibitionController, ExhibitionSnapshot } from '../types/exhibition.types';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

export interface ExhibitionPlaybackBarProps {
  controller: ExhibitionController;
  snapshot: ExhibitionSnapshot;
  canUseWebGL: boolean;
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

/**
 * Minimal, editorial playback & exploration control bar wired strictly to the
 * single authoritative ExhibitionController (IE-14 / IE-15 / IE-16).
 */
export function ExhibitionPlaybackBar({
  controller,
  snapshot,
  canUseWebGL,
}: ExhibitionPlaybackBarProps) {
  const [showMobileSpeed, setShowMobileSpeed] = useState(false);
  const isPlaying = snapshot.isTourActive ? !snapshot.tourPaused : snapshot.isDemoPlaying;
  const isFirst = snapshot.activeThemeIndex === 0 && !snapshot.isTourActive;
  const isLast =
    snapshot.activeThemeIndex === EXHIBITION_THEMES.length - 1 && !snapshot.isTourActive;

  const btnCls =
    'inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] px-2 border border-navy/20 bg-white text-navy hover:border-navy hover:bg-ivory rounded-[2px] cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3 border border-navy/15 bg-ivory/65 rounded-[2px]">
      {/* Thin Timeline Scrubber (or Overall Tour Progress bar) */}
      <div className="flex items-center gap-3">
        {snapshot.isTourActive ? (
          <>
            <span className="type-label text-[0.625rem] tracking-[0.14em] text-orange shrink-0 font-bold">
              TOUR {String(snapshot.activeThemeIndex + 1).padStart(2, '0')}/07
            </span>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(snapshot.tourProgress * 100)}
              aria-label="Guided tour progress"
              className="relative flex-1 h-1.5 bg-navy/15 overflow-hidden"
            >
              <span
                className="absolute inset-y-0 left-0 bg-orange transition-[width] duration-150"
                style={{ width: `${Math.round(snapshot.tourProgress * 100)}%` }}
              />
            </div>
            <span className="type-label type-tabular text-[0.6875rem] text-navy shrink-0">
              {formatClock(snapshot.tourRemainingSec)} left
            </span>
          </>
        ) : (
          <>
            <input
              type="range"
              min={0}
              max={1}
              step={0.002}
              disabled={!canUseWebGL}
              value={snapshot.playbackProgress}
              aria-label="Demonstration timeline scrubber"
              onPointerDown={() => controller.beginScrub()}
              onPointerUp={() => controller.endScrub()}
              onPointerCancel={() => controller.endScrub()}
              onChange={(e) => controller.seek(parseFloat(e.target.value))}
              className="flex-1 h-1.5 accent-orange cursor-pointer disabled:cursor-not-allowed"
            />
            <span className="type-label type-tabular text-[0.6875rem] text-navy shrink-0 w-[86px] text-right">
              {formatClock(snapshot.demoTimeSec)} / {formatClock(snapshot.demoDurationSec)}
            </span>
          </>
        )}
      </div>

      {/* Control Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Transport Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => controller.previousTheme()}
            aria-label={snapshot.isTourActive ? 'Previous tour zone' : 'Previous stall'}
            title={snapshot.isTourActive ? 'Previous zone' : 'Previous stall'}
            className={btnCls}
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!canUseWebGL}
            onClick={() => (isPlaying ? controller.pause() : controller.play())}
            aria-label={isPlaying ? 'Pause demonstration' : 'Play demonstration'}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            className={cn(
              btnCls,
              canUseWebGL &&
                'bg-navy text-ivory border-navy hover:bg-orange hover:text-navy hover:border-orange',
            )}
          >
            {isPlaying ? (
              <Pause size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            disabled={!canUseWebGL}
            onClick={() => controller.replay()}
            aria-label="Replay current demonstration"
            title="Replay (R)"
            className={btnCls}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() => controller.nextTheme()}
            aria-label={snapshot.isTourActive ? 'Next tour zone' : 'Next stall'}
            title={snapshot.isTourActive ? 'Next zone' : 'Next stall'}
            className={btnCls}
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>

