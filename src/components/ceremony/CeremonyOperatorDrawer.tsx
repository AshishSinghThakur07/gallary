import { ExternalLink, Maximize2, Pause, Play, RotateCcw, Sparkles, Sun, X } from 'lucide-react';
import {
  CEREMONY_SCREENS,
  QUALITY_ORDER,
  QUALITY_PRESETS,
  type CeremonyContentState,
  type CeremonyScreenPreset,
  type QualityPresetId,
} from './ceremonyConfig';

export interface CeremonyOperatorDrawerProps {
  open: boolean;
  onClose: () => void;
  screen: CeremonyScreenPreset;
  onSelectScreen: (preset: CeremonyScreenPreset) => void;
  content: CeremonyContentState;
  onUpdateContent: (patch: Partial<CeremonyContentState>) => void;
  quality: QualityPresetId;
  onChangeQuality: (q: QualityPresetId) => void;
  paused: boolean;
  onTogglePause: () => void;
  cameraMotion: boolean;
  onToggleCamera: () => void;
  movingSpotlights: boolean;
  onToggleSpotlights: () => void;
  particlesEnabled: boolean;
  onToggleParticles: () => void;
  blackout: boolean;
  onToggleBlackout: () => void;
  finaleActive: boolean;
  onTriggerFinale: () => void;
  onTriggerConfetti: () => void;
  onTriggerSpotlight: () => void;
  onReplay: () => void;
  onToggleFullscreen: () => void;
}

/**
 * Hidden-by-default ([H] key) Live-Event Operator Console.
 * Stays completely off-screen during normal projector playback.
 * Supports editing titles, guest, winner, college, and prize plaques live
 * synced across tabs via BroadcastChannel.
 */
export function CeremonyOperatorDrawer({
  open,
  onClose,
  screen,
  onSelectScreen,
  content,
  onUpdateContent,
  quality,
  onChangeQuality,
  paused,
  onTogglePause,
  cameraMotion,
  onToggleCamera,
  movingSpotlights,
  onToggleSpotlights,
  particlesEnabled,
  onToggleParticles,
  blackout,
  onToggleBlackout,
  finaleActive,
  onTriggerFinale,
  onTriggerConfetti,
  onTriggerSpotlight,
  onReplay,
  onToggleFullscreen,
}: CeremonyOperatorDrawerProps) {
  if (!open) return null;

  const openProjectorWindow = () => {
    window.open(window.location.href, '_blank', 'noopener,noreferrer');
  };

  return (
    <aside
      aria-label="Ceremony operator controls"
      className="fixed top-0 right-0 bottom-0 z-50 w-[min(94vw,370px)] bg-[#141112]/95 text-[#F6F2E9] border-l border-[#D6B36A]/35 backdrop-blur-md flex flex-col shadow-2xl select-text"
    >
      <header className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <p className="m-0 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6B36A]">
            Live Ceremony Console
          </p>
          <p className="m-0 font-sans text-xs text-white/65">Press H to hide from projector</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide operator controls"
          className="p-1.5 rounded border border-white/15 hover:border-[#D6B36A] text-white/80 hover:text-white cursor-pointer"
        >
          <X size={15} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4 text-xs">
        {/* Quick Playback & Live Triggers */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B36A]">
            Live Triggers
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" onClick={onTogglePause} className="inline-flex items-center justify-center gap-1 py-2 px-2 border border-white/15 rounded hover:border-[#D6B36A] cursor-pointer">
              {paused ? <Play size={12} /> : <Pause size={12} />}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
            <button type="button" onClick={onReplay} className="inline-flex items-center justify-center gap-1 py-2 px-2 border border-white/15 rounded hover:border-[#D6B36A] cursor-pointer">
              <RotateCcw size={12} />
              <span>Replay</span>
            </button>
            <button type="button" onClick={onToggleFullscreen} className="inline-flex items-center justify-center gap-1 py-2 px-2 border border-white/15 rounded hover:border-[#D6B36A] cursor-pointer">
              <Maximize2 size={12} />
              <span>Full</span>
            </button>
            <button type="button" onClick={onTriggerConfetti} className="inline-flex items-center justify-center gap-1 py-2 px-2 border border-[#D6B36A]/45 bg-[#D6B36A]/10 rounded hover:bg-[#D6B36A]/20 cursor-pointer">
              <Sparkles size={12} />
              <span>Confetti [C]</span>
            </button>
            <button type="button" onClick={onTriggerSpotlight} className="inline-flex items-center justify-center gap-1 py-2 px-2 border border-white/15 rounded hover:border-[#D6B36A] cursor-pointer">
              <Sun size={12} />
              <span>Spot [T]</span>
            </button>
            <button type="button" onClick={onToggleBlackout} className={`py-2 px-2 border rounded cursor-pointer ${blackout ? 'border-[#941F30] bg-[#941F30]/40' : 'border-white/15 hover:border-[#D6B36A]'}`}>
              {blackout ? 'Restore [B]' : 'Black [B]'}
            </button>
          </div>
          <button
            type="button"
            onClick={onTriggerFinale}
            className={`w-full py-2 px-3 rounded border font-semibold tracking-wider uppercase cursor-pointer ${
              finaleActive
                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#191919]'
                : 'border-[#D6B36A]/50 bg-[#650F20]/70 hover:bg-[#650F20] text-[#F6F2E9]'
            }`}
          >
            {finaleActive ? '25s Grand Finale Running (Click to Reset)' : 'Trigger 25s Closing Grand Finale'}
          </button>
        </section>

        {/* Toggles & Quality */}
        <section className="flex flex-col gap-2">
          <h3 className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B36A]">
            Motion &amp; Quality [Q]
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" onClick={onToggleCamera} className={`py-1.5 border rounded cursor-pointer ${cameraMotion ? 'border-[#D6B36A] bg-[#D6B36A]/15' : 'border-white/15 text-white/60'}`}>
              Cam [M]
            </button>
            <button type="button" onClick={onToggleSpotlights} className={`py-1.5 border rounded cursor-pointer ${movingSpotlights ? 'border-[#D6B36A] bg-[#D6B36A]/15' : 'border-white/15 text-white/60'}`}>
              Lights [L]
            </button>
            <button type="button" onClick={onToggleParticles} className={`py-1.5 border rounded cursor-pointer ${particlesEnabled ? 'border-[#D6B36A] bg-[#D6B36A]/15' : 'border-white/15 text-white/60'}`}>
              Dust [P]
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {QUALITY_ORDER.map((q) => (
              <button
                key={q}
                type="button"
                title={QUALITY_PRESETS[q].label}
                onClick={() => onChangeQuality(q)}
                className={`py-1.5 text-[10px] font-mono border rounded cursor-pointer ${
                  quality === q ? 'border-[#D4AF37] bg-[#D4AF37] text-[#191919] font-bold' : 'border-white/15 text-white/75'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </section>

        {/* All 17 Ceremony Screen Presets */}
        <section className="flex flex-col gap-1.5">
          <h3 className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B36A]">
            17 Ceremony Screens [1–8 Routes]
          </h3>
          <div className="grid grid-cols-1 gap-1 max-h-44 overflow-y-auto pr-1">
            {CEREMONY_SCREENS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectScreen(preset)}
                className={`text-left px-2.5 py-1.5 rounded border text-[11px] cursor-pointer flex items-center justify-between ${
                  screen.id === preset.id
                    ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-white'
                    : 'border-white/10 text-white/75 hover:border-white/30'
                }`}
              >
                <span>{preset.subtitle}</span>
                <span className="font-mono text-[9px] opacity-60 uppercase">{preset.mode}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Live Editable Text (Synced across open tabs via BroadcastChannel) */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B36A]">
              Live Text Overlay
            </h3>
            <button
              type="button"
              onClick={openProjectorWindow}
              className="inline-flex items-center gap-1 text-[10px] text-[#D6B36A] hover:underline cursor-pointer"
            >
              <ExternalLink size={11} />
              <span>Projector tab</span>
            </button>
          </div>
          {([
            ['eventTitle', 'Event Title'],
            ['subtitle', 'Ceremony Subtitle'],
            ['guestName', 'Guest Name'],
            ['guestDesignation', 'Guest Designation'],
            ['winnerName', 'Winner Name'],
            ['teamName', 'Team Name'],
            ['collegeName', 'College Name'],
            ['prizeCategory', 'Prize Category'],
            ['prizeAmount', 'Prize Amount'],
          ] as ReadonlyArray<[keyof CeremonyContentState, string]>).map(([field, label]) => (
            <label key={field} className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase tracking-wider text-white/60">{label}</span>
              <input
                type="text"
                value={content[field]}
                onChange={(e) => onUpdateContent({ [field]: e.target.value })}
                placeholder={`Enter ${label.toLowerCase()}...`}
                className="px-2.5 py-1.5 rounded bg-white/8 border border-white/15 text-white text-xs focus:outline-none focus:border-[#D6B36A]"
              />
            </label>
          ))}
        </section>
      </div>
    </aside>
  );
}
