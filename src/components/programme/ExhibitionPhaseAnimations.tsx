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
  interactive = true,
  children,
}: {
  ariaLabel: string;
  stageClass: string;
  viewBox?: string;
  interactive?: boolean;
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
      role={interactive ? (reduced ? 'img' : 'button') : undefined}
      tabIndex={interactive && !reduced ? 0 : undefined}
      aria-label={interactive ? (reduced ? ariaLabel : `Replay ${ariaLabel}`) : undefined}
      data-entered={hasEntered ? 'true' : 'false'}
      data-inview={inView ? 'true' : 'false'}
      onPointerEnter={interactive ? (event => { if (event.pointerType === 'mouse') replay(); }) : undefined}
      onClick={interactive && !reduced ? replay : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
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
 * Generates an accurate closed SVG involute-style spur gear path centered at (cx, cy).
 * Meshing pairs share module `m`, use center distance `(T1 + T2) * m / 2`, and
 * offset gear 2 by `phaseRad = Math.PI / T2` so teeth interlock cleanly.
 */
function buildGearPath(
  cx: number,
  cy: number,
  teeth: number,
  moduleSize: number,
  phaseRad = 0,
): string {
  const pitchR = (teeth * moduleSize) / 2;
  const outerR = pitchR + moduleSize * 0.85;
  const rootR = Math.max(1.5, pitchR - moduleSize * 1.05);
  const step = (Math.PI * 2) / teeth;
  const pts: string[] = [];

  for (let i = 0; i < teeth; i += 1) {
    const a0 = phaseRad + i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.64;

    const p = (r: number, a: number) =>
      `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;

    pts.push(i === 0 ? `M${p(rootR, a0)}` : `L${p(rootR, a0)}`);
    pts.push(`L${p(rootR, a1)}`);
    pts.push(`L${p(outerR, a2)}`);
    pts.push(`L${p(outerR, a3)}`);
    pts.push(`L${p(rootR, a4)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

const SETUP_GEAR_A = buildGearPath(146, 108, 12, 1.55, 0);
const SETUP_GEAR_B = buildGearPath(161.5, 108, 8, 1.55, Math.PI / 8);
const EXPO_GEAR_A = buildGearPath(112, 114, 12, 1.9, 0);
const EXPO_GEAR_B = buildGearPath(131, 114, 8, 1.9, Math.PI / 8);

/**
 * D01 — Realistic Inauguration & Ribbon Cutting (6.0s)
 * Miniature institutional ivory entrance facade on stone plinth, glass doors with mullions,
 * brushed steel frame, architectural planters, gold-topped stanchions, curved red satin ribbon,
 * precision scissors snipping cleanly with natural fabric drape above the stone plinth & warm interior reveal.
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
            {[86, 134, 180, 226, 274].map((x) => (
              <line key={x} x1={x} y1="170" x2={x + (x - 180) * 0.08} y2="178" stroke="#D1C9BA" strokeWidth="0.8" />
            ))}

            {/* Softly illuminated exhibition interior behind glass doors */}
            <rect x="118" y="72" width="124" height="98" fill="#F2EDE3" />
            <rect x="118" y="72" width="124" height="98" fill={`url(#${ids.warmWash})`} className="d01-interior-glow" />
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
                <line x1="154" y1="72" x2="128" y2="144" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
                <rect x="170" y="114" width="3" height="22" rx="1" fill={`url(#${ids.steel})`} />
              </g>
              <g className="d01-door-r">
                <rect x="181" y="72" width="61" height="98" fill={`url(#${ids.glass})`} stroke="#9FA3A6" strokeWidth="1.2" />
                <line x1="210" y1="72" x2="190" y2="128" stroke="rgba(255,255,255,0.65)" strokeWidth="4" />
                <line x1="226" y1="72" x2="200" y2="144" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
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
            <text x="180" y="50" textAnchor="middle" fontSize="7.4" fontFamily="var(--font-brand, sans-serif)" fontWeight="700" letterSpacing="1.4">
              <tspan fill="#DC2626">RRGI</tspan> <tspan fill="#000000">TECH</tspan><tspan fill="#2563EB">EXPO</tspan>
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
                <circle cx={sx - 1.5} cy="110.5" r="1.2" fill="rgba(255,255,255,0.65)" />
              </g>
            ))}
          </g>

          {/* Curved red satin ceremonial ribbon halves — natural fabric drape tied to stanchions */}
          <g className="d01-ribbon-stretch">
            <g className="d01-ribbon-l" style={{ transformOrigin: '76px 125px' }}>
              <path
                d="M76 121 C108 124, 144 126, 179 124 L177 130.5 C144 132.5, 108 131, 76 128 Z"
                fill={`url(#${ids.ribbon})`}
                filter={`url(#${ids.fabric})`}
                className="d01-ribbon-curve-l"
              />
              <path d="M76 124.5 C108 127.5, 144 129, 178 127.2" fill="none" stroke="rgba(255,232,232,0.48)" strokeWidth="0.9" />
            </g>
            <g className="d01-ribbon-r" style={{ transformOrigin: '284px 125px' }}>
              <path
                d="M181 124 C216 126, 252 124, 284 121 L284 128 C252 131, 216 132.5, 183 130.5 Z"
                fill={`url(#${ids.ribbon})`}
                filter={`url(#${ids.fabric})`}
                className="d01-ribbon-curve-r"
              />
              <path d="M182 127.2 C216 129, 252 127.5, 284 124.5" fill="none" stroke="rgba(255,232,232,0.48)" strokeWidth="0.9" />
            </g>
            {/* Satin collar wraps anchoring ribbons onto both brushed-steel stanchion posts */}
            <rect x="70.8" y="121" width="6.4" height="7" rx="1" fill={`url(#${ids.ribbon})`} />
            <rect x="282.8" y="121" width="6.4" height="7" rx="1" fill={`url(#${ids.ribbon})`} />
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
 * Elevated warm architectural scale-model floor slab with rigid rising modular white/aluminium booths,
 * display tables & miniature backboards, reception desk, clean corridor route & sequential orange allocation indicators.
 */
export function StallAllotmentAnimation() {
  const rowA = [
    { x: 90, y: 82, cls: 'd02-s1', pad: [124, 123] },
    { x: 140, y: 59, cls: 'd02-s2', pad: [174, 100] },
    { x: 190, y: 36, cls: 'd02-s3', pad: [224, 77] },
  ];
  const rowB = [
    { x: 158, y: 125, cls: 'd02-s4', pad: [156, 145] },
    { x: 208, y: 102, cls: 'd02-s5', pad: [206, 122] },
    { x: 258, y: 79, cls: 'd02-s6', pad: [256, 99] },
  ];

  const renderBooth = (
    b: { x: number; y: number; cls: string; pad: number[] },
    ids: StudioDefsIds,
  ) => (
    <g key={b.cls} className={`d02-stall ${b.cls}`}>
      {/* Ground contact shadow */}
      <polygon points={`${b.x},${b.y + 28} ${b.x + 24},${b.y + 18} ${b.x + 48},${b.y + 28} ${b.x + 24},${b.y + 38}`} fill="rgba(54,48,40,0.13)" />
      {/* Left back partition wall */}
      <polygon points={`${b.x},${b.y + 24} ${b.x + 24},${b.y + 14} ${b.x + 24},${b.y - 4} ${b.x},${b.y + 6}`} fill="#FFFFFF" stroke="#D1CCC2" strokeWidth="0.8" />
      {/* Right side partition wall */}
      <polygon points={`${b.x + 24},${b.y + 14} ${b.x + 44},${b.y + 22} ${b.x + 44},${b.y + 4} ${b.x + 24},${b.y - 4}`} fill="#EFEBE3" stroke="#D1CCC2" strokeWidth="0.8" />
      {/* Mini display poster mounted on back partition */}
      <polygon points={`${b.x + 5},${b.y + 17} ${b.x + 17},${b.y + 12} ${b.x + 17},${b.y + 4} ${b.x + 5},${b.y + 9}`} fill="#F5F2EB" stroke="#DED9CF" strokeWidth="0.5" />
      {/* Brushed aluminium top fascia trim */}
      <polygon points={`${b.x},${b.y + 6} ${b.x + 24},${b.y - 4} ${b.x + 44},${b.y + 4} ${b.x + 40},${b.y + 6} ${b.x + 24},${b.y - 1} ${b.x + 4},${b.y + 8}`} fill={`url(#${ids.metal})`} />
      {/* Allocation indicator bar lighting up sequentially */}
      <line x1={b.x + 4} y1={b.y + 7} x2={b.x + 22} y2={b.y} stroke="#DED9CF" strokeWidth="2.2" strokeLinecap="round" className={`d02-fascia ${b.cls}`} />
      {/* Miniature oak display table + small exhibit block */}
      <polygon points={`${b.x + 14},${b.y + 22} ${b.x + 26},${b.y + 17} ${b.x + 34},${b.y + 21} ${b.x + 22},${b.y + 26}`} fill={`url(#${ids.wood})`} />
      <polygon points={`${b.x + 14},${b.y + 22} ${b.x + 22},${b.y + 26} ${b.x + 22},${b.y + 30} ${b.x + 14},${b.y + 26}`} fill="#C4AD8D" />
      <polygon points={`${b.x + 20},${b.y + 20} ${b.x + 25},${b.y + 18} ${b.x + 28},${b.y + 20} ${b.x + 23},${b.y + 22}`} fill="#5D7155" opacity="0.7" />
      {/* Subtle orange floor allocation dot along corridor edge */}
      <circle cx={b.pad[0]} cy={b.pad[1]} r="2" fill="#E88A24" className={`d02-pin ${b.cls}`} />
    </g>
  );

  return (
    <ExhibitionIsoStage
      stageClass="d02-allot"
      ariaLabel="Stall allocation on the exhibition floor"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
          <ellipse cx="186" cy="186" rx="154" ry="22" fill={`url(#${ids.shadow})`} />

          {/* Architectural scale-model floor slab sized cleanly around all 6 booths & greenery */}
          <g className="d02-plan">
            <polygon points="28,130 184,190 342,110 342,120 184,200 28,140" fill={`url(#${ids.stoneSide})`} />
            <polygon points="28,130 216,40 342,110 184,190" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} stroke="#D5CFC3" strokeWidth="1" />
            {/* Central walking corridor aligned to exact slab slope (-0.46) */}
            <polygon points="96,147 246,78 270,89 120,158" fill="#E8E3D9" />
            <path d="M108 152 L258 83" stroke="#C8C1B4" strokeWidth="1" strokeDasharray="4 4" pathLength={100} className="d02-draw-plan" />
            {/* Entrance arrow marker */}
            <polygon points="84,144 98,150 92,155 78,149" fill="#B3262D" opacity="0.85" />
            {/* Registration desk at entrance */}
            <polygon points="62,126 84,116 96,122 74,132" fill={`url(#${ids.wood})`} stroke="#BFA98A" strokeWidth="0.8" />
            <polygon points="62,126 74,132 74,142 62,136" fill="#C4AD8D" />
            <polygon points="74,132 96,122 96,132 74,142" fill="#B49B7B" />
          </g>

          {/* Back row booths (behind central corridor) */}
          {rowA.map((b) => renderBooth(b, ids))}

          {/* Animated allocation corridor route & badge tokens (occluded cleanly behind Row B) */}
          <path d="M108 152 L258 83" fill="none" stroke="#E88A24" strokeWidth="1.75" strokeLinecap="round" pathLength={100} strokeDasharray="100" className="d02-path" />
          <rect x="104" y="149" width="9" height="5.5" rx="1" fill="#FFFFFF" stroke="#E88A24" strokeWidth="1.2" className="d02-pass d02-p1" />
          <rect x="104" y="149" width="9" height="5.5" rx="1" fill="#FFFFFF" stroke="#E88A24" strokeWidth="1.2" className="d02-pass d02-p2" />
          <rect x="104" y="149" width="9" height="5.5" rx="1" fill="#FFFFFF" stroke="#E88A24" strokeWidth="1.2" className="d02-pass d02-p3" />

          {/* Front row booths (properly overlapping tokens on aisle side) */}
          {rowB.map((b) => renderBooth(b, ids))}

          {/* Small decorative architectural greenery positioned cleanly clear of booths */}
          {[
            [136, 162],
            [308, 118],
          ].map(([gx, gy]) => (
            <g key={gx}>
              <ellipse cx={gx} cy={gy} rx="7" ry="3.2" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.7" />
              <circle cx={gx - 2} cy={gy - 6} r="5" fill="#718568" />
              <circle cx={gx + 3} cy={gy - 5} r="4.2" fill="#829678" />
            </g>
          ))}
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D03 — Realistic Project Setup (7.0s)
 * Modular light aluminium & ivory stall cutaway on stone plinth:
 * presentation board, oak display table, hinged flight case opening with interior recess,
 * true interlocking 12:8 toothed gears (3:2 counter-rotation), PCB controller & live monitor trace.
 */
export function ProjectSetupAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d03-setup"
      ariaLabel="Exhibition stall setup"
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
            <rect x="72" y="34" width="7" height="136" fill={`url(#${ids.metal})`} />
            <rect x="281" y="34" width="7" height="136" fill={`url(#${ids.metal})`} />
            <rect x="72" y="30" width="216" height="14" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="72" y="43" width="216" height="2.2" fill="#B3262D" />
            {[75.5, 284.5].map((rx) => (
              <circle key={rx} cx={rx} cy="37" r="1.6" fill="#8C9094" />
            ))}
            <text x="180" y="40" textAnchor="middle" fontSize="6.5" fontFamily="var(--font-display, sans-serif)" fontWeight="700" fill="#69645D" letterSpacing="1.6">
              EXHIBITION STALL
            </text>
          </g>

          {/* Framed project presentation board positioned cleanly above gears */}
          <g className="d03-board">
            <rect x="88" y="51" width="92" height="44" fill="#FFFFFF" stroke="#BFC2C4" strokeWidth="1.4" />
            <rect x="95" y="57" width="42" height="3.5" fill="#242424" />
            <rect x="95" y="63.5" width="76" height="2" fill="#9E988F" />
            <rect x="95" y="68" width="62" height="2" fill="#C4BEB4" />
            <rect x="95" y="73.5" width="35" height="16" fill="#F5F2EB" stroke="#DED9CF" strokeWidth="0.7" />
            <polyline points="98,86 107,80 116,83 127,76" fill="none" stroke="#B3262D" strokeWidth="1.2" />
            <rect x="136" y="73.5" width="35" height="16" fill="#F5F2EB" stroke="#DED9CF" strokeWidth="0.7" />
            <rect x="142" y="83" width="5" height="4.5" fill="#C5A05A" />
            <rect x="150.5" y="79" width="5" height="8.5" fill="#718568" />
            <rect x="159" y="76.5" width="5" height="11" fill="#242424" />
          </g>

          {/* Slim brushed-aluminium wall monitor with live telemetry trace */}
          <g className="d03-monitor">
            <rect x="196" y="62" width="68" height="46" rx="2" fill="#2E2E2E" stroke={`url(#${ids.metal})`} strokeWidth="2" />
            <rect x="200" y="66" width="60" height="38" fill="#F8F6F0" className="d03-screen-on" />
            <g className="d03-screen-trace">
              <rect x="205" y="71" width="26" height="3" fill="#242424" />
              <line x1="205" y1="96" x2="254" y2="96" stroke="#DED9CF" strokeWidth="0.8" />
              <polyline
                points="205,94 217,84 228,90 242,76 254,82"
                fill="none"
                stroke="#E88A24"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                strokeDasharray="100"
                className="d03-live-wave"
              />
            </g>
            <rect x="200" y="66" width="60" height="38" fill={`url(#${ids.glass})`} opacity="0.45" />
          </g>

          {/* Oak & ivory display table */}
          <g className="d03-table">
            <rect x="114" y="138" width="132" height="32" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="110" y="132" width="140" height="7" fill={`url(#${ids.wood})`} stroke="#BFA98A" strokeWidth="0.8" />
            <rect x="114" y="146" width="132" height="2" fill="#DED9CF" />
          </g>

          {/* Realistic hinged equipment flight case with foam interior recess */}
          <g className="d03-crate">
            {/* Case body + dark foam-divided interior cavity */}
            <rect x="64" y="145" width="38" height="25" rx="1.5" fill="#4A4743" stroke="#2E2C29" strokeWidth="0.9" />
            <rect x="66" y="145" width="34" height="7" fill="#292724" />
            <line x1="82" y1="145" x2="82" y2="152" stroke="#474440" strokeWidth="1" />
            {/* Aluminium latches & handle */}
            <rect x="78" y="155" width="10" height="3" rx="0.5" fill="#BFC2C4" />
            <rect x="71" y="146" width="3" height="4" rx="0.4" fill="#BFC2C4" />
            <rect x="92" y="146" width="3" height="4" rx="0.4" fill="#BFC2C4" />
            {/* Hinged lid swinging cleanly back behind rim */}
            <g className="d03-crate-lid" style={{ transformOrigin: '65px 145px' }}>
              <rect x="64" y="141" width="38" height="4.5" rx="1" fill="#63605B" stroke="#3D3A36" strokeWidth="0.7" />
              <rect x="66" y="142" width="34" height="1.5" fill="#8C8882" opacity="0.6" />
            </g>
            {/* Corner hinge pins */}
            <circle cx="66" cy="145" r="1.4" fill="#BFC2C4" />
          </g>

          {/* Assembling Engineering Prototype with TRUE interlocking 12:8 gears */}
          <g className="d03-proto">
            <rect x="132" y="118" width="44" height="14" rx="1" fill={`url(#${ids.metal})`} stroke="#A6AAAC" strokeWidth="0.8" />
            {/* Side bearing pillars */}
            <rect x="143" y="108" width="6" height="10" fill="#767A7D" />
            <rect x="159.5" y="108" width="4" height="10" fill="#767A7D" />
            {/* 12-tooth steel gear (CW 7.2s) */}
            <g className="d03-gear" style={{ transformOrigin: '146px 108px' }}>
              <path d={SETUP_GEAR_A} fill={`url(#${ids.steel})`} stroke="#6B6F72" strokeWidth="0.7" strokeLinejoin="round" />
              <circle cx="146" cy="108" r="3.4" fill="#242424" />
              <circle cx="146" cy="108" r="1.3" fill="#BFC2C4" />
            </g>
            {/* 8-tooth brass gear (CCW 4.8s = exact 3:2 ratio) */}
            <g className="d03-gear-b" style={{ transformOrigin: '161.5px 108px' }}>
              <path d={SETUP_GEAR_B} fill={`url(#${ids.gold})`} stroke="#8C6D2E" strokeWidth="0.65" strokeLinejoin="round" />
              <circle cx="161.5" cy="108" r="2.2" fill="#242424" />
              <circle cx="161.5" cy="108" r="0.9" fill="#E8CE95" />
            </g>
            {/* Embedded PCB controller board */}
            <rect x="190" y="116" width="40" height="16" rx="1" fill="#5E7358" stroke="#475A42" strokeWidth="0.9" />
            <rect x="200" y="120" width="10" height="8" fill="#2E2E2E" />
            <circle cx="222" cy="124" r="2" fill="#E88A24" className="d03-led" />
            {/* Socket connectors for cable termination */}
            <rect x="175" y="123" width="3" height="4" fill="#2E2E2E" />
            <rect x="188" y="123" width="3" height="4" fill="#2E2E2E" />
            <rect x="229" y="122" width="3" height="4" fill="#2E2E2E" />
          </g>

          {/* Cleanly anchored charcoal & orange cables terminating inside real sockets */}
          <path d="M231 124 C248 124, 248 115, 238 108" fill="none" stroke="#3D3B38" strokeWidth="1.6" strokeLinecap="round" pathLength={100} strokeDasharray="100" className="d03-cable" />
          <path d="M177 125 L189 125" fill="none" stroke="#E88A24" strokeWidth="1.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" className="d03-cable" />
        </>
      )}
    </ExhibitionIsoStage>
  );
}

/**
 * D04 — Multidisciplinary Exhibition & Evaluation (8.0s)
 * Elevated light stone exhibition plinth featuring 5 realistic scale-model stations:
 *   1. Renewable Energy (tapered 3-blade wind turbine + nacelle + tilted solar array)
 *   2. Mechanical Engineering (aluminium housing, pillow bearings, TRUE 12:8 meshing gears)
 *   3. Civil Engineering (concrete piers, twin H-pylons, stay cables, gliding miniature vehicle)
 *   4. Robotics & Electronics (6-axis articulated arm with phase-lagged elbow & pickup target)
 *   5. Project Evaluation (oak clipboard + subtle grounded checklist card — zero floating circles)
 */
export function ExhibitionEvaluationAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d04-expo"
      ariaLabel="Project evaluation"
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
            <polygon points="40,148 44,148 43,72 41,72" fill={`url(#${ids.metal})`} stroke="#B2B6B8" strokeWidth="0.6" />
            <rect x="38" y="68" width="9" height="6" rx="2" fill="#ECEAE4" stroke="#BFC2C4" strokeWidth="0.7" />
            <g className="d04-turbine" style={{ transformOrigin: '42px 71px' }}>
              <path d="M42 71 L39.5 34 L43.5 36 Z" fill="#FFFFFF" stroke="#C7C4BC" strokeWidth="0.6" />
              <path d="M42 71 L73 88 L69 93 Z" fill="#FFFFFF" stroke="#C7C4BC" strokeWidth="0.6" />
              <path d="M42 71 L11 88 L15 93 Z" fill="#FFFFFF" stroke="#C7C4BC" strokeWidth="0.6" />
            </g>
            <circle cx="42" cy="71" r="3" fill="#BFC2C4" stroke="#8C9094" strokeWidth="0.7" />
            <line x1="65" y1="148" x2="65" y2="136" stroke="#9EA2A5" strokeWidth="2" />
            <polygon points="52,140 60,124 80,124 72,140" fill="#465C6E" stroke="#C2C5C7" strokeWidth="1" />
            <line x1="66" y1="124" x2="58" y2="140" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
            <line x1="73" y1="124" x2="65" y2="140" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" />
            <line x1="56" y1="132" x2="76" y2="132" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" />
            <circle cx="67" cy="145" r="1.8" fill="#E88A24" className="d04-solar-led" />
          </g>

          {/* STATION 2 — Mechanical Engineering (Housing, Bearings & TRUE 12:8 Meshing Gears) */}
          <g className="d04-mod d04-m2">
            <rect x="92" y="144" width="60" height="24" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="98" y="132" width="48" height="12" fill={`url(#${ids.metal})`} stroke="#AEB2B5" strokeWidth="0.8" />
            <rect x="109" y="116" width="6" height="16" fill="#69645D" />
            <rect x="128.5" y="116" width="5" height="16" fill="#69645D" />
            {/* 12-tooth steel gear (CW 7.2s) */}
            <g className="d04-gear-a" style={{ transformOrigin: '112px 114px' }}>
              <path d={EXPO_GEAR_A} fill={`url(#${ids.steel})`} stroke="#6B6F72" strokeWidth="0.75" strokeLinejoin="round" />
              <circle cx="112" cy="114" r="7.2" fill={`url(#${ids.metal})`} stroke="#8C9094" strokeWidth="0.6" />
              <circle cx="112" cy="114" r="3.2" fill="#242424" />
              <circle cx="112" cy="114" r="1.2" fill="#BFC2C4" />
            </g>
            {/* 8-tooth brass gear (CCW 4.8s = exact 3:2 ratio) */}
            <g className="d04-gear-b" style={{ transformOrigin: '131px 114px' }}>
              <path d={EXPO_GEAR_B} fill={`url(#${ids.gold})`} stroke="#8C6D2E" strokeWidth="0.7" strokeLinejoin="round" />
              <circle cx="131" cy="114" r="4.2" fill="#E8CE95" />
              <circle cx="131" cy="114" r="2.1" fill="#242424" />
            </g>
          </g>

          {/* STATION 3 — Civil Engineering (Cable-Stayed Bridge Model + Gliding Miniature Vehicle) */}
          <g className="d04-mod d04-m3">
            <rect x="160" y="140" width="76" height="28" fill={`url(#${ids.stone})`} stroke="#CFC9BD" strokeWidth="0.9" />
            <rect x="176" y="120" width="8" height="24" fill="#DED9CF" stroke="#C4BEB2" strokeWidth="0.7" />
            <rect x="212" y="120" width="8" height="24" fill="#DED9CF" stroke="#C4BEB2" strokeWidth="0.7" />
            <rect x="178" y="68" width="4" height="54" fill="#EFEBE3" stroke="#C5BEB2" strokeWidth="0.7" />
            <rect x="214" y="68" width="4" height="54" fill="#EFEBE3" stroke="#C5BEB2" strokeWidth="0.7" />
            <line x1="178" y1="84" x2="182" y2="84" stroke="#B3262D" strokeWidth="1.2" />
            <line x1="214" y1="84" x2="218" y2="84" stroke="#B3262D" strokeWidth="1.2" />
            <path d="M180 72 L164 118 M180 80 L170 118 M180 72 L196 118 M216 72 L200 118 M216 80 L208 118 M216 72 L232 118" stroke="#9E988F" strokeWidth="0.75" />
            {/* Miniature traffic gliding steadily across deck */}
            <clipPath id={ids.clipB}>
              <rect x="162" y="106" width="72" height="12" />
            </clipPath>
            <g clipPath={`url(#${ids.clipB})`}>
              <g className="d04-vehicle">
                <rect x="150" y="110.5" width="11" height="3.2" rx="1" fill="#2563EB" />
                <rect x="152.2" y="108.7" width="6" height="2" rx="0.6" fill="#FFFFFF" opacity="0.85" />
                <circle cx="152.5" cy="113.8" r="1.2" fill="#242424" />
                <circle cx="158.5" cy="113.8" r="1.2" fill="#242424" />
              </g>
            </g>
            {/* Road deck */}
            <rect x="162" y="116" width="72" height="5" fill="#7D7870" />
            <line x1="162" y1="115" x2="234" y2="115" stroke="#EFEBE3" strokeWidth="1" />
          </g>

          {/* STATION 4 — Robotics & Electronics (6-Axis Arm with phase-lagged elbow & pickup target) */}
          <g className="d04-mod d04-m4">
            <rect x="244" y="144" width="52" height="24" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="252" y="132" width="18" height="12" rx="1" fill="#4A4743" />
            <rect x="255" y="126" width="12" height="6" fill={`url(#${ids.metal})`} />
            <g className="d04-arm-shoulder" style={{ transformOrigin: '261px 126px' }}>
              <line x1="261" y1="126" x2="271" y2="90" stroke={`url(#${ids.metal})`} strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="261" cy="126" r="4.2" fill="#E88A24" stroke="#242424" strokeWidth="0.8" />
              <g className="d04-arm-elbow" style={{ transformOrigin: '271px 90px' }}>
                <line x1="271" y1="90" x2="291" y2="104" stroke="#E88A24" strokeWidth="4" strokeLinecap="round" />
                <circle cx="271" cy="90" r="3.4" fill="#4A4743" />
                <path d="M291 104 L297 101 M291 104 L296 109" stroke="#242424" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            </g>
            {/* Compact embedded PCB controller & target puck beside base */}
            <rect x="274" y="134" width="18" height="10" fill="#5E7358" stroke="#475A42" strokeWidth="0.6" />
            <rect x="278" y="129.5" width="7" height="4.5" rx="0.8" fill="#E88A24" opacity="0.9" />
            <circle cx="288" cy="139" r="1.4" fill="#E88A24" className="d04-pcb-dot" />
          </g>

          {/* STATION 5 — Neutral Evaluation Clipboard */}
          <g className="d04-mod d04-m5">
            <rect x="304" y="142" width="32" height="26" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <rect x="311" y="114" width="18" height="26" rx="1.5" fill={`url(#${ids.wood})`} stroke="#BFA98A" strokeWidth="0.8" />
            <rect x="313" y="118" width="14" height="20" fill="#FFFFFF" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x="315" y={122 + i * 5} width={i === 2 ? 7 : 10} height="1.8" fill="#69645D" opacity="0.65" />
            ))}
          </g>

          {/* Grounded evaluation checklist card rising cleanly above Station 5 */}
          <g className="d04-eval">
            <line x1="320" y1="64" x2="320" y2="112" stroke="#DED9CF" strokeWidth="1" strokeDasharray="2 2" />
            <rect x="274" y="20" width="66" height="44" rx="4" fill="#FFFFFF" stroke="#DED9CF" strokeWidth="1" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M283 ${31 + i * 11} l2 2 4-4`} fill="none" stroke="#718568" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`d04-tick d04-tk${i + 1}`} />
                <rect x="294" y={30 + i * 11} width={36 - i * 6} height="2.4" rx="0.6" fill="#A9A297" />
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
 * table + settings arrive promptly (never an empty table!), curved upholstered chairs,
 * table runner, glazed plates, cutlery, water-filled glasses, folded linen napkins,
 * pendant lamp, and realistic gently-lifted serving dome with soft rising steam.
 */
export function LunchBreakAnimation() {
  return (
    <ExhibitionIsoStage
      stageClass="d05-lunch"
      ariaLabel="Lunch break"
    >
      {(ids) => (
        <>
          <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />

          {/* Soft sculptural pendant light (warm radial glow, zero triangular beam) */}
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
            {/* Left chair */}
            <path d="M78 144 V123 C78 118, 84 116, 94 116 C99 116, 100 119, 100 123 V144 Z" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.9" />
            <rect x="78" y="143" width="28" height="9" rx="2.5" fill="#EFEBE3" stroke="#CFC9BD" strokeWidth="0.8" />
            <line x1="82" y1="152" x2="80" y2="176" stroke="#BFA98A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="100" y1="152" x2="101" y2="176" stroke="#BFA98A" strokeWidth="2.5" strokeLinecap="round" />
            {/* Right chair */}
            <path d="M282 144 V123 C282 118, 276 116, 266 116 C261 116, 260 119, 260 123 V144 Z" fill="#E5E1D8" stroke="#CFC9BD" strokeWidth="0.9" />
            <rect x="254" y="143" width="28" height="9" rx="2.5" fill="#EFEBE3" stroke="#CFC9BD" strokeWidth="0.8" />
            <line x1="260" y1="152" x2="259" y2="176" stroke="#BFA98A" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="278" y1="152" x2="280" y2="176" stroke="#BFA98A" strokeWidth="2.5" strokeLinecap="round" />

            {/* Tapered oak table legs, tabletop & woven linen runner */}
            <line x1="124" y1="142" x2="118" y2="176" stroke="#BFA98A" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="236" y1="142" x2="242" y2="176" stroke="#BFA98A" strokeWidth="3.8" strokeLinecap="round" />
            <rect x="108" y="132" width="144" height="10" rx="2" fill={`url(#${ids.wood})`} stroke="#B89F7E" strokeWidth="0.9" />
            {/* Subtle draped linen runner */}
            <rect x="150" y="132" width="60" height="3" fill="#F8F6F0" />
            <rect x="116" y="135" width="128" height="1" fill="rgba(255,250,240,0.45)" />
          </g>

          {/* Glazed white ceramic plates, flat brushed-steel cutlery, folded linen napkins & water glasses */}
          <g className="d05-settings">
            {/* Left setting */}
            <ellipse cx="132" cy="130.5" rx="14" ry="3.2" fill="#FFFFFF" stroke="#DED9CF" strokeWidth="0.8" />
            <line x1="112" y1="130.5" x2="118" y2="130.5" stroke="#9EA2A5" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M121 128.5 L129 128.5 L130 131 L120 131 Z" fill="#F4EFE6" stroke="#CFC9BD" strokeWidth="0.55" />
            <line x1="121.5" y1="129.8" x2="128.5" y2="129.8" stroke="#B3262D" strokeWidth="0.7" opacity="0.75" />
            <rect x="148" y="114" width="8" height="16" rx="1.2" fill={`url(#${ids.glass})`} stroke="#BFC2C4" strokeWidth="0.8" />
            <rect x="149" y="122" width="6" height="7" fill="rgba(130,175,205,0.28)" />
            {/* Right setting */}
            <ellipse cx="228" cy="130.5" rx="14" ry="3.2" fill="#FFFFFF" stroke="#DED9CF" strokeWidth="0.8" />
            <line x1="242" y1="130.5" x2="248" y2="130.5" stroke="#9EA2A5" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M231 128.5 L239 128.5 L240 131 L230 131 Z" fill="#F4EFE6" stroke="#CFC9BD" strokeWidth="0.55" />
            <line x1="231.5" y1="129.8" x2="238.5" y2="129.8" stroke="#B3262D" strokeWidth="0.7" opacity="0.75" />
            <rect x="204" y="114" width="8" height="16" rx="1.2" fill={`url(#${ids.glass})`} stroke="#BFC2C4" strokeWidth="0.8" />
            <rect x="205" y="122" width="6" height="7" fill="rgba(130,175,205,0.28)" />
          </g>

          {/* Brushed stainless serving platter + plated gourmet dish + collision-free lifted cloche + steam */}
          <g className="d05-dish">
            <rect x="156" y="127" width="48" height="5" rx="1" fill={`url(#${ids.steel})`} />
            {/* Ceramic inner rim & warm gourmet entrée (no face-like dots) */}
            <ellipse cx="180" cy="126.2" rx="17" ry="2.2" fill="#FAF8F4" stroke="#DDD6C9" strokeWidth="0.6" />
            <path d="M166 126 C167 120.5, 193 120.5, 194 126 Z" fill="#E8D8B8" stroke="#CBB692" strokeWidth="0.6" />
            <path d="M172 124.2 C175 119.5, 185 119.5, 188 124.2 Z" fill="#B98552" opacity="0.82" />
            <path d="M178 120.5 Q182 117.8 186 119.8" fill="none" stroke="#627858" strokeWidth="1.2" strokeLinecap="round" />
            <g className="d05-cloche" style={{ transformOrigin: '180px 116px' }}>
              <path d="M158 127a22 21 0 0 1 44 0Z" fill={`url(#${ids.metal})`} stroke="#A6AAAC" strokeWidth="0.8" />
              <circle cx="180" cy="103" r="3.4" fill={`url(#${ids.gold})`} />
              <circle cx="179" cy="102" r="1" fill="rgba(255,255,255,0.75)" />
            </g>
            {/* Subtle atmospheric steam curls */}
            <path d="M171 116c-3-7 3-11 0-18" fill="none" stroke="rgba(140,132,120,0.48)" strokeWidth="1.2" strokeLinecap="round" className="d05-steam d05-st1" />
            <path d="M180 114c-3-7 3-11 0-18" fill="none" stroke="rgba(140,132,120,0.42)" strokeWidth="1.2" strokeLinecap="round" className="d05-steam d05-st2" />
            <path d="M189 116c-3-7 3-11 0-18" fill="none" stroke="rgba(140,132,120,0.48)" strokeWidth="1.2" strokeLinecap="round" className="d05-steam d05-st3" />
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
export function ResultDeclarationAnimation({ interactive = true }: { interactive?: boolean } = {}) {
  return (
    <ExhibitionIsoStage
      stageClass="d06-res"
      ariaLabel="Result declaration"
      interactive={interactive}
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
