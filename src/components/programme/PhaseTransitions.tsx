import { useEffect, useId, useRef, useState } from 'react';
import { useStagePlayback } from './useStagePlayback';
import './phaseTransitions.css';

/**
 * Batch E — Harmonized Light-Theme Phase Transition Components (E01, E02, E04).
 * (E03 lives in `PreparationPhaseAnimations.tsx` as `PreparationWindowTransition`.)
 *
 * Pure Warm-Ivory architectural palette (`#F8F6F0` / `#EFEBE3` / `#DCD7CE` / `#252525`
 * / `#B3262D` / `#E88A24` / `#C5A05A` / `#25875A`). Zero dark navy, zero blueprint blue.
 * GPU-composited transforms, opacity & stroke-dashoffset only.
 */

/**
 * E01 — Integrated directional pathway between Phase 01 stages
 * (Registration -> PPT Submission -> Online Selection). Zero added layout width.
 */
export function DigitalFlowConnector({
  direction,
  className = '',
  delaySec = 0,
}: {
  direction: 'right' | 'down';
  className?: string;
  delaySec?: number;
}) {
  if (direction === 'right') {
    return (
      <span
        aria-hidden="true"
        className={`prog-conn-right e01-flow-x ${className}`}
      >
        <span className="block h-px w-full bg-[#CFC8BC] relative overflow-visible">
          <span className="e01-node-l" />
          <span
            className="e01-particle-x"
            style={{ animationDelay: `${delaySec}s` }}
          />
          <span className="e01-arrow-r" />
        </span>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`prog-conn-down e01-flow-y ${className}`}
    >
      <span className="relative block w-px h-7 bg-[#CFC8BC]">
        <span className="e01-node-t" />
        <span
          className="e01-particle-y"
          style={{ animationDelay: `${delaySec}s` }}
        />
      </span>
      <span className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#B3262D]" />
    </span>
  );
}

/**
 * E02 — Compact full-width transition seam between Phase 01 (Online Selection)
 * and Phase 02 (Selection Confirmation). Warm ivory -> architectural beige wash.
 */
export function SelectionToConfirmationTransition() {
  const uid = useId().replace(/:/g, '');
  const { ref, reduced, hasEntered, inView, playSeed, replay, onKeyDown } = useStagePlayback(0.2);

  const paperId = `e02-paper-${uid}`;
  const goldId = `e02-gold-${uid}`;

  return (
    <div
      ref={ref}
      role={reduced ? 'img' : 'button'}
      tabIndex={reduced ? undefined : 0}
      aria-label={reduced ? 'Selection confirmation' : 'Replay selection confirmation'}
      data-entered={hasEntered ? 'true' : 'false'}
      data-inview={inView ? 'true' : 'false'}
      onPointerEnter={event => { if (event.pointerType === 'mouse') replay(); }}
      onClick={reduced ? undefined : replay}
      onKeyDown={onKeyDown}
      className="e02-band relative w-full py-3.5 sm:py-4 px-4 flex flex-col items-center justify-center gap-1 [&[role=button]]:cursor-pointer overflow-hidden border-t border-[#DED9CF] outline-none focus-visible:outline-2 focus-visible:outline-[#E88A24] focus-visible:outline-offset-[-2px]"
    >
      <svg
        key={playSeed}
        viewBox="0 0 960 88"
        className="w-full max-w-[960px] h-[64px] sm:h-[78px] block select-none"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={paperId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFE9DC" />
          </linearGradient>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EBD497" />
            <stop offset="52%" stopColor="#C5A05A" />
            <stop offset="100%" stopColor="#947432" />
          </linearGradient>
        </defs>

        {/* Precision horizontal architectural guideway */}
        <line x1="160" y1="44" x2="800" y2="44" stroke="#CFC8BC" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="160" y1="44" x2="800" y2="44" stroke="#E88A24" strokeWidth="1.9" pathLength={100} strokeDasharray="100" className="e02-pathway" />

        {/* Connection anchor nodes */}
        <circle cx="160" cy="44" r="3.5" fill="#252525" />
        <circle cx="800" cy="44" r="3.5" fill="#E88A24" />

        {/* 0.0–1.4s: Shortlisted project dossier gliding into verification ring */}
        <g className="e02-doc">
          <rect x="200" y="22" width="38" height="44" rx="2" fill={`url(#${paperId})`} stroke="#B8B0A0" strokeWidth="1.2" />
          <rect x="207" y="32" width="22" height="3" rx="0.5" fill="#252525" />
          <rect x="207" y="40" width="24" height="2" rx="0.4" fill="#8C867C" />
          <rect x="207" y="47" width="18" height="2" rx="0.4" fill="#BDB6AA" />
          <rect x="207" y="55" width="12" height="4" rx="0.6" fill="#25875A" />
        </g>

        {/* 0.6–1.4s: Verification ring center node */}
        <g className="e02-verify" style={{ transformOrigin: '480px 44px' }}>
          <circle cx="480" cy="44" r="24" fill="#FDFBF7" stroke="#DCD7CE" strokeWidth="1.5" />
          <circle cx="480" cy="44" r="24" fill="none" stroke="#25875A" strokeWidth="2.2" pathLength={100} strokeDasharray="100" className="e02-ring" style={{ transformOrigin: '480px 44px', transform: 'rotate(-90deg)' }} />
          <path d="M472 44.5 l5.5 5.5 11-11.5" fill="none" stroke="#25875A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" className="e02-tick" />
        </g>

        {/* 1.4–2.4s: Warm linen confirmation envelope receiving champagne-gold seal */}
        <g className="e02-envelope">
          <rect x="688" y="24" width="66" height="42" rx="2" fill={`url(#${paperId})`} stroke="#B8B0A0" strokeWidth="1.3" />
          <polygon points="688,24 721,48 754,24" fill="#EAE3D5" stroke="#BDB5A6" strokeWidth="1.1" />
          <circle cx="721" cy="46" r="8.5" fill={`url(#${goldId})`} stroke="#947432" strokeWidth="0.9" className="e02-seal" />
          <path d="M718 46 l2.2 2.2 4.4-4.5" fill="none" stroke="#FDFBF7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="e02-seal" />
        </g>
      </svg>

      {/* Crisp HTML caption + downward arrow (never collides or shrinks illegibly on mobile) */}
      <div className="e02-down flex items-center gap-2 text-[#252525]">
        <span className="font-display italic text-[0.8125rem] sm:text-[0.875rem] leading-tight">
          From Selection to Confirmation.
        </span>
        <span aria-hidden="true" className="text-[#E88A24] text-[0.85rem] leading-none font-bold">
          ↓
        </span>
      </div>
    </div>
  );
}

/**
 * E04 — Compact architectural conduit fanning from Row 02 (09 -> 10 -> 11)
 * smoothly into the panoramic Prize Distribution & Closing Ceremony Stage 12.
 */
export function ExhibitionToCelebrationConnector() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-inview={inView ? 'true' : 'false'}
      className="e04-conduit relative flex flex-col items-center justify-center py-5 sm:py-7 overflow-hidden"
    >
      {/* Subtle warm radial crescendo preparing the grand auditorium finale */}
      <span className="e04-halo pointer-events-none" />

      {/* Desktop 3-to-1 architectural converging rail (warm stone & gold) */}
      <svg
        viewBox="0 0 900 56"
        className="hidden lg:block w-full h-[56px] max-w-[1140px] relative z-[1]"
        preserveAspectRatio="none"
      >
        <path
          d="M150 0 V18 H450 V50 M450 0 V50 M750 0 V18 H450"
          fill="none"
          stroke="#CFC9BD"
          strokeWidth="1.2"
        />
        <path
          d="M450 0 V48"
          fill="none"
          stroke="#C5A05A"
          strokeWidth="1.6"
          pathLength={100}
          strokeDasharray="100"
          className="e04-stem"
        />
        <circle cx="150" cy="18" r="2.6" fill="#C5A05A" opacity="0.85" />
        <circle cx="450" cy="18" r="3" fill="#B3262D" />
        <circle cx="750" cy="18" r="2.6" fill="#C5A05A" opacity="0.85" />
        <circle cx="450" cy="8" r="2.6" fill="#C5A05A" className="e04-gold-dot" />
        <polygon points="444,46 456,46 450,55" fill="#B3262D" />
      </svg>

      {/* Tablet / Mobile crisp vertical conduit */}
      <div className="lg:hidden relative z-[1] flex flex-col items-center">
        <span className="relative block w-px h-9 bg-[#CFC9BD]">
          <span className="e04-mobile-dot" />
        </span>
        <span className="w-0 h-0 border-l-[4.5px] border-r-[4.5px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#B3262D]" />
      </div>
    </div>
  );
}
