import { useId, type ReactNode } from 'react';
import { useStagePlayback } from './useStagePlayback';
import './exhibitionPhase.css';

/**
 * Shared warm-ivory architectural studio wrapper for Physical Exhibition Day (D01–D08).
 * Strict light editorial palette:
 *   Canvas #FDFBF7 · Secondary #EFEBE3 · Architectural #E5E1D8 · Border #DED9CF
 *   Charcoal #242424 · Muted #69645D · Red #B3262D · Orange #E88A24
 *   Silver #BFC2C4 · Gold #C5A05A · Greenery #718568
 * Zero dark navy, zero blue tints/shadows, zero grids, zero corner brackets, zero HUD labels.
 */

export interface StudioDefsIds {
  grain: string;
  wood: string;
  fabric: string;
  stone: string;
  stoneSide: string;
  plinth: string;
  metal: string;
  steel: string;
  gold: string;
  ribbon: string;
  glass: string;
  paper: string;
  shadow: string;
  warmWash: string;
  sheen: string;
  clipA: string;
  clipB: string;
}

export function ExhibitionIsoStage({
  ariaLabel,
  stageClass,
  viewBox = '0 0 360 225',
  children,
}: {
  ariaLabel: string;
  stageClass: string;
  viewBox?: string;
  children: (ids: StudioDefsIds) => ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const { ref, reduced, hasEntered, inView, playSeed, replay, onKeyDown } = useStagePlayback(0.2);

  const ids: StudioDefsIds = {
    grain: `l-grain-${uid}`,
    wood: `l-wood-${uid}`,
    fabric: `l-fabric-${uid}`,
    stone: `l-stone-${uid}`,
    stoneSide: `l-stoneside-${uid}`,
    plinth: `l-plinth-${uid}`,
    metal: `l-metal-${uid}`,
    steel: `l-steel-${uid}`,
    gold: `l-gold-${uid}`,
    ribbon: `l-ribbon-${uid}`,
    glass: `l-glass-${uid}`,
    paper: `l-paper-${uid}`,
    shadow: `l-shadow-${uid}`,
    warmWash: `l-wash-${uid}`,
    sheen: `l-sheen-${uid}`,
    clipA: `l-clipa-${uid}`,
    clipB: `l-clipb-${uid}`,
  };

  return (
    <div
      ref={ref}
      role={reduced ? 'img' : 'button'}
      tabIndex={reduced ? undefined : 0}
      aria-label={reduced ? ariaLabel : `Replay ${ariaLabel}`}
      data-entered={hasEntered ? 'true' : 'false'}
      data-inview={inView ? 'true' : 'false'}
      onPointerEnter={event => { if (event.pointerType === 'mouse') replay(); }}
      onClick={reduced ? undefined : replay}
      onKeyDown={onKeyDown}
      className={`d-stage ${stageClass} relative w-full h-full flex items-center justify-center [&[role=button]]:cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-[#E88A24] focus-visible:outline-offset-[-2px]`}
    >
      <svg
        key={playSeed}
        viewBox={viewBox}
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          {/* Matte concrete / paper micro-grain */}
          <filter id={ids.grain} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
            <feComponentTransfer in="gray" result="soft">
              <feFuncA type="linear" slope="0.04" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="soft" mode="multiply" />
          </filter>

          {/* Subtle satin / linen fabric weave */}
          <filter id={ids.fabric} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.18 1.25" numOctaves="2" seed="4" result="w" />
            <feColorMatrix type="saturate" values="0" in="w" result="g" />
            <feComponentTransfer in="g" result="s">
              <feFuncA type="linear" slope="0.055" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="s" mode="multiply" />
          </filter>

          {/* Natural light oak wood grain */}
          <linearGradient id={ids.wood} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D8C2A2" />
            <stop offset="28%" stopColor="#CEB491" />
            <stop offset="56%" stopColor="#DEC9AA" />
            <stop offset="82%" stopColor="#C8AE8A" />
            <stop offset="100%" stopColor="#D5BEA0" />
          </linearGradient>

          {/* Architectural warm stone top */}
          <linearGradient id={ids.stone} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5F1E9" />
            <stop offset="55%" stopColor="#ECE7DC" />
            <stop offset="100%" stopColor="#E1DBD0" />
          </linearGradient>

          {/* Stone plinth bevelled side */}
          <linearGradient id={ids.stoneSide} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D9D2C6" />
            <stop offset="100%" stopColor="#C5BEB0" />
          </linearGradient>

          {/* Secondary architectural wall */}
          <linearGradient id={ids.plinth} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF7F1" />
            <stop offset="100%" stopColor="#E6E1D7" />
          </linearGradient>

          {/* Brushed aluminium / silver */}
          <linearGradient id={ids.metal} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EAECEE" />
            <stop offset="34%" stopColor="#C2C5C7" />
            <stop offset="58%" stopColor="#F2F3F4" />
            <stop offset="85%" stopColor="#A8ACAF" />
            <stop offset="100%" stopColor="#D6D9DB" />
          </linearGradient>

          {/* Polished stainless steel */}
          <linearGradient id={ids.steel} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F7F8F8" />
            <stop offset="40%" stopColor="#B8BCBF" />
            <stop offset="72%" stopColor="#E3E5E7" />
            <stop offset="100%" stopColor="#7C8083" />
          </linearGradient>

          {/* Restrained ceremonial gold */}
          <linearGradient id={ids.gold} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E7CE92" />
            <stop offset="35%" stopColor="#C5A05A" />
            <stop offset="62%" stopColor="#DEC27F" />
            <stop offset="100%" stopColor="#9A7A3A" />
          </linearGradient>

          {/* Satin institutional red ribbon */}
          <linearGradient id={ids.ribbon} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#CA3D44" />
            <stop offset="48%" stopColor="#B3262D" />
            <stop offset="100%" stopColor="#851A20" />
          </linearGradient>

          {/* Clear studio architectural glass */}
          <linearGradient id={ids.glass} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
            <stop offset="42%" stopColor="rgba(232,229,221,0.28)" />
            <stop offset="70%" stopColor="rgba(255,255,255,0.52)" />
            <stop offset="100%" stopColor="rgba(218,214,205,0.34)" />
          </linearGradient>

          {/* Warm ivory matte paper / ceramic */}
          <linearGradient id={ids.paper} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFEBE3" />
          </linearGradient>

          {/* Warm neutral contact shadow (zero blue tint!) */}
          <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(54,48,40,0.24)" />
            <stop offset="58%" stopColor="rgba(54,48,40,0.09)" />
            <stop offset="100%" stopColor="rgba(54,48,40,0)" />
          </radialGradient>

          {/* Soft diffused studio ceiling wash */}
          <radialGradient id={ids.warmWash} cx="50%" cy="20%" r="65%">
            <stop offset="0%" stopColor="rgba(255,250,240,0.9)" />
            <stop offset="100%" stopColor="rgba(253,251,247,0)" />
          </radialGradient>

          {/* Subtle diagonal daylight specular sweep */}
          <linearGradient id={ids.sheen} x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.62)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0.62)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {children(ids)}
      </svg>
    </div>
  );
}

/**
 * D01 — Realistic Inauguration & Ribbon Cutting (6.0s)
 * Miniature institutional ivory entrance facade on stone plinth, glass doors with mullions,
 * brushed steel frame, architectural planters, gold-topped stanchions, red satin ribbon,
 * precision scissors snipping cleanly with natural gravity drape & warm interior reveal.
 */
export function InaugurationAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d01-inaug"
      ariaLabel="RRGI TECHEXPO ribbon cutting"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
          <ellipse cx="180" cy="40" rx="170" ry="70" fill={`url(#${ids.warmWash})`} />

          {/* Soft grounded shadow under architectural platform */}
          <ellipse cx="182" cy="196" rx="142" ry="14" fill={`url(#${ids.shadow})`} />

          {/* Natural stone architectural floor plinth */}
          <g className="d01-entrance">
            <rect x="38" y="176" width="284" height="16" fill={`url(#${ids.stoneSide})`} />
            <rect x="34" y="170" width="292" height="8" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />
            <line x1="34" y1="178" x2="326" y2="178" stroke="#C5BEB0" strokeWidth="1" />
            {/* Stone paver joints */}
            {[86, 134, 180, 226, 274].map((x) => (
              <line key={x} x1={x} y1="170" x2={x + (x - 180) * 0.08} y2="178" stroke="#D1C9BA" strokeWidth="0.8" />
            ))}

            {/* Softly illuminated exhibition interior behind glass doors */}
            <rect x="118" y="72" width="124" height="98" fill="#F2EDE3" />
            <rect x="118" y="72" width="124" height="98" fill={`url(#${ids.warmWash})`} className="d01-interior-glow" />
            {/* Interior gallery display panels & tiny bench silhouette */}
            <g className="d01-interior-glow">
              <rect x="132" y="96" width="26" height="44" fill="#FDFBF7" stroke="#DED9CF" strokeWidth="1" />
              <rect x="137" y="103" width="16" height="10" fill="#E5E1D8" />
              <rect x="202" y="96" width="26" height="44" fill="#FDFBF7" stroke="#DED9CF" strokeWidth="1" />
              <rect x="207" y="103" width="16" height="10" fill="#E88A24" opacity="0.55" />
              <rect x="166" y="148" width="28" height="22" fill="#E5E1D8" />
              <rect x="171" y="132" width="18" height="16" fill="#BFC2C4" opacity="0.7" />
            </g>

            {/* Glass sliding doors clipped inside steel portal frame */}
            <clipPath id={ids.clipA}>
              <rect x="118" y="72" width="124" height="98" />
            </clipPath>
            <g clipPath={`url(#${ids.clipA})`}>
              <g className="d01-door-l">
                <rect x="118" y="72" width="61" height="98" fill={`url(#${ids.glass})`} stroke="#9FA3A6" strokeWidth="1.2" />
                <line x1="138" y1="72" x2="118" y2="128" stroke="rgba(255,255,255,0.65)" strokeWidth="4" />
                <rect x="170" y="114" width="3" height="22" rx="1" fill={`url(#${ids.steel})`} />
              </g>
              <g className="d01-door-r">
                <rect x="181" y="72" width="61" height="98" fill={`url(#${ids.glass})`} stroke="#9FA3A6" strokeWidth="1.2" />
                <line x1="210" y1="72" x2="190" y2="128" stroke="rgba(255,255,255,0.65)" strokeWidth="4" />
                <rect x="187" y="114" width="3" height="22" rx="1" fill={`url(#${ids.steel})`} />
              </g>
            </g>

            {/* Brushed stainless-steel structural portal surround */}
            <rect x="114" y="68" width="132" height="4" fill={`url(#${ids.metal})`} />
            <rect x="114" y="72" width="4" height="98" fill={`url(#${ids.metal})`} />
            <rect x="242" y="72" width="4" height="98" fill={`url(#${ids.metal})`} />

            {/* Fluted ivory architectural pillars flanking portal */}
            {[86, 246].map((px) => (
              <g key={px}>
                <rect x={px} y="62" width="28" height="108" fill={`url(#${ids.plinth})`} filter={`url(#${ids.grain})`} stroke="#D5CFC3" strokeWidth="0.9" />
                <line x1={px + 8} y1="68" x2={px + 8} y2="162" stroke="#E0DAD0" strokeWidth="1" />
                <line x1={px + 14} y1="68" x2={px + 14} y2="162" stroke="#E0DAD0" strokeWidth="1" />
                <line x1={px + 20} y1="68" x2={px + 20} y2="162" stroke="#E0DAD0" strokeWidth="1" />
                <rect x={px - 2} y="164" width="32" height="6" fill="#DED9CF" />
                <rect x={px - 2} y="58" width="32" height="5" fill="#E5E1D8" />
              </g>
            ))}

            {/* Institutional cornice lintel & RRGI TECHEXPO plaque */}
            <rect x="78" y="34" width="204" height="26" fill={`url(#${ids.plinth})`} filter={`url(#${ids.grain})`} stroke="#D5CFC3" strokeWidth="1" />
            <rect x="74" y="30" width="212" height="5" fill="#DED9CF" />
            <rect x="112" y="39" width="136" height="16" fill="#FDFBF7" stroke="#C5A05A" strokeWidth="0.9" />
            <text x="180" y="50" textAnchor="middle" fontSize="8.2" fontFamily="var(--font-display, sans-serif)" fontWeight="700" fill="#242424" letterSpacing="1.8">
              RRGI TECHEXPO
            </text>
            <rect x="78" y="59" width="204" height="2" fill="#B3262D" />

            {/* Two architectural stone planters with layered natural greenery */}
            {[46, 286].map((tx) => (
              <g key={tx}>
                <rect x={tx + 2} y="144" width="24" height="26" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.9" />
                <rect x={tx} y="142" width="28" height="4" fill="#DED9CF" />
                <ellipse cx={tx + 14} cy="134" rx="12" ry="9" fill="#5D7155" />
                <ellipse cx={tx + 9} cy="129" rx="8" ry="8" fill="#718568" />
                <ellipse cx={tx + 19} cy="130" rx="7.5" ry="7" fill="#829678" />
                <ellipse cx={tx + 14} cy="123" rx="6" ry="6" fill="#8CA082" />
              </g>
            ))}
          </g>

          {/* Twin brushed-steel ceremonial stanchion posts with gold finials */}
          <g className="d01-posts">
            {[74, 286].map((sx) => (
              <g key={sx}>
                <ellipse cx={sx} cy="175" rx="12" ry="3.2" fill={`url(#${ids.shadow})`} />
                <rect x={sx - 9} y="169" width="18" height="5" rx="2" fill={`url(#${ids.steel})`} />
                <rect x={sx - 2.6} y="114" width="5.2" height="56" fill={`url(#${ids.metal})`} />
                <circle cx={sx} cy="112" r="5" fill={`url(#${ids.gold})`} />
              </g>
            ))}
          </g>

          {/* Red satin ceremonial ribbon with gentle natural curve & gravity drop */}
          <g className="d01-ribbon-stretch">
            <g className="d01-ribbon-l" style={{ transformOrigin: '74px 124px' }}>
              <path d="M74 120 Q128 124, 180 121 L178 130 Q128 133, 74 129 Z" fill={`url(#${ids.ribbon})`} filter={`url(#${ids.fabric})`} />
              <path d="M74 124 Q128 128, 179 125" fill="none" stroke="rgba(255,232,232,0.45)" strokeWidth="0.9" />
            </g>
            <g className="d01-ribbon-r" style={{ transformOrigin: '286px 124px' }}>
              <path d="M180 121 Q232 124, 286 120 L286 129 Q232 133, 182 130 Z" fill={`url(#${ids.ribbon})`} filter={`url(#${ids.fabric})`} />
              <path d="M181 125 Q232 128, 286 124" fill="none" stroke="rgba(255,232,232,0.45)" strokeWidth="0.9" />
            </g>
          </g>

          {/* Precision steel & gold ceremonial scissors intersecting exact cut point (180, 125) */}
          <g className="d01-scissors" style={{ transformOrigin: '180px 125px' }}>
            <g className="d01-blade-t" style={{ transformOrigin: '180px 125px' }}>
              <path d="M178 125 L212 115 L214 119.5 L180 126 Z" fill={`url(#${ids.steel})`} stroke="#7E8285" strokeWidth="0.6" />
              <line x1="180" y1="125" x2="152" y2="112" stroke={`url(#${ids.gold})`} strokeWidth="2.6" />
              <circle cx="146" cy="109.5" r="6.5" fill="none" stroke={`url(#${ids.gold})`} strokeWidth="2.4" />
            </g>
            <g className="d01-blade-b" style={{ transformOrigin: '180px 125px' }}>
              <path d="M178 125 L212 135 L214 130.5 L180 124 Z" fill={`url(#${ids.metal})`} stroke="#7E8285" strokeWidth="0.6" />
              <line x1="180" y1="125" x2="152" y2="138" stroke={`url(#${ids.gold})`} strokeWidth="2.6" />
              <circle cx="146" cy="140.5" r="6.5" fill="none" stroke={`url(#${ids.gold})`} strokeWidth="2.4" />
            </g>
            <circle cx="180" cy="125" r="2.8" fill={`url(#${ids.steel})`} stroke="#5C5F62" strokeWidth="0.8" />
          </g>
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D02 — Realistic Stall Allotment (6.0s)
 * Elevated warm architectural scale-model floor slab with real modular white/aluminium booths,
 * display tables, reception desk, walking corridors, potted greenery & sequential orange allocation indicators.
 */
export function StallAllotmentAnimation() {
  const booths = [
    { x: 96, y: 78, cls: 'd02-s1' },
    { x: 146, y: 58, cls: 'd02-s2' },
    { x: 196, y: 38, cls: 'd02-s3' },
    { x: 158, y: 122, cls: 'd02-s4' },
    { x: 208, y: 102, cls: 'd02-s5' },
    { x: 258, y: 82, cls: 'd02-s6' },
  ];

  return (
    <ExhibitionIsoStage
      stageClass="d02-allot"
      ariaLabel="Miniature ivory architectural exhibition floor plan raising modular white and aluminium booths with display tables and participant pass markers moving along corridors"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
          <ellipse cx="182" cy="186" rx="146" ry="20" fill={`url(#${ids.shadow})`} />

          {/* Architectural scale-model floor slab with edge thickness */}
          <g className="d02-plan">
            <polygon points="36,128 184,188 330,118 330,128 184,198 36,138" fill={`url(#${ids.stoneSide})`} />
            <polygon points="36,128 184,60 330,118 184,188" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} stroke="#D5CFC3" strokeWidth="1" />
            {/* Central walking corridor & restrained floor lane markings */}
            <polygon points="94,152 246,84 268,94 116,162" fill="#E8E3D9" />
            <path d="M108 156 L256 89" stroke="#C8C1B4" strokeWidth="1" strokeDasharray="4 4" pathLength={100} className="d02-draw-plan" />
            {/* Entrance arrow marker */}
            <polygon points="84,144 98,150 92,155 78,149" fill="#B3262D" opacity="0.85" />
            {/* Registration desk at entrance */}
            <polygon points="62,126 84,116 96,122 74,132" fill={`url(#${ids.wood})`} stroke="#BFA98A" strokeWidth="0.8" />
            <polygon points="62,126 74,132 74,142 62,136" fill="#C4AD8D" />
            <polygon points="74,132 96,122 96,132 74,142" fill="#B49B7B" />
          </g>

          {/* Animated allocation corridor route */}
          <path d="M108 156 L160 132 L212 108 L260 88" fill="none" stroke="#E88A24" strokeWidth="1.6" pathLength={100} strokeDasharray="100" className="d02-path" />

          {/* 6 Realistic Modular Exhibition Booths (white partitions + aluminium frame + table) */}
          {booths.map((b) => (
            <g key={b.cls} className={`d02-stall ${b.cls}`} style={{ transformOrigin: `${b.x + 22}px ${b.y + 32}px` }}>
              {/* Ground contact shadow */}
              <polygon points={`${b.x},${b.y + 28} ${b.x + 24},${b.y + 18} ${b.x + 48},${b.y + 28} ${b.x + 24},${b.y + 38}`} fill="rgba(54,48,40,0.12)" />
              {/* Left back partition wall */}
              <polygon points={`${b.x},${b.y + 24} ${b.x + 24},${b.y + 14} ${b.x + 24},${b.y - 4} ${b.x},${b.y + 6}`} fill="#FFFFFF" stroke="#D1CCC2" strokeWidth="0.8" />
              {/* Right side partition wall */}
              <polygon points={`${b.x + 24},${b.y + 14} ${b.x + 44},${b.y + 22} ${b.x + 44},${b.y + 4} ${b.x + 24},${b.y - 4}`} fill="#EFEBE3" stroke="#D1CCC2" strokeWidth="0.8" />
              {/* Brushed aluminium top fascia trim */}
              <polygon points={`${b.x},${b.y + 6} ${b.x + 24},${b.y - 4} ${b.x + 44},${b.y + 4} ${b.x + 40},${b.y + 6} ${b.x + 24},${b.y - 1} ${b.x + 4},${b.y + 8}`} fill={`url(#${ids.metal})`} />
              {/* Allocation indicator bar lighting up sequentially */}
              <line x1={b.x + 4} y1={b.y + 7} x2={b.x + 22} y2={b.y} stroke="#DED9CF" strokeWidth="2.2" className={`d02-fascia ${b.cls}`} />
              {/* Miniature oak display table inside booth */}
              <polygon points={`${b.x + 14},${b.y + 22} ${b.x + 26},${b.y + 17} ${b.x + 34},${b.y + 21} ${b.x + 22},${b.y + 26}`} fill={`url(#${ids.wood})`} />
              <polygon points={`${b.x + 14},${b.y + 22} ${b.x + 22},${b.y + 26} ${b.x + 22},${b.y + 30} ${b.x + 14},${b.y + 26}`} fill="#C4AD8D" />
            </g>
          ))}

          {/* Small decorative architectural greenery */}
          {[
            [132, 166],
            [292, 114],
          ].map(([gx, gy]) => (
            <g key={gx}>
              <ellipse cx={gx} cy={gy} rx="7" ry="3.2" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.7" />
              <circle cx={gx - 2} cy={gy - 6} r="5" fill="#718568" />
              <circle cx={gx + 3} cy={gy - 5} r="4.2" fill="#829678" />
            </g>
          ))}

          {/* Small ivory/orange participant pass markers travelling corridor */}
          <rect x="104" y="152" width="10" height="6" rx="1" fill="#FFFFFF" stroke="#E88A24" strokeWidth="1.2" className="d02-pass d02-p1" />
          <rect x="104" y="152" width="10" height="6" rx="1" fill="#FFFFFF" stroke="#E88A24" strokeWidth="1.2" className="d02-pass d02-p2" />
          <rect x="104" y="152" width="10" height="6" rx="1" fill="#FFFFFF" stroke="#E88A24" strokeWidth="1.2" className="d02-pass d02-p3" />
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D03 — Realistic Project Setup (7.0s)
 * Modular light aluminium & ivory stall cutaway on stone plinth:
 * presentation board, oak display table, open storage case, detailed mechanical/PCB prototype,
 * routed cables connecting cleanly to slim brushed-aluminium monitor.
 */
export function ProjectSetupAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d03-setup"
      ariaLabel="Modular ivory and aluminium exhibition stall assembling a presentation board, oak display table, equipment case, engineering prototype, cables, and active monitor"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
          <ellipse cx="180" cy="48" rx="160" ry="72" fill={`url(#${ids.warmWash})`} />

          {/* Grounded shadow */}
          <ellipse cx="182" cy="192" rx="126" ry="14" fill={`url(#${ids.shadow})`} />

          {/* Warm stone floor platform */}
          <g className="d03-platform">
            <rect x="52" y="176" width="256" height="10" fill={`url(#${ids.stoneSide})`} />
            <rect x="48" y="170" width="264" height="7" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />
          </g>

          {/* Back ivory partition wall & brushed aluminium gantry frame */}
          <g className="d03-frame">
            <rect x="76" y="42" width="208" height="128" fill={`url(#${ids.plinth})`} filter={`url(#${ids.grain})`} stroke="#D8D2C6" strokeWidth="1" />
            {/* Modular uprights & cross-beam with corner fasteners */}
            <rect x="72" y="34" width="7" height="136" fill={`url(#${ids.metal})`} />
            <rect x="281" y="34" width="7" height="136" fill={`url(#${ids.metal})`} />
            <rect x="72" y="30" width="216" height="14" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="72" y="43" width="216" height="2.2" fill="#B3262D" />
            {/* Fastener rivets */}
            {[75.5, 284.5].map((rx) => (
              <circle key={rx} cx={rx} cy="37" r="1.6" fill="#8C9094" />
            ))}
            <text x="180" y="40" textAnchor="middle" fontSize="6.5" fontFamily="var(--font-display, sans-serif)" fontWeight="700" fill="#69645D" letterSpacing="1.6">
              EXHIBITION STALL
            </text>
          </g>

          {/* Framed project presentation board (left rear wall) */}
          <g className="d03-board">
            <rect x="96" y="60" width="84" height="58" fill="#FFFFFF" stroke="#BFC2C4" strokeWidth="1.5" />
            <rect x="103" y="67" width="44" height="4" fill="#242424" />
            <rect x="103" y="75" width="70" height="2.4" fill="#9E988F" />
            <rect x="103" y="81" width="60" height="2.4" fill="#C4BEB4" />
            {/* Mini schematic & chart blocks */}
            <rect x="103" y="90" width="32" height="20" fill="#F5F2EB" stroke="#DED9CF" strokeWidth="0.8" />
            <polyline points="106,106 114,98 122,102 132,93" fill="none" stroke="#B3262D" strokeWidth="1.3" />
            <rect x="141" y="90" width="32" height="20" fill="#F5F2EB" stroke="#DED9CF" strokeWidth="0.8" />
            <rect x="146" y="102" width="5" height="6" fill="#C5A05A" />
            <rect x="154" y="97" width="5" height="11" fill="#718568" />
            <rect x="162" y="94" width="5" height="14" fill="#242424" />
          </g>

          {/* Slim brushed-aluminium wall monitor (right rear wall) */}
          <g className="d03-monitor">
            <rect x="196" y="62" width="68" height="46" rx="2" fill="#2E2E2E" stroke={`url(#${ids.metal})`} strokeWidth="2" />
            <rect x="200" y="66" width="60" height="38" fill="#F8F6F0" className="d03-screen-on" />
            <g className="d03-screen-trace">
              <rect x="205" y="71" width="26" height="3" fill="#242424" />
              <polyline points="205,94 217,84 228,90 242,76 254,82" fill="none" stroke="#E88A24" strokeWidth="1.6" />
              <line x1="205" y1="96" x2="254" y2="96" stroke="#DED9CF" strokeWidth="0.8" />
            </g>
            <rect x="200" y="66" width="60" height="38" fill={`url(#${ids.glass})`} opacity="0.45" />
          </g>

          {/* Oak & ivory display table */}
          <g className="d03-table">
            <rect x="114" y="138" width="132" height="32" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="110" y="132" width="140" height="7" fill={`url(#${ids.wood})`} stroke="#BFA98A" strokeWidth="0.8" />
            {/* Front modesty accent strip */}
            <rect x="114" y="146" width="132" height="2" fill="#DED9CF" />
          </g>

          {/* Charcoal equipment storage case opening left of table */}
          <g className="d03-crate">
            <rect x="64" y="144" width="38" height="26" rx="1.5" fill="#4A4743" stroke="#2E2C29" strokeWidth="0.9" />
            <rect x="78" y="153" width="10" height="3" fill="#BFC2C4" />
            <line x1="64" y1="144" x2="102" y2="144" stroke="#6E6B66" strokeWidth="3.5" className="d03-crate-lid" style={{ transformOrigin: '64px 144px' }} />
          </g>

          {/* Assembling Engineering Prototype on oak display table */}
          <g className="d03-proto">
            {/* Machined mechanical base + rotating brass/steel gears */}
            <rect x="132" y="118" width="44" height="14" rx="1" fill={`url(#${ids.metal})`} stroke="#A6AAAC" strokeWidth="0.8" />
            <g className="d03-gear" style={{ transformOrigin: '146px 109px' }}>
              <circle cx="146" cy="109" r="9.5" fill="none" stroke={`url(#${ids.steel})`} strokeWidth="3.6" strokeDasharray="4 3" />
              <circle cx="146" cy="109" r="3" fill="#242424" />
            </g>
            <g className="d03-gear-b" style={{ transformOrigin: '162px 113px' }}>
              <circle cx="162" cy="113" r="6" fill="none" stroke={`url(#${ids.gold})`} strokeWidth="2.8" strokeDasharray="3 2.3" />
              <circle cx="162" cy="113" r="2" fill="#242424" />
            </g>
            {/* Embedded PCB controller board */}
            <rect x="190" y="116" width="40" height="16" rx="1" fill="#5E7358" stroke="#475A42" strokeWidth="0.9" />
            <rect x="200" y="120" width="10" height="8" fill="#2E2E2E" />
            <circle cx="222" cy="124" r="2" fill="#E88A24" className="d03-led" />
          </g>

          {/* Cleanly routed charcoal & orange cables into wall monitor */}
          <path d="M230 124 C248 124, 250 116, 240 108" fill="none" stroke="#3D3B38" strokeWidth="1.6" pathLength={100} strokeDasharray="100" className="d03-cable" />
          <path d="M176 125 C184 125, 185 125, 190 125" fill="none" stroke="#E88A24" strokeWidth="1.5" pathLength={100} strokeDasharray="100" className="d03-cable" />
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D04 — Multidisciplinary Exhibition & Evaluation (8.0s — Most detailed architectural diorama!)
 * Elevated light stone exhibition plinth featuring 5 realistic scale-model stations:
 *   1. Renewable Energy (tapered 3-blade wind turbine + nacelle + tilted solar array)
 *   2. Mechanical Engineering (aluminium housing, shaft, bearings, 3 meshing gears)
 *   3. Civil Engineering (concrete bridge piers, twin H-pylons, slim deck, stay cables)
 *   4. Robotics & Electronics (6-axis articulated silver/charcoal/orange robot arm + PCB)
 *   5. Project Evaluation (oak clipboard + silver tablet with neutral abstract marks)
 */
export function ExhibitionEvaluationAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d04-expo"
      ariaLabel="Detailed miniature architectural exhibition platform with wind turbine, solar array, mechanical gear assembly, cable-stayed bridge, articulated robotic arm, electronics PCB, and neutral evaluation clipboard"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
          <ellipse cx="180" cy="40" rx="170" ry="70" fill={`url(#${ids.warmWash})`} />

          {/* Grounded shadow under wide exhibition plinth */}
          <ellipse cx="182" cy="192" rx="158" ry="13" fill={`url(#${ids.shadow})`} />

          {/* Main architectural stone exhibition slab */}
          <g className="d04-floor">
            <rect x="20" y="176" width="320" height="12" fill={`url(#${ids.stoneSide})`} />
            <rect x="16" y="168" width="328" height="9" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />
            <line x1="16" y1="177" x2="344" y2="177" stroke="#C8C0B2" strokeWidth="1" />
          </g>

          {/* STATION 1 — Renewable Energy (Wind Turbine + Solar Array) */}
          <g className="d04-mod d04-m1">
            <rect x="26" y="148" width="58" height="20" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            {/* Tapered white turbine tower & nacelle */}
            <polygon points="40,148 44,148 43,72 41,72" fill={`url(#${ids.metal})`} stroke="#B2B6B8" strokeWidth="0.6" />
            <rect x="38" y="68" width="9" height="6" rx="2" fill="#ECEAE4" stroke="#BFC2C4" strokeWidth="0.7" />
            <g className="d04-turbine" style={{ transformOrigin: '42px 71px' }}>
              <path d="M42 71 L39.5 34 L43.5 36 Z" fill="#FFFFFF" stroke="#C7C4BC" strokeWidth="0.6" />
              <path d="M42 71 L73 88 L69 93 Z" fill="#FFFFFF" stroke="#C7C4BC" strokeWidth="0.6" />
              <path d="M42 71 L11 88 L15 93 Z" fill="#FFFFFF" stroke="#C7C4BC" strokeWidth="0.6" />
            </g>
            <circle cx="42" cy="71" r="3" fill="#BFC2C4" stroke="#8C9094" strokeWidth="0.7" />
            {/* Tilted solar panel array */}
            <line x1="65" y1="148" x2="65" y2="136" stroke="#9EA2A5" strokeWidth="2" />
            <polygon points="52,140 60,124 80,124 72,140" fill="#465C6E" stroke="#C2C5C7" strokeWidth="1" />
            <line x1="66" y1="124" x2="58" y2="140" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
            <line x1="73" y1="124" x2="65" y2="140" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
            <line x1="56" y1="132" x2="76" y2="132" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" />
            <circle cx="67" cy="145" r="1.8" fill="#E88A24" className="d04-solar-led" />
          </g>

          {/* STATION 2 — Mechanical Engineering (Housing, Bearings & 3 Meshing Gears) */}
          <g className="d04-mod d04-m2">
            <rect x="92" y="144" width="60" height="24" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="98" y="132" width="48" height="12" fill={`url(#${ids.metal})`} stroke="#AEB2B5" strokeWidth="0.8" />
            {/* Pillow block bearings */}
            <rect x="104" y="124" width="6" height="8" fill="#69645D" />
            <rect x="134" y="124" width="6" height="8" fill="#69645D" />
            {/* Meshing gears */}
            <g className="d04-gear-a" style={{ transformOrigin: '112px 112px' }}>
              <circle cx="112" cy="112" r="14" fill="none" stroke={`url(#${ids.steel})`} strokeWidth="4.4" strokeDasharray="5 3.6" />
              <circle cx="112" cy="112" r="10.5" fill={`url(#${ids.metal})`} stroke="#8C9094" strokeWidth="0.7" />
              <circle cx="112" cy="112" r="3.4" fill="#242424" />
            </g>
            <g className="d04-gear-b" style={{ transformOrigin: '132px 118px' }}>
              <circle cx="132" cy="118" r="8.5" fill="none" stroke={`url(#${ids.gold})`} strokeWidth="3.2" strokeDasharray="3.8 2.8" />
              <circle cx="132" cy="118" r="5.8" fill="#E8CE95" />
              <circle cx="132" cy="118" r="2.2" fill="#242424" />
            </g>
          </g>

          {/* STATION 3 — Civil Engineering (Cable-Stayed Bridge Model) */}
          <g className="d04-mod d04-m3">
            <rect x="160" y="140" width="76" height="28" fill={`url(#${ids.stone})`} stroke="#CFC9BD" strokeWidth="0.9" />
            {/* Concrete piers */}
            <rect x="176" y="120" width="8" height="24" fill="#DED9CF" stroke="#C4BEB2" strokeWidth="0.7" />
            <rect x="212" y="120" width="8" height="24" fill="#DED9CF" stroke="#C4BEB2" strokeWidth="0.7" />
            {/* Twin H-pylons */}
            <rect x="178" y="68" width="4" height="54" fill="#EFEBE3" stroke="#C5BEB2" strokeWidth="0.7" />
            <rect x="214" y="68" width="4" height="54" fill="#EFEBE3" stroke="#C5BEB2" strokeWidth="0.7" />
            <line x1="178" y1="84" x2="182" y2="84" stroke="#B3262D" strokeWidth="1.2" />
            <line x1="214" y1="84" x2="218" y2="84" stroke="#B3262D" strokeWidth="1.2" />
            {/* Fine tension stay cables */}
            <path d="M180 72 L164 118 M180 80 L170 118 M180 72 L196 118 M216 72 L200 118 M216 80 L208 118 M216 72 L232 118" stroke="#9E988F" strokeWidth="0.75" />
            {/* Road deck */}
            <rect x="162" y="116" width="72" height="5" fill="#7D7870" />
            <line x1="162" y1="115" x2="234" y2="115" stroke="#EFEBE3" strokeWidth="1" />
          </g>

          {/* STATION 4 — Robotics & Electronics (6-Axis Arm + PCB Module) */}
          <g className="d04-mod d04-m4">
            <rect x="244" y="144" width="52" height="24" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            {/* Weighted robotic base pedestal */}
            <rect x="252" y="132" width="18" height="12" rx="1" fill="#4A4743" />
            <rect x="255" y="126" width="12" height="6" fill={`url(#${ids.metal})`} />
            <g className="d04-arm-shoulder" style={{ transformOrigin: '261px 126px' }}>
              <line x1="261" y1="126" x2="271" y2="90" stroke={`url(#${ids.metal})`} strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="261" cy="126" r="4.2" fill="#E88A24" stroke="#242424" strokeWidth="0.8" />
              <g className="d04-arm-elbow" style={{ transformOrigin: '271px 90px' }}>
                <line x1="271" y1="90" x2="294" y2="102" stroke="#E88A24" strokeWidth="4" strokeLinecap="round" />
                <circle cx="271" cy="90" r="3.4" fill="#4A4743" />
                {/* Mechanical gripper */}
                <path d="M294 102 L300 98 M294 102 L300 107" stroke="#242424" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            </g>
            {/* Compact embedded PCB controller beside base */}
            <rect x="274" y="134" width="18" height="10" fill="#5E7358" stroke="#475A42" strokeWidth="0.6" />
            <circle cx="287" cy="139" r="1.4" fill="#E88A24" className="d04-pcb-dot" />
          </g>

          {/* STATION 5 — Neutral Evaluation Clipboard / Tablet */}
          <g className="d04-mod d04-m5">
            <rect x="304" y="142" width="32" height="26" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            {/* Tiny upright clipboard */}
            <rect x="311" y="114" width="18" height="26" rx="1.5" fill={`url(#${ids.wood})`} stroke="#BFA98A" strokeWidth="0.8" />
            <rect x="313" y="118" width="14" height="20" fill="#FFFFFF" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x="315" y={122 + i * 5} width={i === 2 ? 7 : 10} height="1.8" fill="#69645D" opacity="0.65" />
            ))}
          </g>

          {/* Subtle roving neutral observation ring gliding across stations */}
          <circle cx="52" cy="54" r="5" fill="none" stroke="#B3262D" strokeWidth="1.2" className="d04-observer" />
          {/* Restrained floating neutral checklist card (zero scores/criteria) */}
          <g className="d04-eval">
            <rect x="274" y="20" width="66" height="44" rx="4" fill="#FFFFFF" stroke="#DED9CF" strokeWidth="1" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M283 ${31 + i * 11} l2 2 4-4`} fill="none" stroke="#718568" strokeWidth="1.5" className={`d04-tick d04-tk${i + 1}`} />
                <rect x="294" y={30 + i * 11} width={36 - i * 6} height="2.4" fill="#A9A297" />
              </g>
            ))}
          </g>
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D05 — Premium Lunch Break (6.0s)
 * Serene miniature hospitality interior on warm travertine flooring:
 * natural-oak dining table, curved upholstered beige chairs, glazed white ceramic plates,
 * brushed stainless cutlery, glass tumblers, folded red-trimmed linen napkins, greenery vase,
 * sculptural hanging pendant lamp & lifting serving dome with gentle steam.
 */
export function LunchBreakAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d05-lunch"
      ariaLabel="Warm ivory miniature hospitality dining room with natural oak table, upholstered chairs, ceramic plates, steel cutlery, glass tumblers, greenery vase, pendant lamp, and lifting serving cloche"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />

          {/* Soft sculptural pendant light (warm radial glow, zero triangular beam!) */}
          <g className="d05-glow">
            <ellipse cx="180" cy="64" rx="95" ry="42" fill={`url(#${ids.warmWash})`} />
            <line x1="180" y1="0" x2="180" y2="34" stroke="#BFC2C4" strokeWidth="1.2" />
            <path d="M158 46a22 13 0 0 1 44 0Z" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="1" />
            <ellipse cx="180" cy="46" rx="22" ry="3.2" fill="#FFF8E8" stroke="#E0D8C8" strokeWidth="0.7" />
          </g>

          {/* Grounded shadow on travertine floor */}
          <ellipse cx="180" cy="186" rx="134" ry="12" fill={`url(#${ids.shadow})`} />
          <rect x="30" y="176" width="300" height="10" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />

          {/* Minimal ceramic vase + natural greenery */}
          <g className="d05-plant">
            <rect x="52" y="150" width="18" height="26" rx="4" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.9" />
            <path d="M61 150 C52 134, 48 122, 58 112 C62 126, 64 138, 61 150 Z" fill="#718568" />
            <path d="M61 150 C70 132, 74 122, 64 114 C62 128, 60 138, 61 150 Z" fill="#859A7B" />
          </g>

          {/* Natural-oak dining table & upholstered beige chairs */}
          <g className="d05-table">
            {/* Left & Right upholstered chairs */}
            <rect x="78" y="118" width="22" height="32" rx="4" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.9" />
            <rect x="78" y="144" width="28" height="8" rx="2" fill="#EFEBE3" stroke="#CFC9BD" strokeWidth="0.8" />
            <line x1="82" y1="152" x2="82" y2="176" stroke="#BFA98A" strokeWidth="2.4" />
            <line x1="100" y1="152" x2="100" y2="176" stroke="#BFA98A" strokeWidth="2.4" />

            <rect x="260" y="118" width="22" height="32" rx="4" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.9" />
            <rect x="254" y="144" width="28" height="8" rx="2" fill="#EFEBE3" stroke="#CFC9BD" strokeWidth="0.8" />
            <line x1="260" y1="152" x2="260" y2="176" stroke="#BFA98A" strokeWidth="2.4" />
            <line x1="278" y1="152" x2="278" y2="176" stroke="#BFA98A" strokeWidth="2.4" />

            {/* Tapered wooden table legs & oak tabletop */}
            <line x1="124" y1="142" x2="118" y2="176" stroke="#BFA98A" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="236" y1="142" x2="242" y2="176" stroke="#BFA98A" strokeWidth="3.8" strokeLinecap="round" />
            <rect x="108" y="132" width="144" height="10" rx="2" fill={`url(#${ids.wood})`} stroke="#B89F7E" strokeWidth="0.9" />
            <line x1="116" y1="136" x2="244" y2="136" stroke="rgba(255,250,240,0.4)" strokeWidth="0.9" />
          </g>

          {/* Glazed white ceramic plates, folded linen napkins, cutlery & water glasses */}
          <g className="d05-settings">
            {/* Left setting */}
            <ellipse cx="132" cy="130" rx="14" ry="3.4" fill="#FFFFFF" stroke="#DED9CF" strokeWidth="0.8" />
            <rect x="115" y="128" width="9" height="3.2" rx="0.8" fill="#EFEBE3" stroke="#B3262D" strokeWidth="0.5" />
            <rect x="148" y="114" width="8" height="16" rx="1.2" fill={`url(#${ids.glass})`} stroke="#BFC2C4" strokeWidth="0.8" />
            {/* Right setting */}
            <ellipse cx="228" cy="130" rx="14" ry="3.4" fill="#FFFFFF" stroke="#DED9CF" strokeWidth="0.8" />
            <rect x="236" y="128" width="9" height="3.2" rx="0.8" fill="#EFEBE3" stroke="#B3262D" strokeWidth="0.5" />
            <rect x="204" y="114" width="8" height="16" rx="1.2" fill={`url(#${ids.glass})`} stroke="#BFC2C4" strokeWidth="0.8" />
          </g>

          {/* Brushed stainless serving tray + lifting domed cloche + wispy steam */}
          <g className="d05-dish">
            <rect x="156" y="127" width="48" height="5" rx="1" fill={`url(#${ids.steel})`} />
            <g className="d05-cloche">
              <path d="M158 127a22 21 0 0 1 44 0Z" fill={`url(#${ids.metal})`} stroke="#A6AAAC" strokeWidth="0.8" />
              <circle cx="180" cy="103" r="3.4" fill={`url(#${ids.gold})`} />
            </g>
            {/* Subtle atmospheric steam curls */}
            <path d="M171 114c-3-8 3-12 0-20" fill="none" stroke="rgba(160,152,140,0.48)" strokeWidth="1.2" className="d05-steam d05-st1" />
            <path d="M180 112c-3-8 3-12 0-20" fill="none" stroke="rgba(160,152,140,0.4)" strokeWidth="1.2" className="d05-steam d05-st2" />
            <path d="M189 114c-3-8 3-12 0-20" fill="none" stroke="rgba(160,152,140,0.48)" strokeWidth="1.2" className="d05-steam d05-st3" />
          </g>
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D06 — Elegant Result Declaration (7.0s)
 * Light ivory ceremonial stone platform, brushed-metal announcement display frame,
 * sealed ivory envelope opening with embossed gold seal, formal document gliding into
 * clean charcoal "RESULT DECLARATION" reveal with subtle red accent & daylight sheen.
 * ZERO dark navy panels, ZERO fabricated winners/scores/rankings.
 */
export function ResultDeclarationAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d06-res"
      ariaLabel="Light ivory institutional announcement display revealing RESULT DECLARATION after opening a gold-sealed envelope on a stone podium"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
          <ellipse cx="180" cy="60" rx="150" ry="62" fill={`url(#${ids.warmWash})`} />

          {/* Grounded stone announcement plinth */}
          <g className="d06-podium">
            <ellipse cx="180" cy="190" rx="112" ry="12" fill={`url(#${ids.shadow})`} />
            <rect x="92" y="170" width="176" height="16" fill={`url(#${ids.stoneSide})`} />
            <rect x="86" y="164" width="188" height="7" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />
            {/* Minimal slim brushed-steel stand base */}
            <rect x="174" y="138" width="12" height="26" fill={`url(#${ids.metal})`} />
          </g>

          {/* Formal ivory sealed institutional envelope opening cleanly */}
          <g className="d06-envelope">
            <rect x="112" y="96" width="136" height="62" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} stroke="#D5CFC3" strokeWidth="1.2" />
            <g className="d06-flap" style={{ transformOrigin: '180px 96px' }}>
              <polygon points="112,96 180,130 248,96" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="1" />
            </g>
            {/* Restrained embossed ceremonial gold seal */}
            <circle cx="180" cy="127" r="10.5" fill={`url(#${ids.gold})`} className="d06-seal" />
            <circle cx="180" cy="127" r="7" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="0.9" className="d06-seal" />
          </g>

          {/* Brushed-metal framed warm-ivory announcement display (zero navy!) */}
          <g className="d06-display">
            <rect x="64" y="48" width="232" height="94" rx="4" fill={`url(#${ids.metal})`} stroke="#C5C7C9" strokeWidth="1" />
            <rect x="70" y="54" width="220" height="82" rx="2" fill="#FDFBF7" filter={`url(#${ids.grain})`} stroke="#E5E1D8" strokeWidth="1" />
            {/* Restrained institutional header & hairline rules */}
            <line x1="112" y1="74" x2="248" y2="74" stroke="#DED9CF" strokeWidth="1" />
            <text
              x="180"
              y="99"
              textAnchor="middle"
              fontSize="14.2"
              fontFamily="var(--font-display, sans-serif)"
              fontWeight="700"
              fill="#242424"
              letterSpacing="1.6"
              className="d06-title"
            >
              RESULT DECLARATION
            </text>
            <line x1="142" y1="112" x2="218" y2="112" stroke="#B3262D" strokeWidth="2" />
            {/* Soft clipped daylight reflection sweep */}
            <clipPath id={ids.clipA}>
              <rect x="70" y="54" width="220" height="82" rx="2" />
            </clipPath>
            <g clipPath={`url(#${ids.clipA})`}>
              <rect x="70" y="54" width="220" height="82" fill={`url(#${ids.sheen})`} className="d06-sheen" />
            </g>
          </g>
        </>
      )}
    </ExhibitionIsoStage>
  );
}
