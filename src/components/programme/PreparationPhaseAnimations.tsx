import { useId, type ReactNode } from 'react';
import { useStagePlayback } from './useStagePlayback';
import './preparationPhase.css';

/**
 * Phase 02 — Confirmation & Prototype Preparation Animations.
 * - 04: Selection Confirmation & Acceptance Letter (5.0s)
 * - 05: Project & Prototype Development (7.0s)
 * - E03: Preparation Window & Calendar Progression (panoramic transition)
 *
 * Unified Warm-Ivory / Soft-Stone Light Architectural Dioramas:
 *   Warm Ivory #F8F6F0 · Canvas #FDFBF7 · Beige #EFEBE3 · Stone #E5E1D8
 *   Charcoal #252525 · Muted #69645D · Red #B3262D · Orange #E88A24
 *   Champagne Gold #C5A05A · Silver #BFC2C4 · Natural Green #718568 · Confirm #25875A
 *
 * Zero blueprint blue, zero dark navy, zero triangular spotlights, zero corner brackets,
 * zero HUD labels. Uses lightweight SVG approximations for paper grain, brushed metal,
 * embossed champagne-gold seal, warm contact AO, and diffused overhead daylight wash.
 */

interface PrepStudioIds {
  grain: string;
  stone: string;
  stoneSide: string;
  metal: string;
  steel: string;
  gold: string;
  pcb: string;
  ao: string;
  sheen: string;
  paper: string;
  wash: string;
  clipA: string;
}

function PreparationStudioStage({
  ariaLabel,
  stageClass,
  viewBox = '0 0 360 225',
  transparentBg = false,
  children,
}: {
  ariaLabel: string;
  stageClass: string;
  viewBox?: string;
  transparentBg?: boolean;
  children: (ids: PrepStudioIds) => ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const { ref, hasEntered, inView, playSeed, replay, onKeyDown } = useStagePlayback(0.2);

  const ids: PrepStudioIds = {
    grain: `c-grain-${uid}`,
    stone: `c-stone-${uid}`,
    stoneSide: `c-stoneside-${uid}`,
    metal: `c-metal-${uid}`,
    steel: `c-steel-${uid}`,
    gold: `c-gold-${uid}`,
    pcb: `c-pcb-${uid}`,
    ao: `c-ao-${uid}`,
    sheen: `c-sheen-${uid}`,
    paper: `c-paper-${uid}`,
    wash: `c-wash-${uid}`,
    clipA: `c-clip-${uid}`,
  };

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`${ariaLabel}. Hover, tap, or press Enter to replay.`}
      data-entered={hasEntered ? 'true' : 'false'}
      data-inview={inView ? 'true' : 'false'}
      onMouseEnter={replay}
      onClick={replay}
      onKeyDown={onKeyDown}
      className={`c-stage ${stageClass} relative w-full h-full flex items-center justify-center cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-[#E88A24] focus-visible:outline-offset-[-2px]`}
    >
      <svg
        key={playSeed}
        viewBox={viewBox}
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          {/* Matte architectural stone / paper grain */}
          <filter id={ids.grain} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="2" seed="11" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
            <feComponentTransfer in="gray" result="soft">
              <feFuncA type="linear" slope="0.038" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="soft" mode="multiply" />
          </filter>

          {/* Matte ivory paper */}
          <linearGradient id={ids.paper} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1ECE1" />
          </linearGradient>

          {/* Architectural warm stone */}
          <linearGradient id={ids.stone} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5F1E9" />
            <stop offset="55%" stopColor="#ECE7DC" />
            <stop offset="100%" stopColor="#E1DBD0" />
          </linearGradient>
          <linearGradient id={ids.stoneSide} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D9D2C6" />
            <stop offset="100%" stopColor="#C4BCB0" />
          </linearGradient>

          {/* Brushed aluminium */}
          <linearGradient id={ids.metal} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ECEEEE" />
            <stop offset="35%" stopColor="#C2C5C7" />
            <stop offset="60%" stopColor="#F5F6F6" />
            <stop offset="100%" stopColor="#A6AAAD" />
          </linearGradient>

          {/* Polished stainless steel */}
          <linearGradient id={ids.steel} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F8F9F9" />
            <stop offset="44%" stopColor="#BFC2C4" />
            <stop offset="76%" stopColor="#E3E5E7" />
            <stop offset="100%" stopColor="#85888B" />
          </linearGradient>

          {/* Champagne gold seal & machined brass gear */}
          <linearGradient id={ids.gold} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EBD497" />
            <stop offset="46%" stopColor="#C5A05A" />
            <stop offset="100%" stopColor="#947432" />
          </linearGradient>

          {/* Realistic matte fiberglass engineering PCB */}
          <linearGradient id={ids.pcb} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7A8F71" />
            <stop offset="55%" stopColor="#63785B" />
            <stop offset="100%" stopColor="#4F6148" />
          </linearGradient>

          {/* Warm neutral contact shadow / AO (zero blue) */}
          <radialGradient id={ids.ao} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(54,48,40,0.23)" />
            <stop offset="65%" stopColor="rgba(54,48,40,0.08)" />
            <stop offset="100%" stopColor="rgba(54,48,40,0)" />
          </radialGradient>

          {/* Diffused 4500K overhead daylight key wash */}
          <radialGradient id={ids.wash} cx="50%" cy="16%" r="66%">
            <stop offset="0%" stopColor="rgba(255,252,245,0.92)" />
            <stop offset="60%" stopColor="rgba(253,251,247,0.28)" />
            <stop offset="100%" stopColor="rgba(248,246,240,0)" />
          </radialGradient>

          {/* Soft studio diagonal reflection sweep */}
          <linearGradient id={ids.sheen} x1="0%" y1="0%" x2="100%" y2="22%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="45%" stopColor="rgba(255,252,244,0.68)" />
            <stop offset="55%" stopColor="rgba(255,252,244,0.68)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {!transparentBg && (
          <>
            <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
            <ellipse cx="180" cy="40" rx="170" ry="96" fill={`url(#${ids.wash})`} />
          </>
        )}

        {children(ids)}
      </svg>
    </div>
  );
}

/** Shared warm chamfered architectural plinth. */
function AtelierDais({ ids }: { ids: PrepStudioIds }) {
  return (
    <g className="c-dais">
      <ellipse cx="180" cy="186" rx="146" ry="18" fill={`url(#${ids.ao})`} />
      <polygon points="34,166 180,144 326,166 180,192" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} stroke="#D8D2C6" strokeWidth="0.9" />
      <polygon points="34,166 180,192 180,200 34,174" fill={`url(#${ids.stoneSide})`} />
      <polygon points="326,166 180,192 180,200 326,174" fill="#CFC8BC" />
      <line x1="68" y1="165" x2="180" y2="182" stroke="#E5E0D6" strokeWidth="0.7" />
      <line x1="292" y1="165" x2="180" y2="182" stroke="#FFFFFF" strokeWidth="0.7" opacity="0.65" />
    </g>
  );
}

/**
 * 04 — Selection Confirmation & Acceptance Letter (5.0s)
 * Warm-linen envelope opens, RRGI TECHEXPO cream acceptance letter emerges,
 * embossed champagne-gold seal presses down with a restrained green confirmation ring.
 */
export function SelectionConfirmationAnimation() {
  return (
    <PreparationStudioStage
      stageClass="c01-conf"
      ariaLabel="Illustrative acceptance letter sliding from an institutional envelope with embossed verification seal"
    >
      {(ids) => (
        <>
          <AtelierDais ids={ids} />

          {/* Incoming notification pulse */}
          <path d="M22 114h62" stroke="#E88A24" strokeWidth="1.6" strokeDasharray="3.5 3" pathLength={100} className="c01-incoming" />
          <circle cx="82" cy="114" r="3.2" fill="#E88A24" className="c01-notify-dot" />

          {/* Contact shadow beneath envelope */}
          <ellipse cx="180" cy="172" rx="90" ry="15" fill={`url(#${ids.ao})`} className="c01-shadow" />

          {/* Envelope + Acceptance Letter assembly */}
          <g className="c01-assembly" style={{ transformOrigin: '180px 132px' }}>
            {/* Envelope interior lining */}
            <rect x="96" y="86" width="168" height="84" rx="2" fill="#DCD4C5" stroke="#B8B0A0" strokeWidth="1.2" />
            <polygon points="96,86 180,128 264,86" fill="#CFC6B5" />

            {/* Hinged top envelope flap */}
            <g className="c01-flap" style={{ transformOrigin: '180px 86px' }}>
              <polygon
                points="96,86 180,132 264,86"
                fill={`url(#${ids.paper})`}
                filter={`url(#${ids.grain})`}
                stroke="#B8B0A0"
                strokeWidth="1.2"
              />
            </g>

            {/* Sliding cream acceptance letter (zero fabricated names/dates/signatures) */}
            <g className="c01-letter">
              <rect x="117" y="39" width="128" height="118" rx="2" fill="#CFC8B8" />
              <rect
                x="114"
                y="34"
                width="128"
                height="118"
                rx="2"
                fill={`url(#${ids.paper})`}
                filter={`url(#${ids.grain})`}
                stroke="#C5BEB0"
                strokeWidth="1.2"
              />
              {/* Institutional charcoal & champagne-gold masthead */}
              <path d="M114 36a2 2 0 0 1 2-2h124a2 2 0 0 1 2 2v19H114Z" fill="#252525" />
              <line x1="114" y1="55" x2="242" y2="55" stroke="#C5A05A" strokeWidth="1.8" />
              <text x="125" y="47" fontSize="7.4" fontFamily="monospace" fontWeight="700" fill="#FDFBF7" letterSpacing="1">
                RRGI TECHEXPO
              </text>
              <rect x="226" y="41" width="7" height="7" rx="0.8" fill="#E88A24" />

              {/* Abstract editorial letter lines */}
              <rect x="127" y="65" width="72" height="5" rx="0.8" fill="#252525" className="c01-text" />
              <line x1="127" y1="76" x2="165" y2="76" stroke="#B3262D" strokeWidth="1.6" className="c01-text" />
              <rect x="127" y="85" width="98" height="2.8" rx="0.5" fill="#8C867C" className="c01-text" />
              <rect x="127" y="93" width="92" height="2.8" rx="0.5" fill="#A6A096" className="c01-text" />
              <rect x="127" y="101" width="76" height="2.8" rx="0.5" fill="#BDB6AA" className="c01-text" />

              {/* Restrained green confirmation indicator */}
              <rect x="127" y="114" width="49" height="11" rx="1.5" fill="rgba(37,135,90,0.1)" stroke="#25875A" strokeWidth="1" className="c01-status-bar" />
              <rect x="134" y="118.2" width="27" height="2.6" rx="0.5" fill="#25875A" className="c01-status-bar" />

              {/* Clipped diagonal daylight specular sweep */}
              <clipPath id={ids.clipA}>
                <rect x="114" y="34" width="128" height="118" rx="2" />
              </clipPath>
              <g clipPath={`url(#${ids.clipA})`}>
                <rect x="114" y="34" width="128" height="118" fill={`url(#${ids.sheen})`} className="c01-sheen" />
              </g>
            </g>

            {/* Front linen envelope pocket folds */}
            <polygon points="96,86 180,132 96,170" fill="#F2EDE2" stroke="#BDB5A6" strokeWidth="1.1" />
            <polygon points="264,86 180,132 264,170" fill="#ECE6D9" stroke="#BDB5A6" strokeWidth="1.1" />
            <polygon points="96,170 180,126 264,170" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} stroke="#B8B0A0" strokeWidth="1.2" />

            {/* Embossed champagne-gold verification seal + green confirmation ring */}
            <g className="c01-seal" style={{ transformOrigin: '214px 118px' }}>
              <circle
                cx="214"
                cy="118"
                r="20"
                fill="none"
                stroke="#25875A"
                strokeWidth="2.4"
                pathLength={100}
                strokeDasharray="100"
                className="c01-seal-ring"
                style={{ transformOrigin: '214px 118px', transform: 'rotate(-90deg)' }}
              />
              <circle cx="214" cy="118" r="14.5" fill={`url(#${ids.gold})`} stroke="#947432" strokeWidth="1" />
              <circle cx="214" cy="118" r="10.8" fill="none" stroke="rgba(255,252,240,0.68)" strokeWidth="0.9" strokeDasharray="2 1.8" />
              <path d="M209 118.2 l3.6 3.6 7-7.4" fill="none" stroke="#FDFBF7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>

          {/* Subtle outgoing directional signal toward Project Preparation */}
          <line x1="268" y1="126" x2="328" y2="126" stroke="#E88A24" strokeWidth="1.8" pathLength={100} strokeDasharray="100" className="c01-out-signal" />
          <polygon points="324,121.5 333,126 324,130.5" fill="#E88A24" className="c01-out-arrow" />
        </>
      )}
    </PreparationStudioStage>
  );
}

/**
 * 05 — Project & Prototype Development (7.0s)
 * Warm-stone drafting sheet -> extruded technical wireframe -> exploded brushed-silver,
 * champagne-gold, charcoal & green-PCB prototype assembly -> meshing gears + live pulse.
 */
export function ProjectPreparationAnimation() {
  return (
    <PreparationStudioStage
      stageClass="c02-proto"
      ariaLabel="Illustrative engineering blueprint rising into wireframe and assembling into an active mechanical and electronic prototype"
    >
      {(ids) => (
        <>
          <AtelierDais ids={ids} />

          {/* Wide soft diffused overhead illumination (zero triangular spotlight) */}
          <ellipse cx="180" cy="108" rx="116" ry="74" fill={`url(#${ids.wash})`} className="c02-spotlight" />

          {/* Contact shadow beneath prototype plinth */}
          <ellipse cx="180" cy="170" rx="84" ry="16" fill={`url(#${ids.ao})`} />

          {/* Phase 1: Warm-stone technical drafting sheet */}
          <g className="c02-blueprint">
            <rect x="86" y="54" width="188" height="106" rx="2" fill="rgba(138,128,112,0.06)" stroke="#A8A092" strokeWidth="1" strokeDasharray="4 3" pathLength={100} className="c02-draw" />
            <line x1="86" y1="107" x2="274" y2="107" stroke="#BDB6AA" strokeWidth="0.8" strokeDasharray="2.5 3" />
            <line x1="180" y1="54" x2="180" y2="160" stroke="#BDB6AA" strokeWidth="0.8" strokeDasharray="2.5 3" />
            {/* Dimension marker */}
            <line x1="98" y1="40" x2="262" y2="40" stroke="#968E80" strokeWidth="0.9" pathLength={100} strokeDasharray="100" className="c02-draw" />
            <line x1="98" y1="36" x2="98" y2="44" stroke="#968E80" strokeWidth="0.9" />
            <line x1="262" y1="36" x2="262" y2="44" stroke="#968E80" strokeWidth="0.9" />
          </g>

          {/* Phase 2: Extruded architectural wireframe cube */}
          <g className="c02-wireframe">
            <polygon points="180,58 242,90 242,140 180,170 118,140 118,90" fill="none" stroke="#8C857A" strokeWidth="1.25" pathLength={100} strokeDasharray="100" className="c02-draw-wf" />
            <path d="M118 90 L180 122 L242 90 M180 122 L180 170" fill="none" stroke="#A69F93" strokeWidth="1" strokeDasharray="3 2.5" />
          </g>

          {/* Phase 3–6: Chamfered Charcoal & Warm-Stone Prototype Base Plinth */}
          <g className="c02-base">
            <polygon points="180,136 250,157 180,179 110,157" fill="#32312F" stroke="#252525" strokeWidth="1" />
            <polygon points="110,157 180,179 180,187 110,165" fill="#1F1E1D" />
            <polygon points="250,157 180,179 180,187 250,165" fill="#474542" />
            <line x1="126" y1="157" x2="180" y2="173" stroke="#C5A05A" strokeWidth="1.1" opacity="0.7" />
          </g>

          {/* Left Structural Brushed-Silver Upright */}
          <g className="c02-part c02-part-left">
            <rect x="103" y="99" width="25" height="58" rx="1.5" fill={`url(#${ids.metal})`} stroke="#9E9A94" strokeWidth="1.1" />
            <circle cx="115.5" cy="109" r="2.6" fill={`url(#${ids.gold})`} />
            <circle cx="115.5" cy="147" r="2.6" fill={`url(#${ids.gold})`} />
          </g>

          {/* Center-Left Large Brushed-Silver Spur Gear */}
          <g className="c02-part c02-part-gear-a">
            <g className="c02-gear-cw" style={{ transformOrigin: '155px 118px' }}>
              <circle cx="155" cy="118" r="23" fill="none" stroke={`url(#${ids.steel})`} strokeWidth="6.8" strokeDasharray="7.4 5.4" />
              <circle cx="155" cy="118" r="17" fill={`url(#${ids.metal})`} stroke="#8E9295" strokeWidth="1.1" />
              <circle cx="155" cy="118" r="5.8" fill="#252525" stroke="#FDFBF7" strokeWidth="1.1" />
            </g>
          </g>

          {/* Center-Right Meshing Champagne-Gold / Orange Pinion Gear */}
          <g className="c02-part c02-part-gear-b">
            <g className="c02-gear-ccw" style={{ transformOrigin: '190px 107px' }}>
              <circle cx="190" cy="107" r="14.2" fill="none" stroke="#E88A24" strokeWidth="5.2" strokeDasharray="5.2 3.9" />
              <circle cx="190" cy="107" r="10.8" fill={`url(#${ids.gold})`} stroke="#947432" strokeWidth="1" />
              <circle cx="190" cy="107" r="3.4" fill="#252525" />
            </g>
          </g>

          {/* Right Natural Fiberglass-Green Electronic PCB Module */}
          <g className="c02-part c02-part-pcb">
            <rect x="207" y="95" width="50" height="62" rx="2" fill={`url(#${ids.pcb})`} stroke="#45563E" strokeWidth="1.2" />
            {/* Gold / copper conductive pathways */}
            <path d="M216 106h18v16h14M216 143h16v-12h16" fill="none" stroke="#EAD292" strokeWidth="1.35" opacity="0.88" />
            {/* Central brushed-silver IC package */}
            <rect x="224" y="115" width="16" height="16" rx="1" fill={`url(#${ids.metal})`} stroke="#45563E" strokeWidth="0.9" />
            {/* Animated electrical signal dot */}
            <circle cx="216" cy="106" r="2.6" fill="#E88A24" className="c02-signal-dot" />
            {/* Active status LED */}
            <circle cx="246" cy="104" r="3.4" fill="#8BF0B1" stroke="#25875A" strokeWidth="0.9" className="c02-led" />
          </g>

          {/* Top Brushed Stainless Structural Crossbar */}
          <g className="c02-part c02-part-top">
            <rect x="103" y="81" width="154" height="10.5" rx="1.5" fill={`url(#${ids.steel})`} stroke="#8E9295" strokeWidth="1.1" />
            <circle cx="114" cy="86.2" r="2.1" fill={`url(#${ids.gold})`} />
            <circle cx="246" cy="86.2" r="2.1" fill={`url(#${ids.gold})`} />
          </g>

          {/* Completion status seal */}
          <g className="c02-ready" style={{ transformOrigin: '272px 66px' }}>
            <circle cx="272" cy="66" r="9" fill="#25875A" stroke="#FDFBF7" strokeWidth="1.6" />
            <path d="M268 66 l2.7 2.7 5.4-5.6" fill="none" stroke="#FDFBF7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      )}
    </PreparationStudioStage>
  );
}

/**
 * E03 — Preparation Window & Calendar Progression (Panoramic Transition)
 * Bridges Phase 02 into Phase 03 with three harmonious warm-neutral architectural zones.
 * Zero blue tints, zero fabricated dates or countdown values.
 */
export function PreparationWindowTransition() {
  return (
    <div className="c03-wrapper mt-7 rounded-[12px] border border-[#DED9CF] bg-[#FDFBF7] overflow-hidden shadow-[0_1px_2px_rgba(54,48,40,0.04),0_6px_20px_rgba(54,48,40,0.05)]">
      {/* 3-zone warm-neutral header bar (hidden on <640px where vertical stack carries the same labels) */}
      <div className="hidden sm:grid grid-cols-3 border-b border-[#DED9CF] text-center">
        {[
          { id: 'window', label: 'Preparation Window', cls: 'bg-[#F8F6F0] text-[#252525]' },
          { id: 'concept', label: 'From Concept to Creation', cls: 'bg-[#EFEBE3] text-[#69645D] border-x border-[#DED9CF]' },
          { id: 'exhibition', label: 'Exhibition Day', cls: 'bg-[#E5E1D8] text-[#252525]' },
        ].map((item) => (
          <div
            key={item.id}
            className={`px-2 py-2.5 sm:px-4 font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.11em] ${item.cls}`}
          >
            {item.label}
          </div>
        ))}
      </div>

      {/* Desktop / Tablet horizontal panoramic canvas with edge-to-edge 3-zone warmth */}
      <div className="relative hidden sm:block h-[192px] lg:h-[216px] w-full">
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 pointer-events-none">
          <div className="bg-[#F8F6F0]" />
          <div className="bg-[#EFEBE3] border-x border-dashed border-[#D2CCC1]" />
          <div className="bg-[#E5E1D8]" />
        </div>
        <div className="relative z-[1] h-full w-full">
          <PreparationStudioStage
            stageClass="c03-window"
            viewBox="0 0 960 190"
            transparentBg
            ariaLabel="Panoramic transition showing Selection Confirmed leading through an abstract Preparation Window calendar and developing prototype to Exhibition Day"
          >
            {(ids) => (
              <>
                {/* Continuous progression pathway connecting all three zones */}
                <line x1="196" y1="96" x2="770" y2="96" stroke="#C5BEB0" strokeWidth="1.4" strokeDasharray="5 4" />
                <line x1="196" y1="96" x2="770" y2="96" stroke="#E88A24" strokeWidth="2.1" pathLength={100} strokeDasharray="100" className="c03-pathway" />
                <circle cx="196" cy="96" r="3.6" fill="#E88A24" className="c03-dot c03-d1" />
                <circle cx="196" cy="96" r="3.2" fill="#B3262D" className="c03-dot c03-d2" />

                {/* LEFT ZONE: Confirmed Acceptance Linen Envelope */}
                <g className="c03-left-doc">
                  <ellipse cx="144" cy="144" rx="54" ry="11" fill={`url(#${ids.ao})`} />
                  <rect x="98" y="64" width="92" height="62" rx="2" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} stroke="#B8B0A0" strokeWidth="1.3" />
                  <polygon points="98,64 144,98 190,64" fill="#EFE9DC" stroke="#BDB5A6" strokeWidth="1.1" />
                  <circle cx="144" cy="96" r="10.5" fill={`url(#${ids.gold})`} stroke="#947432" strokeWidth="1" />
                  <path d="M140.5 96.2 l2.5 2.5 5-5.2" fill="none" stroke="#FDFBF7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </g>

                {/* CENTER ZONE: Warm-Stone Abstract Bound Calendar */}
                <g className="c03-calendar">
                  <ellipse cx="424" cy="144" rx="44" ry="10" fill={`url(#${ids.ao})`} />
                  <rect x="382" y="54" width="84" height="78" rx="3" fill="#D2CCC1" />
                  <rect x="378" y="50" width="84" height="78" rx="3" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} stroke="#B8B0A0" strokeWidth="1.2" />
                  <path d="M378 53a3 3 0 0 1 3-3h78a3 3 0 0 1 3 3v14h-84Z" fill="#252525" />
                  <line x1="378" y1="67" x2="462" y2="67" stroke="#C5A05A" strokeWidth="1.2" />
                  {/* Brushed-silver binding rings */}
                  {[392, 412, 432, 448].map((rx) => (
                    <rect key={rx} x={rx} y="43" width="4" height="12" rx="1.5" fill={`url(#${ids.metal})`} stroke="#9E9A94" strokeWidth="0.9" />
                  ))}
                  {/* Flipping cream page (zero fabricated dates/numbers!) */}
                  <rect x="382" y="69" width="76" height="54" fill={`url(#${ids.paper})`} stroke="#DCD7CE" strokeWidth="0.8" className="c03-cal-page" style={{ transformOrigin: '420px 67px' }} />
                  {/* Abstract milestone blocks */}
                  {[0, 1, 2].map((r) =>
                    [0, 1, 2, 3].map((c) => (
                      <rect
                        key={`${r}-${c}`}
                        x={390 + c * 16}
                        y={76 + r * 14}
                        width="11"
                        height="9"
                        rx="1"
                        fill={
                          r === 2 && c === 3
                            ? '#E88A24'
                            : r === 0 || (r === 1 && c < 3)
                              ? '#C5BEB0'
                              : '#EAE5DB'
                        }
                        className={`c03-cell c03-cell-${r * 4 + c}`}
                      />
                    )),
                  )}
                </g>

                {/* Wireframe -> Solid Architectural Prototype Cube */}
                <g className="c03-morph-cube" style={{ transformOrigin: '548px 92px' }}>
                  <ellipse cx="548" cy="144" rx="44" ry="10" fill={`url(#${ids.ao})`} />
                  <polygon points="548,54 584,74 584,114 548,134 512,114 512,74" fill="none" stroke="#8C857A" strokeWidth="1.2" strokeDasharray="3 2" className="c03-wf" />
                  <g className="c03-solid">
                    <polygon points="548,54 584,74 548,94 512,74" fill="#E88A24" stroke="#FDFBF7" strokeWidth="1" />
                    <polygon points="512,74 548,94 548,134 512,114" fill="#252525" stroke="#FDFBF7" strokeWidth="1" />
                    <polygon points="584,74 548,94 548,134 584,114" fill="#474542" stroke="#FDFBF7" strokeWidth="1" />
                    <circle cx="548" cy="74" r="7" fill="#FDFBF7" />
                    <circle cx="548" cy="74" r="3" fill="#C5A05A" />
                  </g>
                </g>

                {/* RIGHT ZONE: Warmly Lit Ivory Architectural Exhibition Entrance */}
                <g className="c03-entrance">
                  <line x1="726" y1="154" x2="910" y2="154" stroke="#C5BEB0" strokeWidth="1.2" />
                  <rect x="760" y="42" width="116" height="112" rx="1.5" fill="#FDFBF7" stroke="#CFC9BD" strokeWidth="1.4" />
                  <line x1="760" y1="56" x2="876" y2="56" stroke="#B3262D" strokeWidth="2" />
                  <rect x="768" y="58" width="49" height="95" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="1" className="c03-door-l" />
                  <rect x="819" y="58" width="49" height="95" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="1" className="c03-door-r" />
                  <rect x="802" y="138" width="32" height="14" rx="2" fill="rgba(232,138,36,0.28)" className="c03-hall-glow" />
                </g>

                {/* Central editorial title */}
                <text x="480" y="176" textAnchor="middle" fontSize="11.5" fontFamily="serif" fontStyle="italic" fill="#252525" letterSpacing="0.35">
                  From Concept to Creation.
                </text>
              </>
            )}
          </PreparationStudioStage>
        </div>
      </div>

      {/* Mobile vertical compact progression (<640px, pure warm ivory/stone) */}
      <div className="sm:hidden flex flex-col items-center gap-3 py-5 px-4 bg-[#EFEBE3] text-center">
        <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#252525]">
          Preparation Window
        </span>
        <span aria-hidden="true" className="w-px h-4 bg-[#C5BEB0]" />
        <span className="font-display italic text-[0.95rem] text-[#69645D]">
          From Concept to Creation
        </span>
        <span aria-hidden="true" className="w-px h-4 bg-[#E88A24]" />
        <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#B3262D]">
          Exhibition Day
        </span>
      </div>
    </div>
  );
}
