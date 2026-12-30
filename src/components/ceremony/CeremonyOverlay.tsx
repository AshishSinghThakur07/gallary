import { BrandWordmark } from '@/components/brand';
import type { CeremonyContentState, CeremonyScreenPreset } from './ceremonyConfig';

export interface CeremonyOverlayProps {
  screen: CeremonyScreenPreset;
  content: CeremonyContentState;
  subtitleOverride: string | null;
  titleSweep: boolean;
  blackout: boolean;
}

/**
 * Large-scale seminar-hall projector typography overlay (8%+ safe margins).
 * Renders real, offline-safe bundled fonts (`Space Grotesk`, `Manrope`) so
 * spelling stays razor-sharp at 4K UHD `3840x2160` and zero CDN calls occur.
 * Displays optional operator-edited Guest / Winner plaque only when entered.
 */
export function CeremonyOverlay({
  screen,
  content,
  subtitleOverride,
  titleSweep,
  blackout,
}: CeremonyOverlayProps) {
  const mainTitle =
    screen.id === '17-thank-you' || subtitleOverride === 'THANK YOU'
      ? 'THANK YOU'
      : content.eventTitle || screen.title;

  const subTitle =
    screen.id === '17-thank-you' || subtitleOverride === 'THANK YOU'
      ? 'RRGI TECHEXPO'
      : subtitleOverride ?? (content.subtitle || screen.subtitle);

  const hasGuest = Boolean(content.guestName.trim());
  const hasWinner = Boolean(content.winnerName.trim() || content.teamName.trim());

  return (
    <>
      {/* Subtle architectural edge vignette */}
      <div className="ceremony-vignette" aria-hidden="true" />

      {/* Centered safe-margin upper arch branding block — clears all 3 arches cleanly */}
      <div
        className="pointer-events-none absolute inset-x-[8%] top-[4.2%] z-10 flex flex-col items-center text-center"
        aria-live="polite"
      >
        {mainTitle === 'RRGI TECHEXPO' ? (
          <h1 className="m-0 font-brand font-extrabold uppercase tracking-[0.08em] leading-[1.02] text-[clamp(1.45rem,3.35vw,4.0rem)]">
            <BrandWordmark />
          </h1>
        ) : (
          <h1
            className={`ceremony-title-text m-0 text-[clamp(1.45rem,3.35vw,4.0rem)] ${
              titleSweep ? 'ceremony-title-sweep' : ''
            }`}
          >
            {mainTitle}
          </h1>
        )}

        {/* Symmetrical golden divider with central diamond */}
        <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-3 w-[min(42vw,480px)]">
          <span
            aria-hidden="true"
            className="ceremony-divider-bar h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#941F30] to-[#D4AF37]"
          />
          <span
            aria-hidden="true"
            className="w-2 h-2 rotate-45 bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.65)] shrink-0"
          />
          <span
            aria-hidden="true"
            className="ceremony-divider-bar h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#941F30] to-[#D4AF37]"
          />
        </div>

        <p
          className="ceremony-subtitle-text m-0 mt-1.5 sm:mt-2 font-sans font-semibold uppercase tracking-[0.28em] text-[#4E4942] text-[clamp(0.7rem,1.15vw,1.2rem)]"
          style={{ textShadow: '0 1px 0 rgba(255,252,245,0.9)' }}
        >
          {subTitle === 'RRGI TECHEXPO' ? <BrandWordmark /> : subTitle}
        </p>
      </div>

      {/* Optional live operator-entered Guest / Winner lower stage plaque */}
      {(hasWinner || hasGuest) && (
        <div className="pointer-events-none absolute inset-x-[12%] bottom-[8%] z-10 flex justify-center">
          <div className="px-7 py-3.5 bg-[#FFFCF5]/92 border border-[#D6B36A] shadow-[0_10px_30px_rgba(66,10,22,0.18)] backdrop-blur-sm text-center max-w-[min(78vw,780px)]">
            {hasWinner ? (
              <>
                {content.prizeCategory && (
                  <p className="m-0 font-mono text-[0.72rem] uppercase tracking-[0.2em] text-[#941F30]">
                    {content.prizeCategory}
                    {content.prizeAmount ? ` · ${content.prizeAmount}` : ''}
                  </p>
                )}
                <p className="m-0 mt-1 font-display font-bold text-[clamp(1.25rem,2.4vw,2.4rem)] text-[#242322] leading-tight">
                  {content.winnerName || content.teamName}
                </p>
                {(content.teamName && content.winnerName) || content.collegeName ? (
                  <p className="m-0 mt-0.5 font-sans text-[clamp(0.82rem,1.2vw,1.05rem)] text-[#595248] tracking-[0.06em] uppercase">
                    {[content.winnerName ? content.teamName : '', content.collegeName]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                ) : null}
              </>
            ) : (
              <>
                <p className="m-0 font-display font-bold text-[clamp(1.25rem,2.3vw,2.2rem)] text-[#242322] leading-tight">
                  {content.guestName}
                </p>
                {content.guestDesignation && (
                  <p className="m-0 mt-0.5 font-sans text-[clamp(0.82rem,1.15vw,1.05rem)] text-[#595248] tracking-[0.08em] uppercase">
                    {content.guestDesignation}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Smooth Fade-to-Black Curtain ([B] key) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 bg-[#0D0A0B] transition-opacity duration-700 ease-in-out ${
          blackout ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
}
