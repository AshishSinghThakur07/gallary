import { useState, type RefObject } from 'react';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';

export interface IllustrationControlsProps {
  isPlaying: boolean;
  showLabels: boolean;
  durationSec: number;
  stageLabel: string;
  timelineRef: RefObject<HTMLInputElement | null>;
  timeReadoutRef: RefObject<HTMLSpanElement | null>;
  onTogglePlayPause: () => void;
  onReplay: () => void;
  onToggleLabels: () => void;
  onSeek: (time: number) => void;
  onSpeed: (rate: number) => void;
  onCamera: (orbit: number, zoom: number) => void;
}

export function IllustrationControls({
  isPlaying, showLabels, durationSec, stageLabel, timelineRef, timeReadoutRef,
  onTogglePlayPause, onReplay, onToggleLabels, onSeek, onSpeed, onCamera,
}: IllustrationControlsProps) {
  const [orbit, setOrbit] = useState(0);
  const [zoom, setZoom] = useState(1);

  return (
    <div role="group" aria-label="Illustration playback controls" className="py-3 text-sm">
      <div className="flex gap-2 items-center">
        <button type="button" onClick={onTogglePlayPause}
          aria-label={isPlaying ? 'Pause illustration' : 'Play illustration'}>
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <button type="button" onClick={onReplay} aria-label="Replay illustration">
          <RotateCcw size={16} /><span className="hidden sm:inline">Replay</span>
        </button>
        {/* Listen for every seek, including Home after a direct valueAsNumber update. */}
        <input type="range" className="flex-1 min-w-0 h-11 accent-navy" aria-label="Demo timeline in seconds"
          ref={timelineRef} min={0} max={durationSec} step={0.01} defaultValue={0}
          onInput={e => onSeek(Math.min(durationSec - .001, e.currentTarget.valueAsNumber))} />
      </div>
      <div className="flex justify-between gap-2 py-2 text-slate-ink">
        <span>{stageLabel}</span>
        <span ref={timeReadoutRef} className="type-tabular shrink-0">0.0 / {durationSec.toFixed(1)}s</span>
      </div>
      <details>
        <summary className="flex gap-2 items-center min-h-11 cursor-pointer font-semibold">
          <SlidersHorizontal size={16} /> View options
        </summary>
        <div className="grid grid-cols-2 gap-3 items-center">
          <label>Speed
            <select className="ml-2 min-h-11" defaultValue="1" onChange={e => onSpeed(Number(e.target.value))}>
              {[.5, 1, 1.5].map(value => <option key={value} value={value}>{value}×</option>)}
            </select>
          </label>
          <button type="button" aria-pressed={showLabels} onClick={onToggleLabels}>
            {showLabels ? 'Hide labels' : 'Show labels'}
          </button>
          <label>Orbit
            <input aria-label="Orbit" type="range" min={-60} max={60} value={orbit} className="block h-11 w-full"
              onChange={e => { setOrbit(e.target.valueAsNumber); onCamera(e.target.valueAsNumber, zoom); }} />
          </label>
          <label>Zoom
            <input aria-label="Zoom" type="range" min={.7} max={1.6} step={.05} value={zoom} className="block h-11 w-full"
              onChange={e => { setZoom(e.target.valueAsNumber); onCamera(orbit, e.target.valueAsNumber); }} />
          </label>
        </div>
      </details>
    </div>
  );
}
