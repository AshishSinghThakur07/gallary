import { useId, type ReactNode } from 'react';
import { useStagePlayback } from './useStagePlayback';
import './onlinePhase.css';

/**
 * Phase 01 — Online Registration, PPT Submission & Online Selection.
 * Unified Warm-Ivory Light Architectural Dioramas (`viewBox="0 0 360 225"`):
 *   Warm Ivory #F8F6F0 · Canvas #FDFBF7 · Beige #E9E3D8 · Stone #DCD7CE
 *   Charcoal #252525 · Muted #746E64 · Red #B3262D · Orange #E88A24
 *   Champagne Gold #C5A05A · Silver #BFC2C4 · Confirm #25875A
 *
 * Uses lightweight SVG approximations for matte paper grain, brushed aluminium,
 * chamfered stone plinths, warm contact AO, overhead 4500K daylight wash, and
 * clipped specular sweeps. Zero dark navy, zero blue tints, zero corner brackets,
 * zero HUD labels. Pure GPU-composited transforms, opacity & stroke-dashoffset.
 */

interface OnlineStudioIds {
  grain: string;
  stone: string;
  stoneSide: string;
  metal: string;
  steel: string;
  gold: string;
  paper: string;
  ao: string;
  wash: string;
  sheen: string;
  clipPass: string;
  clipFile: string;
}

function OnlineStudioStage({
  ariaLabel,
  stageClass,
  children,
}: {
  ariaLabel: string;
  stageClass: string;
  children: (ids: OnlineStudioIds) => ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const { ref, reduced, hasEntered, inView, playSeed, replay, onKeyDown } = useStagePlayback(0.2);

  const ids: OnlineStudioIds = {
    grain: `b-grain-${uid}`,
    stone: `b-stone-${uid}`,
    stoneSide: `b-stoneside-${uid}`,
    metal: `b-metal-${uid}`,
    steel: `b-steel-${uid}`,
    gold: `b-gold-${uid}`,
    paper: `b-paper-${uid}`,
    ao: `b-ao-${uid}`,
    wash: `b-wash-${uid}`,
    sheen: `b-sheen-${uid}`,
    clipPass: `b-clipp-${uid}`,
    clipFile: `b-clipf-${uid}`,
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
      className={`b-stage ${stageClass} relative w-full h-full flex items-center justify-center [&[role=button]]:cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-[#E88A24] focus-visible:outline-offset-[-2px]`}
    >
      <svg
        key={playSeed}
        viewBox="0 0 360 225"
        className="w-full h-full block select-none"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          {/* Matte architectural stone / paper grain */}
          <filter id={ids.grain} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
            <feComponentTransfer in="gray" result="soft">
              <feFuncA type="linear" slope="0.036" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="soft" mode="multiply" />
          </filter>

          {/* Warm architectural stone plinth top */}
          <linearGradient id={ids.stone} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5F1E9" />
            <stop offset="55%" stopColor="#ECE7DC" />
            <stop offset="100%" stopColor="#E1DBD0" />
          </linearGradient>

          {/* Warm stone plinth bevel */}
          <linearGradient id={ids.stoneSide} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D9D2C6" />
            <stop offset="100%" stopColor="#C4BCB0" />
          </linearGradient>

          {/* Brushed metallic silver */}
          <linearGradient id={ids.metal} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ECEEEE" />
            <stop offset="32%" stopColor="#C2C5C7" />
            <stop offset="56%" stopColor="#F5F6F6" />
            <stop offset="82%" stopColor="#A9ADAF" />
            <stop offset="100%" stopColor="#D8DBDD" />
          </linearGradient>

          {/* Machined stainless steel */}
          <linearGradient id={ids.steel} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F7F8F8" />
            <stop offset="44%" stopColor="#BFC2C4" />
            <stop offset="76%" stopColor="#E3E5E7" />
            <stop offset="100%" stopColor="#85888B" />
          </linearGradient>

          {/* Champagne gold trim & verification seal */}
          <linearGradient id={ids.gold} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EAD292" />
            <stop offset="42%" stopColor="#C5A05A" />
            <stop offset="76%" stopColor="#D8B86D" />
            <stop offset="100%" stopColor="#947432" />
          </linearGradient>

          {/* Matte natural-white ivory paper */}
          <linearGradient id={ids.paper} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1ECE2" />
          </linearGradient>

          {/* Warm neutral contact shadow / AO (zero blue) */}
          <radialGradient id={ids.ao} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(54,48,40,0.22)" />
            <stop offset="62%" stopColor="rgba(54,48,40,0.08)" />
            <stop offset="100%" stopColor="rgba(54,48,40,0)" />
          </radialGradient>

          {/* Diffused 4500K overhead daylight key wash */}
          <radialGradient id={ids.wash} cx="50%" cy="16%" r="64%">
            <stop offset="0%" stopColor="rgba(255,252,245,0.92)" />
            <stop offset="62%" stopColor="rgba(253,251,247,0.28)" />
            <stop offset="100%" stopColor="rgba(248,246,240,0)" />
          </radialGradient>

          {/* Diagonal daylight specular reflection sweep */}
          <linearGradient id={ids.sheen} x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="45%" stopColor="rgba(255,252,244,0.68)" />
            <stop offset="55%" stopColor="rgba(255,252,244,0.68)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Clean warm-ivory studio backdrop */}
        <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
        <ellipse cx="180" cy="40" rx="170" ry="96" fill={`url(#${ids.wash})`} />

        {children(ids)}
      </svg>
    </div>
  );
}

/** Shared warm chamfered architectural presentation dais. */
function StudioDais({ ids }: { ids: OnlineStudioIds }) {
  return (
    <g className="b-dais">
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
 * 01 — Registration (4.5s)
 * Matte-ivory registration document consolidates into a layered brushed-silver &
 * warm-ivory Exhibition Pass with champagne-gold trim and green verification seal.
 */
export function RegistrationAnimation() {
  return (
    <OnlineStudioStage
      stageClass="b01-reg"
      ariaLabel="Illustrative registration sequence transforming a digital form into a verified exhibition pass"
    >
      {(ids) => (
        <>
          <StudioDais ids={ids} />

          {/* Ground contact shadow under card / pass */}
          <ellipse cx="180" cy="168" rx="76" ry="14" fill={`url(#${ids.ao})`} className="b01-shadow" />

          {/* Phase 1–2: Architectural Matte-Ivory Registration Form */}
          <g className="b01-form-group" style={{ transformOrigin: '180px 104px' }}>
            {/* Card extrusion depth */}
            <rect x="104" y="48" width="156" height="114" rx="4" fill="#D5CFC3" />
            {/* Main matte paper card */}
            <rect
              x="100"
              y="44"
              width="156"
              height="114"
              rx="4"
              fill={`url(#${ids.paper})`}
              filter={`url(#${ids.grain})`}
              stroke="#CFC8BC"
              strokeWidth="1.2"
            />
            {/* Minimal charcoal & champagne-gold top band */}
            <path d="M100 48a4 4 0 0 1 4-4h148a4 4 0 0 1 4 4v18H100Z" fill="#252525" />
            <line x1="100" y1="66" x2="256" y2="66" stroke="#C5A05A" strokeWidth="1.6" />
            <circle cx="112" cy="55" r="2.6" fill="#E88A24" />
            <rect x="121" y="53" width="52" height="4" rx="0.8" fill="rgba(253,251,247,0.78)" />
            <rect x="228" y="53" width="16" height="4" rx="0.8" fill="#B3262D" />

            {/* Minimal participant profile emblem */}
            <g className="b01-profile" style={{ transformOrigin: '125px 89px' }}>
              <rect x="111" y="75" width="28" height="30" rx="2" fill="#EFEBE3" stroke="#DCD7CE" strokeWidth="1" />
              <circle cx="125" cy="85" r="4.8" fill="#252525" />
              <path d="M116 99c0-4.6 4-6.8 9-6.8s9 2.2 9 6.8" fill="#252525" />
            </g>

            {/* Structured input fields populating sequentially */}
            <g className="b01-field b01-f1">
              <rect x="147" y="75" width="96" height="12" rx="1.5" fill="#F8F6F0" stroke="#D5CFC3" strokeWidth="0.9" />
              <rect x="153" y="79.5" width="54" height="3" rx="0.6" fill="#252525" className="b01-type b01-t1" />
            </g>
            <g className="b01-field b01-f2">
              <rect x="147" y="93" width="96" height="12" rx="1.5" fill="#F8F6F0" stroke="#D5CFC3" strokeWidth="0.9" />
              <rect x="153" y="97.5" width="66" height="3" rx="0.6" fill="#746E64" className="b01-type b01-t2" />
            </g>

            {/* Team indicator row */}
            <g className="b01-field b01-f3">
              <rect x="111" y="112" width="132" height="14" rx="1.5" fill="#F8F6F0" stroke="#DCD7CE" strokeWidth="0.9" />
              <circle cx="122" cy="119" r="3.2" fill="#252525" className="b01-dot b01-d1" />
              <circle cx="133" cy="119" r="3.2" fill="#E88A24" className="b01-dot b01-d2" />
              <circle cx="144" cy="119" r="3.2" fill="#B3262D" className="b01-dot b01-d3" />
              <rect x="156" y="117.5" width="48" height="3" rx="0.6" fill="#9E978C" />
            </g>

            {/* Decorative non-interactive institutional red CTA + click ripple */}
            <g className="b01-btn-area">
              <rect x="179" y="133" width="64" height="17" rx="2" fill="#B3262D" />
              <rect x="193" y="140" width="36" height="3" rx="0.6" fill="#FDFBF7" />
              <circle cx="211" cy="141.5" r="8.5" fill="none" stroke="#E88A24" strokeWidth="1.8" className="b01-ripple" />
            </g>
            <rect x="111" y="138" width="44" height="2.6" rx="0.6" fill="#BDB6AA" />
            <rect x="111" y="144" width="29" height="2.2" rx="0.6" fill="#D2CCC1" />
          </g>

          {/* Phase 2.5: Consolidating champagne-gold verification ring */}
          <g className="b01-ring-group" style={{ transformOrigin: '180px 104px' }}>
            <circle cx="180" cy="104" r="38" fill="none" stroke="#E5DFD3" strokeWidth="2.6" />
            <circle
              cx="180"
              cy="104"
              r="38"
              fill="none"
              stroke="#C5A05A"
              strokeWidth="2.8"
              pathLength={100}
              strokeDasharray="100"
              className="b01-verify-ring"
              style={{ transformOrigin: '180px 104px', transform: 'rotate(-90deg)' }}
            />
          </g>

          {/* Phase 3–4.5: Layered Brushed-Silver & Ivory Exhibition Pass */}
          <g className="b01-pass-wrap" style={{ transformOrigin: '180px 104px' }}>
            <g className="b01-pass-float">
              {/* Soft back shadow plate */}
              <rect x="122" y="45" width="122" height="118" rx="6" fill="#BEB7AA" />

              {/* Machined steel lanyard clip */}
              <rect x="166" y="29" width="28" height="15" rx="2.5" fill={`url(#${ids.metal})`} stroke="#9E9A94" strokeWidth="1" />
              <rect x="174" y="33.5" width="12" height="4.5" rx="1.2" fill="#252525" />

              {/* Brushed aluminium bevelled pass frame */}
              <rect x="116" y="41" width="124" height="118" rx="6" fill={`url(#${ids.metal})`} stroke="#A6A9AC" strokeWidth="1.2" />
              {/* Matte ivory insert card */}
              <rect
                x="122"
                y="47"
                width="112"
                height="106"
                rx="3"
                fill={`url(#${ids.paper})`}
                filter={`url(#${ids.grain})`}
                stroke="#DED9CF"
                strokeWidth="0.9"
              />

              {/* Pass charcoal header + champagne-gold rule */}
              <path d="M122 50a3 3 0 0 1 3-3h106a3 3 0 0 1 3 3v20H122Z" fill="#252525" />
              <line x1="122" y1="70" x2="234" y2="70" stroke="#C5A05A" strokeWidth="1.8" />
              <text x="131" y="61" fontSize="6.8" fontFamily="monospace" fontWeight="700" fill="#FDFBF7" letterSpacing="1.1">
                EXHIBITION PASS
              </text>
              <rect x="219" y="54" width="8" height="8" rx="1" fill="#E88A24" />

              {/* Minimal holder silhouette mark (no fabricated names) */}
              <rect x="131" y="79" width="32" height="35" rx="2" fill="#EFEBE3" stroke="#DCD7CE" strokeWidth="1" />
              <circle cx="147" cy="91" r="6" fill="#252525" />
              <path d="M136 108c0-5.4 4.8-8.2 11-8.2s11 2.8 11 8.2" fill="#252525" />

              {/* Abstract typography bars */}
              <rect x="171" y="83" width="54" height="5" rx="0.8" fill="#252525" />
              <rect x="171" y="93" width="42" height="3" rx="0.6" fill="#746E64" />
              <rect x="171" y="100" width="49" height="3" rx="0.6" fill="#BDB6AA" />
              <rect x="171" y="107" width="30" height="3.2" rx="0.6" fill="#B3262D" />

              {/* Perforation & crisp barcode */}
              <line x1="131" y1="123" x2="225" y2="123" stroke="#D2CCC1" strokeWidth="0.9" strokeDasharray="2.5 2.5" />
              {[0, 4, 8, 12, 17, 20, 25, 29, 33, 38, 42, 46].map((dx, i) => (
                <rect key={dx} x={131 + dx} y="130" width={i % 3 === 0 ? 2.5 : 1.3} height="13" fill="#252525" opacity="0.78" />
              ))}

              {/* Green verification seal & drawn checkmark */}
              <g className="b01-check-badge" style={{ transformOrigin: '214px 134px' }}>
                <circle cx="214" cy="134" r="12" fill="#25875A" stroke="#FDFBF7" strokeWidth="1.8" />
                <path
                  d="M208.5 134.2 L212.4 138.2 L220 130.2"
                  fill="none"
                  stroke="#FDFBF7"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={100}
                  strokeDasharray="100"
                  className="b01-check-stroke"
                />
              </g>

              {/* Clipped diagonal daylight specular reflection */}
              <clipPath id={ids.clipPass}>
                <rect x="116" y="41" width="124" height="118" rx="6" />
              </clipPath>
              <g clipPath={`url(#${ids.clipPass})`}>
                <rect x="116" y="41" width="124" height="118" fill={`url(#${ids.sheen})`} className="b01-sheen" />
              </g>
            </g>
          </g>
        </>
      )}
    </OnlineStudioStage>
  );
}

/**
 * 02 — PPT & Idea Submission (4.8s)
 * Three staggered matte-ivory slides assemble into a deck, consolidate into a
 * brushed-silver digital file, glide across a curved transfer rail, and verify inside
 * a warm-ivory & aluminium submission portal.
 */
export function PptSubmissionAnimation() {
  return (
    <OnlineStudioStage
      stageClass="b02-ppt"
      ariaLabel="Illustrative presentation deck assembling from slides and transferring into an online submission portal"
    >
      {(ids) => (
        <>
          <StudioDais ids={ids} />

          {/* Soft contact shadows */}
          <ellipse cx="122" cy="164" rx="66" ry="13" fill={`url(#${ids.ao})`} />
          <ellipse cx="268" cy="158" rx="46" ry="12" fill={`url(#${ids.ao})`} />

          {/* Curved architectural data-transfer rail */}
          <path
            d="M170 108 C198 108, 206 98, 228 98"
            fill="none"
            stroke="#CFC8BC"
            strokeWidth="1.4"
            strokeDasharray="3.5 3"
          />
          <path
            d="M170 108 C198 108, 206 98, 228 98"
            fill="none"
            stroke="#E88A24"
            strokeWidth="2"
            pathLength={100}
            strokeDasharray="100"
            className="b02-path-glow"
          />

          {/* Directional transfer pulses */}
          <circle cx="170" cy="108" r="2.8" fill="#E88A24" className="b02-particle b02-p1" />
          <circle cx="170" cy="108" r="2.5" fill="#B3262D" className="b02-particle b02-p2" />
          <circle cx="170" cy="108" r="2.8" fill="#C5A05A" className="b02-particle b02-p3" />

          {/* Left: Three staggered matte-ivory presentation slides */}
          <g className="b02-deck" style={{ transformOrigin: '116px 110px' }}>
            {/* Slide 3 — back radial chart */}
            <g className="b02-slide b02-s3">
              <rect x="46" y="48" width="108" height="76" rx="2.5" fill="#DCD7CE" />
              <rect x="43" y="45" width="108" height="76" rx="2.5" fill={`url(#${ids.paper})`} stroke="#CFC8BC" strokeWidth="1" />
              <rect x="52" y="55" width="46" height="3.5" rx="0.7" fill="#BDB6AA" />
              <circle cx="96" cy="88" r="16" fill="none" stroke="#E5E0D6" strokeWidth="4.5" />
              <path d="M96 72 A16 16 0 0 1 112 88" fill="none" stroke="#B3262D" strokeWidth="4.5" />
            </g>

            {/* Slide 2 — isometric engineering schematic */}
            <g className="b02-slide b02-s2">
              <rect x="60" y="61" width="108" height="76" rx="2.5" fill="#D5CFC3" />
              <rect x="57" y="58" width="108" height="76" rx="2.5" fill={`url(#${ids.paper})`} stroke="#C5BEB0" strokeWidth="1.1" />
              <path d="M57 60.5a2.5 2.5 0 0 1 2.5-2.5h103a2.5 2.5 0 0 1 2.5 2.5v8.5H57Z" fill="#252525" />
              <line x1="57" y1="69" x2="165" y2="69" stroke="#C5A05A" strokeWidth="1.1" />
              <polygon
                points="88,88 106,98 106,117 88,126 70,117 70,98"
                fill="rgba(232,138,36,0.12)"
                stroke="#252525"
                strokeWidth="1.1"
                pathLength={100}
                strokeDasharray="100"
                className="b02-draw"
              />
              <path d="M70 98l18 10 18-10M88 108v18" stroke="#B3262D" strokeWidth="1" fill="none" />
              <rect x="118" y="82" width="35" height="3.2" rx="0.6" fill="#252525" />
              <rect x="118" y="91" width="29" height="2.4" rx="0.5" fill="#8C867C" />
              <rect x="118" y="99" width="32" height="2.4" rx="0.5" fill="#BDB6AA" />
              <rect x="118" y="107" width="20" height="2.6" rx="0.5" fill="#E88A24" />
            </g>

            {/* Slide 1 — hero analytical chart slide */}
            <g className="b02-slide b02-s1">
              <rect x="74" y="75" width="110" height="78" rx="2.5" fill="#CBC4B7" />
              <rect
                x="71"
                y="72"
                width="110"
                height="78"
                rx="2.5"
                fill={`url(#${ids.paper})`}
                filter={`url(#${ids.grain})`}
                stroke="#B8B1A5"
                strokeWidth="1.2"
              />
              <path d="M71 74.5a2.5 2.5 0 0 1 2.5-2.5h105a2.5 2.5 0 0 1 2.5 2.5v10H71Z" fill="#252525" />
              <line x1="71" y1="84.5" x2="181" y2="84.5" stroke="#C5A05A" strokeWidth="1.2" />
              <rect x="78" y="76.8" width="38" height="3" rx="0.6" fill="rgba(253,251,247,0.82)" />
              <rect x="169" y="76.2" width="5.5" height="4.2" rx="0.6" fill="#E88A24" />

              {/* Chart bars rising cleanly */}
              <line x1="82" y1="135" x2="132" y2="135" stroke="#252525" strokeWidth="1" />
              {[
                { x: 87, h: 16, fill: '#D2CCC1' },
                { x: 98, h: 25, fill: '#A39C90' },
                { x: 109, h: 33, fill: '#252525' },
                { x: 120, h: 41, fill: '#B3262D' },
              ].map((b, i) => (
                <rect
                  key={b.x}
                  x={b.x}
                  y={135 - b.h}
                  width="7.2"
                  height={b.h}
                  rx="0.6"
                  fill={b.fill}
                  className={`b02-bar b02-b${i + 1}`}
                  style={{ transformOrigin: `${b.x + 3.6}px 135px` }}
                />
              ))}

              <rect x="139" y="99" width="32" height="3.4" rx="0.6" fill="#252525" className="b02-txt" />
              <rect x="139" y="108" width="27" height="2.6" rx="0.5" fill="#8C867C" className="b02-txt" />
              <rect x="139" y="115" width="31" height="2.6" rx="0.5" fill="#BDB6AA" className="b02-txt" />
              <rect x="139" y="125" width="20" height="7" rx="1" fill="#F8F6F0" stroke="#E88A24" strokeWidth="1" />
            </g>
          </g>

          {/* Consolidating brushed-silver deck file gliding to portal */}
          <g className="b02-file-transfer">
            <rect x="108" y="82" width="42" height="49" rx="3" fill={`url(#${ids.metal})`} stroke="#9E9A94" strokeWidth="1.2" />
            <rect x="112" y="86" width="34" height="41" rx="1.5" fill={`url(#${ids.paper})`} />
            <polygon points="136,86 146,96 136,96" fill="#E5E1D8" stroke="#CFC8BC" strokeWidth="0.7" />
            <rect x="117" y="100" width="24" height="3.2" rx="0.6" fill="#252525" />
            <rect x="117" y="107" width="18" height="2.5" rx="0.5" fill="#8C867C" />
            <rect x="117" y="114" width="14" height="2.5" rx="0.5" fill="#B3262D" />
            <clipPath id={ids.clipFile}>
              <rect x="108" y="82" width="42" height="49" rx="3" />
            </clipPath>
            <g clipPath={`url(#${ids.clipFile})`}>
              <rect x="108" y="82" width="42" height="49" fill={`url(#${ids.sheen})`} className="b02-file-sheen" />
            </g>
          </g>

          {/* Right: Brushed-silver & ivory Submission Portal */}
          <g className="b02-portal">
            <rect x="229" y="57" width="88" height="94" rx="5" fill="#BEB7AA" />
            <rect x="224" y="53" width="88" height="94" rx="5" fill={`url(#${ids.metal})`} stroke="#A4A8AB" strokeWidth="1.2" />
            <rect x="230" y="59" width="76" height="82" rx="2.5" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} stroke="#DED9CF" strokeWidth="0.9" />
            {/* Thin champagne-gold header accent */}
            <rect x="230" y="59" width="76" height="3" fill="#C5A05A" />

            {/* Subtle expanding green confirmation ripple */}
            <circle cx="268" cy="99" r="26" fill="none" stroke="#25875A" strokeWidth="1.6" className="b02-ripple" />

            {/* Progress ring */}
            <circle cx="268" cy="99" r="22" fill="none" stroke="#E5E0D6" strokeWidth="3.5" />
            <circle
              cx="268"
              cy="99"
              r="22"
              fill="none"
              stroke="#25875A"
              strokeWidth="3.5"
              pathLength={100}
              strokeDasharray="100"
              className="b02-ring"
              style={{ transformOrigin: '268px 99px', transform: 'rotate(-90deg)' }}
            />

            {/* Upload arrow transforming cleanly to confirmation checkmark */}
            <g className="b02-upload-arrow">
              <path d="M268 109V90M260.5 97l7.5-7.5 7.5 7.5" fill="none" stroke="#252525" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <path
              d="M258 99.5 L265 106.5 L278.5 92"
              fill="none"
              stroke="#25875A"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              strokeDasharray="100"
              className="b02-check"
            />
            <rect x="247" y="129" width="42" height="3.8" rx="0.8" fill="#D5CFC3" />
          </g>
        </>
      )}
    </OnlineStudioStage>
  );
}

/**
 * 03 — Online Screening & Selection (5.5s)
 * Warm-stone document queue -> brushed-silver & matte-charcoal screening display
 * with orange scan light bar -> champagne-gold-trimmed shortlist stack & green seal.
 * Zero scores, rankings, percentages, or fabricated names.
 */
export function OnlineSelectionAnimation() {
  return (
    <OnlineStudioStage
      stageClass="b03-sel"
      ariaLabel="Illustrative online screening workspace showing submitted documents scanned and shortlisted with verification seal"
    >
      {(ids) => (
        <>
          <StudioDais ids={ids} />

          {/* Contact shadows */}
          <ellipse cx="64" cy="160" rx="34" ry="10" fill={`url(#${ids.ao})`} />
          <ellipse cx="180" cy="160" rx="52" ry="13" fill={`url(#${ids.ao})`} />
          <ellipse cx="294" cy="160" rx="38" ry="10" fill={`url(#${ids.ao})`} />

          {/* Architectural hairline pathway */}
          <line x1="92" y1="106" x2="264" y2="106" stroke="#CFC8BC" strokeWidth="1.3" strokeDasharray="3.5 3.5" />

          {/* LEFT: Submitted Project Queue Tray */}
          <g className="b03-queue">
            <rect x="30" y="130" width="66" height="22" rx="2" fill="#E5E1D8" stroke="#CFC8BC" strokeWidth="0.9" />
            <rect x="34" y="124" width="58" height="8" rx="1.5" fill="#EFEBE3" stroke="#D5CFC3" strokeWidth="0.8" />
            <rect x="39" y="80" width="48" height="58" rx="2" fill={`url(#${ids.paper})`} stroke="#C5BEB0" strokeWidth="1" />
            <rect x="45" y="90" width="28" height="3.2" rx="0.6" fill="#746E64" />
            <rect x="45" y="98" width="35" height="2.4" rx="0.5" fill="#BDB6AA" />
            <rect x="45" y="105" width="24" height="2.4" rx="0.5" fill="#D2CCC1" />
          </g>

          {/* Moving submitted document gliding through screening interface */}
          <g className="b03-doc-pass">
            <rect x="40" y="72" width="50" height="64" rx="2" fill={`url(#${ids.paper})`} stroke="#B8B1A5" strokeWidth="1.2" />
            <rect x="47" y="82" width="30" height="3.4" rx="0.6" fill="#252525" />
            <rect x="47" y="90" width="36" height="18" rx="1" fill="#F8F6F0" stroke="#DCD7CE" strokeWidth="0.8" />
            <polyline points="50,104 59,96 68,101 79,93" fill="none" stroke="#B3262D" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="47" y="114" width="28" height="2.4" rx="0.5" fill="#8C867C" />
            <rect x="47" y="121" width="34" height="2.4" rx="0.5" fill="#BDB6AA" />
          </g>

          {/* CENTER: Brushed-Silver & Matte-Charcoal Screening Display */}
          <g className="b03-scanner">
            {/* Base extrusion */}
            <rect x="131" y="47" width="102" height="106" rx="5" fill="#BEB7AA" />
            {/* Brushed aluminium casing */}
            <rect x="127" y="43" width="102" height="106" rx="5" fill={`url(#${ids.metal})`} stroke="#A4A8AB" strokeWidth="1.2" />
            {/* Sleek matte-charcoal inner screen frame */}
            <rect x="134" y="50" width="88" height="92" rx="2.5" fill="#252525" />
            {/* Champagne-gold hairline accent along frame top */}
            <line x1="138" y1="53" x2="218" y2="53" stroke="#C5A05A" strokeWidth="1" opacity="0.7" />
            {/* Bright warm-ivory viewing panel */}
            <rect x="141" y="58" width="74" height="58" rx="1.5" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} />
            <rect x="148" y="66" width="38" height="3.5" rx="0.6" fill="#252525" />
            <rect x="148" y="75" width="58" height="22" rx="1" fill="#F3EFE7" stroke="#DCD7CE" strokeWidth="0.8" />
            <circle cx="163" cy="86" r="6" fill="none" stroke="#252525" strokeWidth="1.1" />
            <path d="M177 83h19M177 89h14" stroke="#B3262D" strokeWidth="1.3" strokeLinecap="round" />
            <rect x="148" y="103" width="44" height="2.8" rx="0.5" fill="#8C867C" />

            {/* Smooth horizontal amber scan light beam */}
            <rect x="141" y="60" width="74" height="6" fill="rgba(232,138,36,0.34)" className="b03-scan-beam" />
            <line x1="141" y1="63" x2="215" y2="63" stroke="#E88A24" strokeWidth="1.5" className="b03-scan-beam" />

            {/* Three neutral review checkboxes (no scores or rejection cues) */}
            {[0, 1, 2].map((i) => (
              <g key={i} className={`b03-chk b03-c${i + 1}`}>
                <rect x={144 + i * 24} y="123" width="18" height="12" rx="1.5" fill="#32312F" stroke="#57534E" strokeWidth="0.8" />
                <path d={`M${149 + i * 24} 129 l2.6 2.6 5.4-5.4`} fill="none" stroke="#E88A24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </g>

          {/* RIGHT: Champagne-Gold-Trimmed Shortlist Dossier Stack */}
          <g className="b03-shortlist">
            {/* Neutral pedestal tray */}
            <rect x="262" y="132" width="66" height="20" rx="2" fill="#E5E1D8" stroke="#CFC8BC" strokeWidth="0.9" />
            <rect x="262" y="132" width="66" height="2" fill="#C5A05A" />

            {/* Stacked dossiers */}
            <rect x="272" y="76" width="52" height="56" rx="2" fill="#D5CFC3" />
            <rect x="269" y="73" width="52" height="56" rx="2" fill={`url(#${ids.paper})`} stroke="#C5BEB0" strokeWidth="1" />
            <rect x="266" y="70" width="52" height="56" rx="2" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} stroke="#B8B1A5" strokeWidth="1.2" />
            <path d="M266 72a2 2 0 0 1 2-2h48a2 2 0 0 1 2 2v7H266Z" fill="#252525" />
            <line x1="266" y1="79" x2="318" y2="79" stroke="#C5A05A" strokeWidth="1.2" />
            <rect x="274" y="88" width="32" height="3.2" rx="0.6" fill="#252525" />
            <rect x="274" y="96" width="36" height="2.6" rx="0.5" fill="#8C867C" />
            <rect x="274" y="104" width="28" height="2.6" rx="0.5" fill="#BDB6AA" />
            <rect x="274" y="113" width="20" height="4.5" rx="0.8" fill="#25875A" opacity="0.88" />

            {/* Embossed Gold & Green Verification Seal */}
            <g className="b03-seal" style={{ transformOrigin: '292px 58px' }}>
              <circle cx="292" cy="58" r="13.5" fill={`url(#${ids.gold})`} stroke="#FDFBF7" strokeWidth="1.2" />
              <circle cx="292" cy="58" r="10" fill="#25875A" stroke="#FDFBF7" strokeWidth="1" />
              <path
                d="M287 58.2 L290.5 61.8 L297.5 54.4"
                fill="none"
                stroke="#FDFBF7"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                strokeDasharray="100"
                className="b03-seal-check"
              />
            </g>

            {/* Restrained outgoing signal arrow toward Phase 02 */}
            <path d="M292 155v22" stroke="#E88A24" strokeWidth="1.8" pathLength={100} strokeDasharray="100" className="b03-out-signal" />
            <polygon points="287.5,173 296.5,173 292,181" fill="#E88A24" className="b03-out-arrow" />
          </g>
        </>
      )}
    </OnlineStudioStage>
  );
}
