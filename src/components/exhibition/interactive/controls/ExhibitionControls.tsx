import { useState } from 'react';
import { HelpCircle, LayoutGrid, Maximize2, Minimize2, PlayCircle, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ExhibitionControlsProps {
  isOverview: boolean;
  isFullscreen: boolean;
  isTourActive: boolean;
  canUseWebGL: boolean;
  tourDurationSec: number;
  onToggleOverview: () => void;
  onToggleFullscreen: () => void;
  onToggleTour: () => void;
  className?: string;
}

/**
 * Top-right viewport utility controls for Phase 03:
 *   - Real working `Start Guided Tour` / `Exit Tour`
 *   - `Overview` / `Hall View`
 *   - `Fullscreen` toggle
 *   - Accessible keyboard shortcut reference popover
 */
export function ExhibitionControls({
  isOverview,
  isFullscreen,
  isTourActive,
  canUseWebGL,
  tourDurationSec,
  onToggleOverview,
  onToggleFullscreen,
  onToggleTour,
  className,
}: ExhibitionControlsProps) {
  const [showHelp, setShowHelp] = useState(false);

  const btnClass = cn(
    'inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 border rounded-[2px] type-label text-[0.6875rem] cursor-pointer',
    'bg-[#101827]/82 text-ivory border-ivory/25 backdrop-blur-sm',
    'hover:bg-navy hover:border-orange transition-colors duration-150',
    'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 disabled:opacity-45 disabled:cursor-not-allowed',
  );

  return (
    <div className={cn('relative flex items-center gap-1.5', className)}>
      <button
        type="button"
        disabled={!canUseWebGL}
        onClick={onToggleTour}
        aria-pressed={isTourActive}
        title={
          isTourActive
            ? 'Exit guided tour'
            : `Start guided tour (~${Math.round(tourDurationSec)}s)`
        }
        className={cn(
          btnClass,
          isTourActive && 'bg-orange text-navy border-orange hover:bg-orange/90',
        )}
      >
        <PlayCircle size={13} aria-hidden="true" />
        <span className="hidden md:inline">
          {isTourActive ? 'Exit Tour' : `Guided Tour · ${Math.round(tourDurationSec)}s`}
        </span>
        <span className="md:hidden">{isTourActive ? 'Exit' : 'Tour'}</span>
      </button>

      <button
        type="button"
        onClick={onToggleOverview}
        aria-pressed={isOverview}
        aria-label={isOverview ? 'Focus active stall' : 'View exhibition overview'}
        title={isOverview ? 'Focus selected stall' : 'Exhibition overview'}
        className={cn(btnClass, isOverview && 'border-orange/80 text-orange')}
      >
        <LayoutGrid size={13} aria-hidden="true" />
        <span className="hidden sm:inline">{isOverview ? 'Hall' : 'Overview'}</span>
      </button>

      <button
        type="button"
        onClick={() => setShowHelp((s) => !s)}
        aria-expanded={showHelp}
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts"
        className={cn(btnClass, 'px-2')}
      >
        <HelpCircle size={13} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-pressed={isFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        title={isFullscreen ? 'Exit fullscreen' : 'Expand viewport'}
        className={btnClass}
      >
        {isFullscreen ? (
          <Minimize2 size={13} aria-hidden="true" />
        ) : (
          <Maximize2 size={13} aria-hidden="true" />
        )}
      </button>

      {showHelp && (
        <div
          role="dialog"
          aria-label="Keyboard shortcuts"
          className="absolute right-0 top-11 z-30 w-56 p-3 bg-[#101827]/95 border border-ivory/25 rounded-[2px] text-ivory shadow-lg backdrop-blur-sm"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-ivory/15">
            <span className="type-label text-[0.625rem] tracking-[0.14em] text-orange">
              Shortcuts
            </span>
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              aria-label="Close shortcuts"
              className="text-ivory/70 hover:text-ivory cursor-pointer border-0 bg-transparent p-0"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
          <ul className="m-0 p-0 list-none flex flex-col gap-1.5 text-[0.75rem]">
            <li className="flex justify-between gap-2">
              <span className="text-ivory/70">Play / Pause</span>
              <kbd className="font-mono text-orange">Space</kbd>
            </li>
            <li className="flex justify-between gap-2">
              <span className="text-ivory/70">Seek ±1s</span>
              <kbd className="font-mono text-orange">← / →</kbd>
            </li>
            <li className="flex justify-between gap-2">
              <span className="text-ivory/70">Replay</span>
              <kbd className="font-mono text-orange">R</kbd>
            </li>
            <li className="flex justify-between gap-2">
              <span className="text-ivory/70">Fullscreen</span>
              <kbd className="font-mono text-orange">F</kbd>
            </li>
            <li className="flex justify-between gap-2">
              <span className="text-ivory/70">Exit / Close</span>
              <kbd className="font-mono text-orange">Esc</kbd>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
