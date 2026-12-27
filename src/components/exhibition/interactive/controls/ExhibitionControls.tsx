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

