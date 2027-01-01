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

          {/* Main architectural stone exhibition slab with expansion joints & bevel */}
          <g className="d04-floor">
            <rect x="20" y="176" width="320" height="12" fill={`url(#${ids.stoneSide})`} />
            <rect x="16" y="168" width="328" height="9" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />
            <line x1="16" y1="168.5" x2="344" y2="168.5" stroke="rgba(255,255,255,0.78)" strokeWidth="1" />
            <line x1="16" y1="177" x2="344" y2="177" stroke="#C8C0B2" strokeWidth="1" />
            {[88, 156, 240, 300].map((jx) => (
              <line key={jx} x1={jx} y1="169" x2={jx} y2="188" stroke="rgba(120,112,100,0.22)" strokeWidth="0.9" />
            ))}
          </g>

          {/* STATION 1 — Renewable Energy (Wind Turbine + Strut-Mounted Solar Array) */}
          <g className="d04-mod d04-m1">
            <rect x="27" y="167" width="56" height="2" fill="rgba(54,48,40,0.16)" />
            <rect x="26" y="148" width="58" height="20" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <line x1="27" y1="148.6" x2="83" y2="148.6" stroke="rgba(255,255,255,0.8)" strokeWidth="0.8" />
            <text x="55" y="161" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fontWeight="700" fill="#8A8378" letterSpacing="0.8">01</text>
            {/* Turbine base flange & tapered mast */}
            <rect x="37" y="145" width="10" height="3" rx="0.5" fill="#9EA3A6" />
            <polygon points="39.5,145 44.5,145 43.2,72 40.8,72" fill={`url(#${ids.metal})`} stroke="#AEB3B6" strokeWidth="0.55" />
            <rect x="37" y="67.5" width="11" height="7" rx="2.2" fill="#ECEAE4" stroke="#B6BABC" strokeWidth="0.7" />
            <line x1="39" y1="70" x2="45.5" y2="70" stroke="#C5C8CA" strokeWidth="0.6" />
            {/* Aerodynamic 3-blade rotor */}
            <g className="d04-turbine" style={{ transformOrigin: '42px 71px' }}>
              <path d="M42 71 L39.2 35.5 Q41 32 42.6 34.8 L43.4 71 Z" fill="#FFFFFF" stroke="#BFC3C6" strokeWidth="0.55" />
              <path d="M42 71 L73 88 Q74.5 91 71 92.2 L42 72.5 Z" fill="#F4F2ED" stroke="#BFC3C6" strokeWidth="0.55" />
              <path d="M42 71 L11 88 Q9.5 91 13 92.2 L42 72.5 Z" fill="#ECE9E2" stroke="#BFC3C6" strokeWidth="0.55" />
            </g>
            <circle cx="42" cy="71" r="3.4" fill="#E8E6E0" stroke="#8C9094" strokeWidth="0.75" />
            <circle cx="42" cy="71" r="1.4" fill="#FF8500" />
            {/* Grounded solar array with twin struts & glass sheen */}
            <rect x="57" y="145.5" width="18" height="2.5" rx="0.5" fill="#9A9FA2" />
            <line x1="61" y1="146" x2="63" y2="136" stroke="#8D9296" strokeWidth="1.5" />
            <line x1="71" y1="146" x2="70" y2="134" stroke="#8D9296" strokeWidth="1.5" />
            <polygon points="52,140.5 60,124 80.5,124 72.5,140.5" fill="#3B5166" stroke="#CFD4D7" strokeWidth="1.05" strokeLinejoin="round" />
            <line x1="59.5" y1="124" x2="51.5" y2="140.5" stroke="#3B5166" strokeWidth="0.4" />
            <line x1="66.5" y1="124" x2="58.5" y2="140.5" stroke="rgba(255,255,255,0.42)" strokeWidth="0.65" />
            <line x1="73.5" y1="124" x2="65.5" y2="140.5" stroke="rgba(255,255,255,0.42)" strokeWidth="0.65" />
            <line x1="56" y1="132.2" x2="76.5" y2="132.2" stroke="rgba(255,255,255,0.34)" strokeWidth="0.65" />
            <polygon points="54,139.5 61.5,125 65,125 57.5,139.5" fill="rgba(255,255,255,0.16)" />
            <rect x="64" y="142.8" width="6" height="3" rx="0.6" fill="#4A4E52" />
            <circle cx="67" cy="144.3" r="1.2" fill="#E88A24" className="d04-solar-led" />
          </g>

          {/* STATION 2 — Mechanical Engineering (Bolted Housing, Pillow Bearings & TRUE 12:8 Gears) */}
          <g className="d04-mod d04-m2">
            <rect x="93" y="167" width="58" height="2" fill="rgba(54,48,40,0.16)" />
            <rect x="92" y="144" width="60" height="24" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <line x1="93" y1="144.6" x2="151" y2="144.6" stroke="rgba(255,255,255,0.8)" strokeWidth="0.8" />
            <text x="122" y="159" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fontWeight="700" fill="#8A8378" letterSpacing="0.8">02</text>
            {/* Machined aluminium gearbox base with corner bolts & bevel */}
            <rect x="98" y="131.5" width="48" height="12.5" rx="0.8" fill={`url(#${ids.metal})`} stroke="#9EA3A6" strokeWidth="0.8" />
            <line x1="99" y1="132.4" x2="145" y2="132.4" stroke="rgba(255,255,255,0.72)" strokeWidth="0.8" />
            <line x1="99" y1="140.5" x2="145" y2="140.5" stroke="rgba(80,86,90,0.22)" strokeWidth="0.7" />
            {[101.5, 142.5].map((bx) => (
              <circle key={bx} cx={bx} cy="137.5" r="1.2" fill="#7D8286" />
            ))}
            {/* Pillow-block bearing pedestals with flange feet */}
            <rect x="106.5" y="129" width="11" height="2.8" rx="0.5" fill="#5D5953" />
            <rect x="109" y="114" width="6" height="15.5" rx="1" fill="#6F6A63" stroke="#524E48" strokeWidth="0.5" />
            <rect x="126.5" y="129" width="9" height="2.8" rx="0.5" fill="#5D5953" />
            <rect x="128.5" y="114" width="5" height="15.5" rx="1" fill="#6F6A63" stroke="#524E48" strokeWidth="0.5" />
            {/* 12-tooth steel gear (CW 7.2s) */}
            <g className="d04-gear-a" style={{ transformOrigin: '112px 114px' }}>
              <path d={EXPO_GEAR_A} fill={`url(#${ids.steel})`} stroke="#666B6F" strokeWidth="0.75" strokeLinejoin="round" />
              <circle cx="112" cy="114" r="7.2" fill={`url(#${ids.metal})`} stroke="#8C9094" strokeWidth="0.6" />
              <circle cx="112" cy="114" r="3.2" fill="#242424" />
              <circle cx="112" cy="114" r="1.25" fill="#D2D5D7" />
            </g>
            {/* 8-tooth brass gear (CCW 4.8s = exact 3:2 ratio) */}
            <g className="d04-gear-b" style={{ transformOrigin: '131px 114px' }}>
              <path d={EXPO_GEAR_B} fill={`url(#${ids.gold})`} stroke="#8C6D2E" strokeWidth="0.7" strokeLinejoin="round" />
              <circle cx="131" cy="114" r="4.2" fill="#E8CE95" stroke="#B6944E" strokeWidth="0.5" />
              <circle cx="131" cy="114" r="2.1" fill="#242424" />
              <circle cx="131" cy="114" r="0.8" fill="#F2E2BA" />
            </g>
          </g>

          {/* STATION 3 — Civil Engineering (Abutted Cable-Stayed Bridge + Gliding Miniature Vehicle) */}
          <g className="d04-mod d04-m3">
            <rect x="161" y="167" width="74" height="2" fill="rgba(54,48,40,0.16)" />
            <rect x="160" y="140" width="76" height="28" fill={`url(#${ids.stone})`} stroke="#CFC9BD" strokeWidth="0.9" />
            <line x1="161" y1="140.6" x2="235" y2="140.6" stroke="rgba(255,255,255,0.75)" strokeWidth="0.8" />
            <text x="198" y="157" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fontWeight="700" fill="#8A8378" letterSpacing="0.8">03</text>
            {/* Concrete outer abutments anchoring deck ends firmly */}
            <polygon points="160,140 160,116 168,116 168,140" fill="#CFC9BE" stroke="#B7B0A4" strokeWidth="0.6" />
            <polygon points="228,140 228,116 236,116 236,140" fill="#CFC9BE" stroke="#B7B0A4" strokeWidth="0.6" />
            {/* Concrete river piers */}
            <rect x="176" y="120" width="8" height="20.5" fill="#DED9CF" stroke="#BDB6A9" strokeWidth="0.7" />
            <rect x="212" y="120" width="8" height="20.5" fill="#DED9CF" stroke="#BDB6A9" strokeWidth="0.7" />
            {/* Twin H-pylons with crossbeam ties & crimson aircraft caps */}
            <rect x="178" y="67" width="4" height="53" fill="#EFEBE3" stroke="#BEB7AA" strokeWidth="0.65" />
            <rect x="214" y="67" width="4" height="53" fill="#EFEBE3" stroke="#BEB7AA" strokeWidth="0.65" />
            <rect x="177.2" y="66.5" width="5.6" height="2.6" rx="0.4" fill="#B3262D" />
            <rect x="213.2" y="66.5" width="5.6" height="2.6" rx="0.4" fill="#B3262D" />
            <line x1="178" y1="84" x2="182" y2="84" stroke="#B3262D" strokeWidth="1.2" />
            <line x1="214" y1="84" x2="218" y2="84" stroke="#B3262D" strokeWidth="1.2" />
            {/* Fan stay cables */}
            <path d="M180 71 L164 115.5 M180 79 L171 115.5 M180 71 L195 115.5 M216 71 L201 115.5 M216 79 L209 115.5 M216 71 L232 115.5" stroke="#9B9489" strokeWidth="0.72" />
            {/* Miniature traffic gliding steadily across deck */}
            <clipPath id={ids.clipB}>
              <rect x="162" y="106" width="72" height="11" />
            </clipPath>
            <g clipPath={`url(#${ids.clipB})`}>
              <g className="d04-vehicle">
                <rect x="150" y="110.2" width="12" height="3.2" rx="1" fill="#2563EB" />
                <path d="M152 110.4 L153.6 108.2 L158.6 108.2 L160 110.4 Z" fill="#1E40AF" />
                <rect x="153.6" y="108.7" width="4.4" height="1.4" rx="0.3" fill="#E0EEFF" opacity="0.9" />
                <circle cx="152.8" cy="113.8" r="1.25" fill="#1E2530" />
                <circle cx="159.2" cy="113.8" r="1.25" fill="#1E2530" />
              </g>
            </g>
            {/* Steel-girder road deck with crisp parapet & lane stripe */}
            <rect x="160" y="116" width="76" height="5" fill="#6F6A62" />
            <line x1="160" y1="115.2" x2="236" y2="115.2" stroke="#F4F1EB" strokeWidth="1" />
            <line x1="165" y1="118.5" x2="231" y2="118.5" stroke="rgba(255,255,255,0.42)" strokeWidth="0.65" strokeDasharray="3 3" />
          </g>

          {/* STATION 4 — Robotics & Electronics (Cast-Aluminum Arm + Parallel Gripper & PCB) */}
          <g className="d04-mod d04-m4">
            <rect x="245" y="167" width="50" height="2" fill="rgba(54,48,40,0.16)" />
            <rect x="244" y="144" width="52" height="24" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <line x1="245" y1="144.6" x2="295" y2="144.6" stroke="rgba(255,255,255,0.8)" strokeWidth="0.8" />
            <text x="270" y="159" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fontWeight="700" fill="#8A8378" letterSpacing="0.8">04</text>
            {/* Machined rotary pedestal base */}
            <rect x="251" y="133" width="19" height="11" rx="1" fill="#3E3C39" />
            <line x1="252" y1="134.5" x2="269" y2="134.5" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />
            <rect x="254" y="126.5" width="13" height="6.5" rx="0.8" fill={`url(#${ids.metal})`} stroke="#9EA3A6" strokeWidth="0.6" />
            <g className="d04-arm-shoulder" style={{ transformOrigin: '260.5px 126.5px' }}>
              <path d="M257.5 126.5 L268.5 90 L273 91 L263.5 126.5 Z" fill={`url(#${ids.metal})`} stroke="#8F9599" strokeWidth="0.6" strokeLinejoin="round" />
              <circle cx="260.5" cy="126.5" r="4.4" fill="#E88A24" stroke="#242424" strokeWidth="0.8" />
              <circle cx="260.5" cy="126.5" r="1.7" fill="#242424" />
              <g className="d04-arm-elbow" style={{ transformOrigin: '270.5px 90px' }}>
                <path d="M268.5 89 L290.5 102 L288.5 106 L267 93 Z" fill="#E88A24" stroke="#A65E14" strokeWidth="0.6" strokeLinejoin="round" />
                <circle cx="270.5" cy="90.5" r="3.6" fill="#3E3C39" stroke="#242424" strokeWidth="0.6" />
                <circle cx="270.5" cy="90.5" r="1.4" fill="#CFC9BE" />
                {/* Wrist collar + parallel mechanical gripper jaws */}
                <circle cx="290" cy="104" r="2.2" fill="#3E3C39" />
                <path d="M291.5 102.5 L296.5 99.5 L297.8 100.8" fill="none" stroke="#242424" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M291.5 105.5 L296 109 L297.5 107.6" fill="none" stroke="#242424" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
            {/* PCB controller fixture plate & orange target cube */}
            <rect x="273" y="135" width="20" height="9" rx="0.7" fill="#4E664B" stroke="#394B37" strokeWidth="0.7" />
            <line x1="275" y1="138" x2="283" y2="138" stroke="rgba(255,255,255,0.28)" strokeWidth="0.55" />
            <rect x="277.5" y="129.5" width="7" height="5.5" rx="0.8" fill="#E88A24" stroke="#B6691A" strokeWidth="0.55" />
            <circle cx="288.5" cy="139.5" r="1.5" fill="#FF9F38" className="d04-pcb-dot" />
          </g>

          {/* STATION 5 — Neutral Evaluation Clipboard */}
          <g className="d04-mod d04-m5">
            <rect x="305" y="167" width="30" height="2" fill="rgba(54,48,40,0.16)" />
            <rect x="304" y="142" width="32" height="26" fill={`url(#${ids.plinth})`} stroke="#D5CFC3" strokeWidth="0.9" />
            <line x1="305" y1="142.6" x2="335" y2="142.6" stroke="rgba(255,255,255,0.8)" strokeWidth="0.8" />
            <text x="320" y="157" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fontWeight="700" fill="#8A8378" letterSpacing="0.8">05</text>
            {/* Clipboard with brushed brass clip & clean evaluation sheet */}
            <rect x="310.5" y="113" width="19" height="27" rx="1.6" fill={`url(#${ids.wood})`} stroke="#B89E7C" strokeWidth="0.8" />
            <rect x="316" y="110.5" width="8" height="4" rx="1" fill={`url(#${ids.gold})`} stroke="#987835" strokeWidth="0.6" />
            <rect x="312.8" y="117" width="14.4" height="20.5" rx="0.4" fill="#FFFFFF" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x="314.8" y={121 + i * 5.2} width="2" height="2" rx="0.3" fill="#718568" opacity="0.85" />
                <rect x="318" y={121.2 + i * 5.2} width={i === 2 ? 5.8 : 7.5} height="1.5" rx="0.4" fill="#8C857B" opacity="0.7" />
              </g>
            ))}
          </g>

          {/* Grounded evaluation checklist card rising cleanly above Station 5 */}
          <g className="d04-eval">
            <line x1="320" y1="64" x2="320" y2="110.5" stroke="#CFC9BD" strokeWidth="1" strokeDasharray="2 2.5" />
            <circle cx="320" cy="64" r="1.8" fill="#FFFFFF" stroke="#B6B0A4" strokeWidth="0.8" />
            <rect x="275" y="21" width="66" height="44" rx="4" fill="rgba(54,48,40,0.08)" />
            <rect x="274" y="19" width="66" height="44" rx="4" fill="#FFFFFF" stroke="#D5CFC3" strokeWidth="1" />
            <rect x="274" y="19" width="66" height="6.5" rx="3" fill="#F4F1EB" />
            <rect x="274" y="23" width="66" height="2.5" fill="#F4F1EB" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path d={`M283 ${34 + i * 10.2} l2 2 4.2-4.2`} fill="none" stroke="#5E7B59" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" className={`d04-tick d04-tk${i + 1}`} />
                <rect x="294" y={33 + i * 10.2} width={36 - i * 6} height="2.3" rx="0.6" fill="#9A9389" />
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

          {/* Sculptural pendant lamp with canopy, brass collar & soft radial warmth */}
          <g className="d05-glow">
            <ellipse cx="180" cy="78" rx="108" ry="50" fill={`url(#${ids.warmWash})`} />
            <ellipse cx="180" cy="126" rx="80" ry="12" fill={`url(#${ids.warmWash})`} opacity="0.55" />
            <rect x="172" y="0" width="16" height="4" rx="1" fill="#4E4A44" />
            <line x1="180" y1="4" x2="180" y2="33" stroke="#6B665F" strokeWidth="1.2" />
            <rect x="177.5" y="30" width="5" height="4" rx="1" fill={`url(#${ids.gold})`} />
            <path d="M156 46a24 14 0 0 1 48 0Z" fill="#ECE7DC" stroke="#C5BEB0" strokeWidth="0.95" />
            <path d="M161 44a19 10 0 0 1 18-8" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="1.1" strokeLinecap="round" />
            <ellipse cx="180" cy="46" rx="24" ry="3.2" fill="#FFF7E4" stroke="#B6944E" strokeWidth="0.85" />
          </g>

          {/* Travertine floor with subtle stone lip & contact shadows */}
          <ellipse cx="180" cy="186" rx="140" ry="12" fill={`url(#${ids.shadow})`} />
          <rect x="30" y="176" width="300" height="10" fill={`url(#${ids.stone})`} filter={`url(#${ids.grain})`} />
          <line x1="30" y1="176.5" x2="330" y2="176.5" stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
          {[61, 91, 118, 242, 269].map((cx) => (
            <ellipse key={cx} cx={cx} cy="176.5" rx={cx === 61 ? 9 : 5} ry="1.4" fill="rgba(54,48,40,0.18)" />
          ))}

          {/* Fluted ceramic planter + 3-stem botanical greenery */}
          <g className="d05-plant">
            <rect x="51" y="149" width="20" height="27" rx="3.5" fill="#E3DDD2" stroke="#C7C0B3" strokeWidth="0.9" />
            <rect x="50" y="147.5" width="22" height="3.2" rx="1.2" fill="#EFEBE2" stroke="#C7C0B3" strokeWidth="0.7" />
            {[56, 61, 66].map((fx) => (
              <line key={fx} x1={fx} y1="151.5" x2={fx} y2="173" stroke="rgba(130,122,110,0.22)" strokeWidth="0.7" />
            ))}
            <path d="M61 148 C50 133, 45 121, 56 109 C62 123, 64 136, 61 148 Z" fill="#5F7657" />
            <path d="M61 148 C72 132, 77 121, 66 111 C62 125, 60 136, 61 148 Z" fill="#7D9473" />
            <path d="M61 148 C57 132, 57 119, 61.5 104 C65 119, 65 133, 61 148 Z" fill="#6F8666" opacity="0.92" />
            <line x1="61" y1="147" x2="61.5" y2="112" stroke="rgba(255,255,255,0.25)" strokeWidth="0.6" />
          </g>

          {/* Natural-oak dining table & tailored upholstered chairs */}
          <g className="d05-table">
            {/* Left chair */}
            <path d="M77 143 V122 C77 117, 83 114.5, 93 114.5 C99 114.5, 100.5 118, 100.5 122 V143 Z" fill="#DFD9CE" stroke="#C3BCB0" strokeWidth="0.9" />
            <path d="M81 141 V123 C81 120, 86 118.5, 93 118.5 C96 118.5, 97 120, 97 123 V141 Z" fill="#ECE7DE" opacity="0.7" />
            <rect x="76.5" y="142.5" width="29.5" height="9.5" rx="2.8" fill="#EFEBE3" stroke="#C5BEB2" strokeWidth="0.85" />
            <line x1="78" y1="146.5" x2="104.5" y2="146.5" stroke="rgba(160,152,138,0.28)" strokeWidth="0.7" />
            <line x1="82" y1="152" x2="79.5" y2="176" stroke="#B39A79" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="100.5" y1="152" x2="101.5" y2="176" stroke="#B39A79" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="81" y1="165" x2="101" y2="165" stroke="#BFA98A" strokeWidth="1.2" />
            <rect x="78.2" y="174.2" width="2.8" height="2" rx="0.4" fill="#8C7139" />
            <rect x="100.1" y="174.2" width="2.8" height="2" rx="0.4" fill="#8C7139" />

            {/* Right chair */}
            <path d="M283 143 V122 C283 117, 277 114.5, 267 114.5 C261 114.5, 259.5 118, 259.5 122 V143 Z" fill="#DFD9CE" stroke="#C3BCB0" strokeWidth="0.9" />
            <path d="M279 141 V123 C279 120, 274 118.5, 267 118.5 C264 118.5, 263 120, 263 123 V141 Z" fill="#ECE7DE" opacity="0.7" />
            <rect x="254" y="142.5" width="29.5" height="9.5" rx="2.8" fill="#EFEBE3" stroke="#C5BEB2" strokeWidth="0.85" />
            <line x1="255.5" y1="146.5" x2="282" y2="146.5" stroke="rgba(160,152,138,0.28)" strokeWidth="0.7" />
            <line x1="259.5" y1="152" x2="258.5" y2="176" stroke="#B39A79" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="278" y1="152" x2="280.5" y2="176" stroke="#B39A79" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="259" y1="165" x2="279" y2="165" stroke="#BFA98A" strokeWidth="1.2" />
            <rect x="257.1" y="174.2" width="2.8" height="2" rx="0.4" fill="#8C7139" />
            <rect x="279.1" y="174.2" width="2.8" height="2" rx="0.4" fill="#8C7139" />

            {/* Recessed structural apron rail + tapered oak legs with brass glides */}
            <rect x="122" y="141.5" width="116" height="4" fill="#9E8464" opacity="0.65" />
            <line x1="124" y1="142" x2="117.5" y2="176" stroke="#B39A79" strokeWidth="4.2" strokeLinecap="round" />
            <line x1="236" y1="142" x2="242.5" y2="176" stroke="#B39A79" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="115.6" y="173.8" width="4" height="2.4" rx="0.5" fill="#8C7139" />
            <rect x="240.4" y="173.8" width="4" height="2.4" rx="0.5" fill="#8C7139" />
            {/* Oak tabletop with bevel & stitched woven linen runner */}
            <rect x="108" y="132" width="144" height="10" rx="2" fill={`url(#${ids.wood})`} stroke="#A98F6E" strokeWidth="0.9" />
            <rect x="150" y="132" width="60" height="4" fill="#FAF7F2" stroke="#E0D8CC" strokeWidth="0.5" />
            <line x1="150" y1="134.8" x2="210" y2="134.8" stroke="#B3262D" strokeWidth="0.6" opacity="0.32" />
            <line x1="112" y1="134.2" x2="148" y2="134.2" stroke="rgba(255,250,240,0.52)" strokeWidth="0.9" />
            <line x1="212" y1="134.2" x2="248" y2="134.2" stroke="rgba(255,250,240,0.52)" strokeWidth="0.9" />
          </g>

          {/* Glazed ceramic plates, cutlery, woven napkins & realistic meniscus water glasses */}
          <g className="d05-settings">
            {/* Left setting */}
            <ellipse cx="132" cy="131.5" rx="14.5" ry="2.2" fill="rgba(54,48,40,0.12)" />
            <ellipse cx="132" cy="130.5" rx="14" ry="3.2" fill="#FFFFFF" stroke="#D5CFC3" strokeWidth="0.85" />
            <ellipse cx="132" cy="130.3" rx="9.5" ry="1.8" fill="none" stroke="#EAE5DB" strokeWidth="0.65" />
            <line x1="110.5" y1="130.5" x2="117.5" y2="130.5" stroke="#8C9196" strokeWidth="1.35" strokeLinecap="round" />
            <line x1="110" y1="129.6" x2="112.5" y2="129.6" stroke="#8C9196" strokeWidth="0.7" />
            <path d="M121 128.5 L129 128.5 L130 131 L120 131 Z" fill="#F4EFE6" stroke="#CFC9BD" strokeWidth="0.55" />
            <line x1="121.5" y1="129.8" x2="128.5" y2="129.8" stroke="#B3262D" strokeWidth="0.7" opacity="0.78" />
            <rect x="148" y="114" width="8.5" height="16.5" rx="1.2" fill={`url(#${ids.glass})`} stroke="#B8BDC0" strokeWidth="0.8" />
            <ellipse cx="152.25" cy="114" rx="4.25" ry="1" fill="rgba(255,255,255,0.65)" stroke="#B8BDC0" strokeWidth="0.6" />
            <rect x="149" y="121.5" width="6.5" height="8" fill="rgba(125,172,202,0.32)" />
            <ellipse cx="152.25" cy="121.5" rx="3.25" ry="0.7" fill="rgba(255,255,255,0.68)" />
            <line x1="149.8" y1="115.8" x2="149.8" y2="128.5" stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" strokeLinecap="round" />

            {/* Right setting */}
            <ellipse cx="228" cy="131.5" rx="14.5" ry="2.2" fill="rgba(54,48,40,0.12)" />
            <ellipse cx="228" cy="130.5" rx="14" ry="3.2" fill="#FFFFFF" stroke="#D5CFC3" strokeWidth="0.85" />
            <ellipse cx="228" cy="130.3" rx="9.5" ry="1.8" fill="none" stroke="#EAE5DB" strokeWidth="0.65" />
            <line x1="242.5" y1="130.5" x2="249.5" y2="130.5" stroke="#8C9196" strokeWidth="1.35" strokeLinecap="round" />
            <path d="M231 128.5 L239 128.5 L240 131 L230 131 Z" fill="#F4EFE6" stroke="#CFC9BD" strokeWidth="0.55" />
            <line x1="231.5" y1="129.8" x2="238.5" y2="129.8" stroke="#B3262D" strokeWidth="0.7" opacity="0.78" />
            <rect x="203.5" y="114" width="8.5" height="16.5" rx="1.2" fill={`url(#${ids.glass})`} stroke="#B8BDC0" strokeWidth="0.8" />
            <ellipse cx="207.75" cy="114" rx="4.25" ry="1" fill="rgba(255,255,255,0.65)" stroke="#B8BDC0" strokeWidth="0.6" />
            <rect x="204.5" y="121.5" width="6.5" height="8" fill="rgba(125,172,202,0.32)" />
            <ellipse cx="207.75" cy="121.5" rx="3.25" ry="0.7" fill="rgba(255,255,255,0.68)" />
            <line x1="205.3" y1="115.8" x2="205.3" y2="128.5" stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" strokeLinecap="round" />
          </g>

          {/* Brushed stainless platter + plated gourmet dish + collision-free lifted cloche + steam */}
          <g className="d05-dish">
            <rect x="155" y="127" width="50" height="5" rx="1.2" fill={`url(#${ids.steel})`} stroke="#A6AAAC" strokeWidth="0.6" />
            <ellipse cx="180" cy="126.2" rx="17.5" ry="2.2" fill="#FAF8F4" stroke="#DCD5C8" strokeWidth="0.65" />
            {/* Refined culinary entrée & herb garnish */}
            <path d="M165 126 C166.5 120.2, 193.5 120.2, 195 126 Z" fill="#E6D4B2" stroke="#C5B08A" strokeWidth="0.6" />
            <path d="M171.5 124.2 C175 119, 185 119, 188.5 124.2 Z" fill="#B57E4A" opacity="0.88" />
            <path d="M174 121.5 C177.5 119.5, 182.5 119.5, 186 121.5" fill="none" stroke="#E8CE95" strokeWidth="0.7" opacity="0.75" />
            <path d="M178 120 Q182 117.2 186.5 119.4" fill="none" stroke="#5E7753" strokeWidth="1.35" strokeLinecap="round" />
            <g className="d05-cloche" style={{ transformOrigin: '180px 116px' }}>
              <path d="M158 127a22 21 0 0 1 44 0Z" fill={`url(#${ids.metal})`} stroke="#9EA3A6" strokeWidth="0.85" />
              <path d="M163 123a17 16 0 0 1 13-13" fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="157" y="126" width="46" height="1.8" rx="0.9" fill="#B3B8BC" />
              <rect x="178.2" y="104.5" width="3.6" height="2" rx="0.6" fill="#B6944E" />
              <circle cx="180" cy="102.5" r="3.4" fill={`url(#${ids.gold})`} stroke="#9E7E38" strokeWidth="0.55" />
              <circle cx="178.8" cy="101.4" r="1.05" fill="rgba(255,255,255,0.82)" />
            </g>
            {/* Subtle atmospheric steam curls */}
            <path d="M171 116c-3-7 3-11 0-18" fill="none" stroke="rgba(140,132,120,0.44)" strokeWidth="1.2" strokeLinecap="round" className="d05-steam d05-st1" />
            <path d="M180 114c-3-7 3-11 0-18" fill="none" stroke="rgba(140,132,120,0.38)" strokeWidth="1.2" strokeLinecap="round" className="d05-steam d05-st2" />
            <path d="M189 116c-3-7 3-11 0-18" fill="none" stroke="rgba(140,132,120,0.44)" strokeWidth="1.2" strokeLinecap="round" className="d05-steam d05-st3" />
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
