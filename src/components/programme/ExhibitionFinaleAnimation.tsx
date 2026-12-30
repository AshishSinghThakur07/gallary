import { useId } from 'react';
import { useStagePlayback } from './useStagePlayback';
import './exhibitionPhase.css';

/**
 * Stage 12 — D07–D08 Grand Prize Distribution & Closing Ceremony (12s unified sequence).
 * Light warm-ivory architectural auditorium (`#F8F6F0` / `#FDFBF7` / `#E9E3D8` / `#F2EFE8`),
 * fluted ivory columns, recessed marble arch, low-relief engineering legacy panels,
 * pleated burgundy curtains on gold rail, sculpted 3D-shaded championship gold trophy,
 * silver & bronze awards, draped ribbon medals, burgundy certificate holder, greenery planters.
 *
 * Dedicated panoramic desktop SVG (`960x410`) AND taller mobile SVG (`360x280`)
 * so text and sculptural details remain crisp at every viewport width.
 * Zero dark navy, zero triangular spotlights, zero grids, zero HUD labels, zero invented winners.
 */

interface CeremonyIds {
  paper: string;
  marble: string;
  marbleEdge: string;
  floor: string;
  gold: string;
  goldBody: string;
  goldInner: string;
  silver: string;
  bronze: string;
  burgundy: string;
  burgundyShade: string;
  ribbon: string;
  shadow: string;
  wash: string;
  sheen: string;
  grain: string;
  fabric: string;
  clipBowl: string;
  clipStage: string;
}

function CeremonyDefs({ ids }: { ids: CeremonyIds }) {
  return (
    <defs>
      {/* Fine matte paper & stone grain */}
      <filter id={ids.grain} x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="2" seed="14" result="n" />
        <feColorMatrix type="saturate" values="0" in="n" result="g" />
        <feComponentTransfer in="g" result="s">
          <feFuncA type="linear" slope="0.036" />
        </feComponentTransfer>
        <feBlend in="SourceGraphic" in2="s" mode="multiply" />
      </filter>

      {/* Woven burgundy drapery texture */}
      <filter id={ids.fabric} x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.16 1.2" numOctaves="2" seed="5" result="w" />
        <feColorMatrix type="saturate" values="0" in="w" result="g" />
        <feComponentTransfer in="g" result="s">
          <feFuncA type="linear" slope="0.075" />
        </feComponentTransfer>
        <feBlend in="SourceGraphic" in2="s" mode="multiply" />
      </filter>

      {/* Natural marble gradient */}
      <linearGradient id={ids.marble} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FAF8F3" />
        <stop offset="50%" stopColor="#F2EFE8" />
        <stop offset="100%" stopColor="#E6E0D5" />
      </linearGradient>
      <linearGradient id={ids.marbleEdge} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#DCD5C8" />
        <stop offset="100%" stopColor="#C8C0B2" />
      </linearGradient>
      <linearGradient id={ids.floor} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#EFEBE2" />
        <stop offset="100%" stopColor="#E3DCD0" />
      </linearGradient>

      {/* Warm ivory paper */}
      <linearGradient id={ids.paper} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#F1ECE2" />
      </linearGradient>

      {/* Sculptural polished championship gold (cylindrical lighting) */}
      <linearGradient id={ids.goldBody} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#9C7A33" />
        <stop offset="22%" stopColor="#D4AF37" />
        <stop offset="38%" stopColor="#F3E2A8" />
        <stop offset="56%" stopColor="#C5A05A" />
        <stop offset="82%" stopColor="#D8B65A" />
        <stop offset="100%" stopColor="#8C6C29" />
      </linearGradient>
      <linearGradient id={ids.gold} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E9D18D" />
        <stop offset="40%" stopColor="#D4AF37" />
        <stop offset="72%" stopColor="#C5A05A" />
        <stop offset="100%" stopColor="#947432" />
      </linearGradient>
      <linearGradient id={ids.goldInner} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#7A5C21" />
        <stop offset="55%" stopColor="#B89242" />
        <stop offset="100%" stopColor="#E5C878" />
      </linearGradient>

      {/* Brushed silver */}
      <linearGradient id={ids.silver} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#9B9FA2" />
        <stop offset="28%" stopColor="#DCE0E2" />
        <stop offset="52%" stopColor="#F5F6F6" />
        <stop offset="78%" stopColor="#BFC2C4" />
        <stop offset="100%" stopColor="#8E9295" />
      </linearGradient>

      {/* Sculpted architectural bronze */}
      <linearGradient id={ids.bronze} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#7D583F" />
        <stop offset="32%" stopColor="#C49A7A" />
        <stop offset="58%" stopColor="#D9B69A" />
        <stop offset="84%" stopColor="#A67B5B" />
        <stop offset="100%" stopColor="#6D4A33" />
      </linearGradient>

      {/* Burgundy ceremonial drapery folds */}
      <linearGradient id={ids.burgundy} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#5B191F" />
        <stop offset="26%" stopColor="#892B33" />
        <stop offset="52%" stopColor="#6A1E25" />
        <stop offset="78%" stopColor="#93323B" />
        <stop offset="100%" stopColor="#54171D" />
      </linearGradient>
      <linearGradient id={ids.burgundyShade} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="rgba(40,8,12,0.34)" />
        <stop offset="35%" stopColor="rgba(255,245,240,0.08)" />
        <stop offset="100%" stopColor="rgba(35,7,10,0.28)" />
      </linearGradient>
      <linearGradient id={ids.ribbon} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#C9353C" />
        <stop offset="50%" stopColor="#B3262D" />
        <stop offset="100%" stopColor="#78252C" />
      </linearGradient>

      {/* Warm neutral contact shadow (zero blue tint!) */}
      <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(62,53,42,0.26)" />
        <stop offset="60%" stopColor="rgba(62,53,42,0.1)" />
        <stop offset="100%" stopColor="rgba(62,53,42,0)" />
      </radialGradient>

      {/* Large diffused 4500K overhead daylight key wash */}
      <radialGradient id={ids.wash} cx="50%" cy="18%" r="68%">
        <stop offset="0%" stopColor="rgba(255,252,244,0.96)" />
        <stop offset="65%" stopColor="rgba(253,251,247,0.35)" />
        <stop offset="100%" stopColor="rgba(248,246,240,0)" />
      </radialGradient>

      {/* Restrained diagonal specular reflection sweep */}
      <linearGradient id={ids.sheen} x1="0%" y1="0%" x2="100%" y2="20%">
        <stop offset="0%" stopColor="rgba(255,255,255,0)" />
        <stop offset="46%" stopColor="rgba(255,252,240,0.72)" />
        <stop offset="54%" stopColor="rgba(255,252,240,0.72)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </linearGradient>
    </defs>
  );
}

/** Shared sculptural championship gold trophy (reused cleanly on desktop & mobile). */
function SculpturalGoldTrophy({
  cx,
  baseY,
  scale = 1,
  ids,
}: {
  cx: number;
  baseY: number;
  scale?: number;
  ids: CeremonyIds;
}) {
  return (
    <g transform={`translate(${cx}, ${baseY}) scale(${scale})`}>
      {/* Contact shadow under marble plinth */}
      <ellipse cx="0" cy="0" rx="50" ry="7.5" fill={`url(#${ids.shadow})`} />
      {/* Layered veined marble & gold base */}
      <rect x="-42" y="-14" width="84" height="14" rx="1.5" fill={`url(#${ids.marbleEdge})`} />
      <rect x="-45" y="-19" width="90" height="6" rx="1" fill={`url(#${ids.marble})`} filter={`url(#${ids.grain})`} stroke="#D8D1C4" strokeWidth="0.7" />
      <rect x="-34" y="-33" width="68" height="15" rx="1" fill={`url(#${ids.marble})`} filter={`url(#${ids.grain})`} stroke="#CFC8BA" strokeWidth="0.8" />
      {/* Champagne-gold engraved nameplate */}
      <rect x="-20" y="-29" width="40" height="7" rx="0.6" fill={`url(#${ids.gold})`} />
      <line x1="-12" y1="-25.5" x2="12" y2="-25.5" stroke="rgba(255,250,235,0.68)" strokeWidth="0.8" />
      {/* Gold collar step */}
      <ellipse cx="0" cy="-34" rx="22" ry="4" fill={`url(#${ids.goldBody})`} />
      <rect x="-18" y="-42" width="36" height="8" rx="1" fill={`url(#${ids.goldBody})`} />
      {/* Precision-machined fluted stem */}
      <path d="M-9 -42 Q-6 -64 -10 -78 L10 -78 Q6 -64 9 -42 Z" fill={`url(#${ids.goldBody})`} />
      <ellipse cx="0" cy="-60" rx="11.5" ry="3.6" fill={`url(#${ids.gold})`} stroke="#9E7E38" strokeWidth="0.6" />
      {/* Sculptural curved twin handles */}
      <path
        d="M-30 -128 C-56 -128, -56 -90, -28 -86 L-25 -93 C-44 -96, -45 -119, -28 -120 Z"
        fill={`url(#${ids.gold})`}
        stroke="#A4823B"
        strokeWidth="0.7"
      />
      <path
        d="M30 -128 C56 -128, 56 -90, 28 -86 L25 -93 C44 -96, 45 -119, 28 -120 Z"
        fill={`url(#${ids.gold})`}
        stroke="#A4823B"
        strokeWidth="0.7"
      />
      {/* Main 3D-shaded championship bowl */}
      <path
        d="M-34 -134 L34 -134 C34 -96, 20 -78, 0 -76 C-20 -78, -34 -96, -34 -134 Z"
        fill={`url(#${ids.goldBody})`}
        stroke="#A8883E"
        strokeWidth="0.8"
      />
      {/* Hollow interior elliptical rim */}
      <ellipse cx="0" cy="-134" rx="34" ry="6.2" fill={`url(#${ids.goldInner})`} stroke="#F2E1A6" strokeWidth="1" />
      {/* Subtle engraved innovation chevron relief across bowl */}
      <path d="M-20 -116 L0 -106 L20 -116 M-15 -106 L0 -98 L15 -106" fill="none" stroke="rgba(255,248,220,0.45)" strokeWidth="1.2" />
      {/* Clipped daylight specular sweep */}
      <clipPath id={ids.clipBowl}>
        <path d="M-34 -134 L34 -134 C34 -96, 20 -78, 0 -76 C-20 -78, -34 -96, -34 -134 Z" />
      </clipPath>
      <g clipPath={`url(#${ids.clipBowl})`}>
        <rect x="-42" y="-138" width="84" height="68" fill={`url(#${ids.sheen})`} className="fc-sheen" />
      </g>
    </g>
  );
}

/** Realistic pleated burgundy drapery wing (curved folds, zero rigid rectangles). */
function BurgundyCurtain({
  side,
  width,
  height,
  ids,
}: {
  side: 'left' | 'right';
  width: number;
  height: number;
  ids: CeremonyIds;
}) {
  const isLeft = side === 'left';
  // Gently scalloped bottom hem + soft curved inner swag edge
  const d = isLeft
    ? `M0 10 L${width} 10 Q${width - 14} ${height * 0.45}, ${width - 4} ${height - 14} Q${width * 0.72} ${height + 2}, ${width * 0.48} ${height - 10} Q${width * 0.24} ${height + 4}, 0 ${height - 8} Z`
    : `M${width} 10 L0 10 Q14 ${height * 0.45}, 4 ${height - 14} Q${width * 0.28} ${height + 2}, ${width * 0.52} ${height - 10} Q${width * 0.76} ${height + 4}, ${width} ${height - 8} Z`;

  return (
    <g className={isLeft ? 'fc-curtain-l' : 'fc-curtain-r'}>
      <path d={d} fill={`url(#${ids.burgundy})`} filter={`url(#${ids.fabric})`} />
      <path d={d} fill={`url(#${ids.burgundyShade})`} />
      {/* Soft vertical drapery fold highlights & shadow crevices */}
      {[0.18, 0.36, 0.54, 0.74].map((f) => {
        const x = isLeft ? width * f : width * (1 - f);
        return (
          <path
            key={f}
            d={`M${x} 10 Q${x + (isLeft ? -6 : 6)} ${height * 0.52}, ${x + (isLeft ? 3 : -3)} ${height - 10}`}
            fill="none"
            stroke="rgba(255,226,220,0.14)"
            strokeWidth="2.4"
          />
        );
      })}
      {/* Restrained champagne-gold inner braid hem */}
      <path
        d={
          isLeft
            ? `M${width - 2} 10 Q${width - 16} ${height * 0.45}, ${width - 6} ${height - 14}`
            : `M2 10 Q16 ${height * 0.45}, 6 ${height - 14}`
        }
        fill="none"
        stroke="#C5A05A"
        strokeWidth="2.6"
        opacity="0.72"
      />
    </g>
  );
}

function buildCeremonyIds(uid: string, prefix: 'd' | 'm'): CeremonyIds {
  const k = `${prefix}-${uid}`;
  return {
    paper: `fc-p-${k}`,
    marble: `fc-m-${k}`,
    marbleEdge: `fc-me-${k}`,
    floor: `fc-f-${k}`,
    gold: `fc-g-${k}`,
    goldBody: `fc-gb-${k}`,
    goldInner: `fc-gi-${k}`,
    silver: `fc-s-${k}`,
    bronze: `fc-br-${k}`,
    burgundy: `fc-bu-${k}`,
    burgundyShade: `fc-bs-${k}`,
    ribbon: `fc-r-${k}`,
    shadow: `fc-sh-${k}`,
    wash: `fc-w-${k}`,
    sheen: `fc-sn-${k}`,
    grain: `fc-gr-${k}`,
    fabric: `fc-fa-${k}`,
    clipBowl: `fc-cb-${k}`,
    clipStage: `fc-cs-${k}`,
  };
}

export function PrizeClosingFinaleAnimation() {
  const uid = useId().replace(/:/g, '');
  const { ref, reduced, hasEntered, inView, playSeed, replay, onKeyDown } = useStagePlayback(0.2);

  // Separate ID namespaces so display:none desktop <defs> never shadow mobile <defs>
  const ids = buildCeremonyIds(uid, 'd');
  const mIds = buildCeremonyIds(uid, 'm');

  return (
    <div
      ref={ref}
      role={reduced ? 'img' : 'button'}
      tabIndex={reduced ? undefined : 0}
      aria-label={reduced ? 'RRGI TECHEXPO awards and closing ceremony' : 'Replay RRGI TECHEXPO Awards & Closing Ceremony Celebrating Innovation'}
      data-entered={hasEntered ? 'true' : 'false'}
      data-inview={inView ? 'true' : 'false'}
      onPointerEnter={event => { if (event.pointerType === 'mouse') replay(); }}
      onClick={reduced ? undefined : replay}
      onKeyDown={onKeyDown}
      className="fc-stage relative w-full h-full flex items-center justify-center [&[role=button]]:cursor-pointer bg-[#F8F6F0] outline-none focus-visible:outline-2 focus-visible:outline-[#E88A24] focus-visible:outline-offset-[-2px]"
    >
      {/* DESKTOP & TABLET PANORAMIC 21:9 AUDITORIUM (`960 x 410`) */}
      <svg
        key={`d-${playSeed}`}
        viewBox="0 0 960 410"
        className="hidden sm:block w-full h-full select-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <CeremonyDefs ids={ids} />

        {/* Subtle 2-3% cinematic push-in camera wrapper */}
        <g className="fc-camera" style={{ transformOrigin: '480px 210px' }}>
          {/* Bright warm ivory auditorium backdrop */}
          <rect x="0" y="0" width="960" height="410" fill="#FDFBF7" />
          <ellipse cx="480" cy="60" rx="460" ry="180" fill={`url(#${ids.wash})`} />

          {/* Architectural wall paneling & curved marble ceremonial arch */}
          <g className="fc-arch">
            <rect x="112" y="14" width="736" height="292" fill={`url(#${ids.marble})`} filter={`url(#${ids.grain})`} stroke="#E0D9CD" strokeWidth="1" />
            {/* Recessed concentric ceremonial arch */}
            <path d="M248 306 V152 A232 132 0 0 1 712 152 V306 Z" fill="#FAF8F4" stroke="#DED7CA" strokeWidth="1.2" />
            <path d="M266 306 V156 A214 118 0 0 1 694 156 V306 Z" fill="none" stroke="#C5A05A" strokeWidth="1" opacity="0.65" />

            {/* Subtle embossed engineering legacy low-relief panels (left & right recessed arches) */}
            <g className="fc-legacy" fill="none" stroke="#D5CEC0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              {/* Left relief: wind turbine & gear teeth */}
              <circle cx="196" cy="148" r="22" opacity="0.7" />
              <line x1="196" y1="148" x2="196" y2="190" />
              <path d="M196 148 L184 128 M196 148 L215 154 M196 148 L183 162" />
              <circle cx="196" cy="236" r="18" strokeDasharray="5 4" />
              <circle cx="196" cy="236" r="8" />
              {/* Right relief: bridge cables & PCB trace */}
              <path d="M736 170h56M752 138v34M776 138v34" />
              <path d="M752 141 L738 170 M776 141 L790 170 M752 141 L764 170 M776 141 L764 170" strokeWidth="1.1" />
              <path d="M742 222h18v16h24v12" />
              <circle cx="742" cy="222" r="3" />
              <circle cx="784" cy="250" r="3" />
            </g>

            {/* 6 Fluted ivory architectural columns (3 left, 3 right) */}
            {[124, 152, 224, 708, 780, 808].map((cx) => (
              <g key={cx}>
                <rect x={cx} y="24" width="24" height="282" fill={`url(#${ids.paper})`} stroke="#DDD6C9" strokeWidth="0.9" />
                <line x1={cx + 7} y1="32" x2={cx + 7} y2="296" stroke="#E8E3D8" strokeWidth="1" />
                <line x1={cx + 12} y1="32" x2={cx + 12} y2="296" stroke="#E8E3D8" strokeWidth="1" />
                <line x1={cx + 17} y1="32" x2={cx + 17} y2="296" stroke="#E8E3D8" strokeWidth="1" />
                <rect x={cx - 3} y="298" width="30" height="8" fill="#E3DDD1" />
                <rect x={cx - 3} y="18" width="30" height="7" fill="#E3DDD1" />
                <line x1={cx - 3} y1="25" x2={cx + 27} y2="25" stroke="#C5A05A" strokeWidth="1" opacity="0.7" />
              </g>
            ))}

            {/* Two understated architectural greenery planters */}
            {[258, 676].map((tx) => (
              <g key={tx}>
                <rect x={tx} y="274" width="26" height="32" fill="#E5E1D8" stroke="#CFC8BC" strokeWidth="0.9" />
                <ellipse cx={tx + 13} cy="264" rx="13" ry="10" fill="#63785B" />
                <ellipse cx={tx + 8} cy="259" rx="8" ry="8" fill="#718568" />
                <ellipse cx={tx + 18} cy="260" rx="7.5" ry="7.5" fill="#829678" />
              </g>
            ))}

            {/* 3D stepped marble / travertine stage flooring */}
            <rect x="0" y="306" width="960" height="22" fill={`url(#${ids.floor})`} />
            <line x1="0" y1="306" x2="960" y2="306" stroke="#D5CEC0" strokeWidth="1.2" />
            <rect x="0" y="328" width="960" height="8" fill="#D8D0C2" />
            <rect x="0" y="336" width="960" height="74" fill="#EFEBE2" filter={`url(#${ids.grain})`} />
            <line x1="0" y1="336" x2="960" y2="336" stroke="#C9C1B3" strokeWidth="1" />
            {/* Subtle perspective stone seams */}
            {[160, 320, 480, 640, 800].map((x) => (
              <line key={x} x1={x} y1="336" x2={x + (x - 480) * 0.14} y2="410" stroke="#DDD6C9" strokeWidth="1" />
            ))}
          </g>

          {/* RRGI TECHEXPO Institutional Identity Wordmark inside recessed arch */}
          <g className="fc-brand">
            <text
              x="480"
              y="92"
              textAnchor="middle"
              fontSize="26"
              fontFamily="var(--font-display, sans-serif)"
              fontWeight="700"
              fill="#252525"
              letterSpacing="5.5"
            >
              RRGI TECHEXPO
            </text>
            <line x1="376" y1="108" x2="584" y2="108" stroke="#B3262D" strokeWidth="2" pathLength={100} strokeDasharray="100" className="fc-brand-rule" />
            <text x="480" y="126" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#746E64" letterSpacing="2.4">
              AWARDS &amp; CLOSING CEREMONY
            </text>
          </g>

          {/* Central Raised Marble Presentation Platform + Sculptural Gold Trophy */}
          <g className="fc-center-platform">
            <ellipse cx="480" cy="316" rx="134" ry="12" fill={`url(#${ids.shadow})`} />
            <rect x="372" y="294" width="216" height="18" fill={`url(#${ids.marbleEdge})`} />
            <rect x="364" y="286" width="232" height="9" fill={`url(#${ids.marble})`} filter={`url(#${ids.grain})`} stroke="#D5CEC0" strokeWidth="0.8" />
            <rect x="364" y="286" width="232" height="2" fill="#C5A05A" />
          </g>
          <g className="fc-trophy" style={{ transformOrigin: '480px 286px' }}>
            <SculpturalGoldTrophy cx={480} baseY={286} scale={0.96} ids={ids} />
          </g>

          {/* LEFT SIDE PRESENTATION TABLE: Silver Spire Award + Burgundy Certificate Holder */}
          <g className="fc-awards-l">
            <ellipse cx="326" cy="314" rx="56" ry="8" fill={`url(#${ids.shadow})`} />
            <rect x="278" y="284" width="96" height="26" fill={`url(#${ids.marble})`} stroke="#D5CEC0" strokeWidth="0.9" />
            <rect x="274" y="279" width="104" height="6" fill={`url(#${ids.gold})`} opacity="0.85" />
            {/* Brushed Silver Contemporary Award */}
            <rect x="288" y="268" width="26" height="11" fill="#E3E5E7" stroke="#AEB2B5" strokeWidth="0.7" />
            <polygon points="301,208 313,268 289,268" fill={`url(#${ids.silver})`} stroke="#A6AAAC" strokeWidth="0.7" />
            <circle cx="301" cy="224" r="7" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.8" />
            {/* Burgundy Certificate Folder + Crisp Ivory Certificate */}
            <rect x="322" y="232" width="46" height="47" rx="1.5" fill="#78252C" stroke="#5A1A20" strokeWidth="0.8" />
            <rect x="327" y="236" width="38" height="40" fill={`url(#${ids.paper})`} filter={`url(#${ids.grain})`} />
            <rect x="333" y="244" width="26" height="3.5" fill="#252525" />
            <rect x="333" y="252" width="20" height="2" fill="#9E988F" />
            <rect x="333" y="258" width="24" height="2" fill="#C4BEB4" />
            <circle cx="355" cy="268" r="4.5" fill={`url(#${ids.gold})`} />
          </g>

          {/* RIGHT SIDE PRESENTATION TABLE: Sculptural Bronze Award + Draped Medals */}
          <g className="fc-awards-r">
            <ellipse cx="634" cy="314" rx="56" ry="8" fill={`url(#${ids.shadow})`} />
            <rect x="586" y="284" width="96" height="26" fill={`url(#${ids.marble})`} stroke="#D5CEC0" strokeWidth="0.9" />
            <rect x="582" y="279" width="104" height="6" fill={`url(#${ids.gold})`} opacity="0.85" />
            {/* Bronze Contemporary Award */}
            <rect x="642" y="268" width="26" height="11" fill="#E6E0D5" stroke="#B89E82" strokeWidth="0.7" />
            <path d="M655 216 C666 232, 666 256, 655 268 C644 256, 644 232, 655 216 Z" fill={`url(#${ids.bronze})`} stroke="#8C684C" strokeWidth="0.7" />
            {/* Two Ceremonial Medals on angled velvet/red ribbons */}
            {[602, 624].map((mx, i) => (
              <g key={mx}>
                <path d={`M${mx - 7} 234 L${mx} 256 L${mx + 3} 256 L${mx - 3} 234 Z`} fill={`url(#${ids.ribbon})`} />
                <path d={`M${mx + 7} 234 L${mx} 256 L${mx - 3} 256 L${mx + 3} 234 Z`} fill={`url(#${ids.ribbon})`} />
                <circle cx={mx} cy="266" r="10.5" fill={i === 0 ? `url(#${ids.gold})` : `url(#${ids.silver})`} stroke={i === 0 ? '#A8873D' : '#95999C'} strokeWidth="0.9" />
                <circle cx={mx} cy="266" r="7" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.9" />
              </g>
            ))}
          </g>

          {/* Subtle champagne-gold floating atmospheric motes (zero fireworks/confetti) */}
          {[
            [396, 178, 2.0, 'fc-p1'],
            [442, 152, 1.8, 'fc-p2'],
            [518, 156, 2.1, 'fc-p3'],
            [564, 186, 1.7, 'fc-p4'],
            [480, 144, 1.6, 'fc-p2'],
          ].map(([cx, cy, r, cls]) => (
            <circle key={`${cx}-${cy}`} cx={cx as number} cy={cy as number} r={r as number} fill="#C5A05A" className={`fc-mote ${cls as string}`} />
          ))}

          {/* Grand closing editorial message on the clean travertine step apron */}
          <text
            x="480"
            y="378"
            textAnchor="middle"
            fontSize="20"
            fontFamily="serif"
            fontStyle="italic"
            fill="#252525"
            letterSpacing="0.8"
            className="fc-closing-msg"
          >
            Celebrating Innovation.
          </text>
        </g>

        {/* Rich Burgundy Ceremonial Curtains parting smoothly to outer edges */}
        <clipPath id={ids.clipStage}>
          <rect x="0" y="10" width="960" height="398" />
        </clipPath>
        <g clipPath={`url(#${ids.clipStage})`}>
          <BurgundyCurtain side="left" width={480} height={314} ids={ids} />
          <g transform="translate(480, 0)">
            <BurgundyCurtain side="right" width={480} height={314} ids={ids} />
          </g>
        </g>

        {/* Brushed champagne-gold curtain rail & finials */}
        <rect x="0" y="4" width="960" height="8" fill={`url(#${ids.gold})`} />
        <line x1="0" y1="6" x2="960" y2="6" stroke="rgba(255,250,232,0.55)" strokeWidth="1" />
      </svg>

      {/* DEDICATED MOBILE COMPOSITION (`<640px`, edge-to-edge `360 x 225` with isolated <defs>) */}
      <svg
        key={`m-${playSeed}`}
        viewBox="0 0 360 225"
        className="sm:hidden w-full h-full select-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <CeremonyDefs ids={mIds} />
        <rect x="0" y="0" width="360" height="225" fill="#FDFBF7" />
        <ellipse cx="180" cy="36" rx="170" ry="70" fill={`url(#${mIds.wash})`} />
        {/* Recessed arch & marble floor */}
        <path d="M54 176 V92 A126 78 0 0 1 306 92 V176 Z" fill={`url(#${mIds.marble})`} stroke="#DED7CA" strokeWidth="1" />
        <path d="M68 176 V96 A112 66 0 0 1 292 96 V176 Z" fill="none" stroke="#C5A05A" strokeWidth="0.9" opacity="0.65" />
        <rect x="0" y="176" width="360" height="49" fill="#EFEBE2" />
        <line x1="0" y1="176" x2="360" y2="176" stroke="#D5CEC0" strokeWidth="1" />

        {/* Outer narrow burgundy drapes framing mobile viewport cleanly */}
        <path d="M0 8 L40 8 Q32 96, 36 178 L0 182 Z" fill={`url(#${mIds.burgundy})`} />
        <path d="M360 8 L320 8 Q328 96, 324 178 L360 182 Z" fill={`url(#${mIds.burgundy})`} />
        <rect x="0" y="3" width="360" height="6" fill={`url(#${mIds.gold})`} />

        {/* Crisp readable wordmark seated cleanly inside arch */}
        <text x="180" y="66" textAnchor="middle" fontSize="11.5" fontFamily="var(--font-display, sans-serif)" fontWeight="700" fill="#252525" letterSpacing="1.8">
          RRGI TECHEXPO
        </text>
        <line x1="134" y1="73" x2="226" y2="73" stroke="#B3262D" strokeWidth="1.5" />

        {/* Prominent central gold trophy + compact flanking awards */}
        <SculpturalGoldTrophy cx={180} baseY={176} scale={0.68} ids={mIds} />
        <g transform="translate(88, 176)">
          <rect x="-12" y="-10" width="24" height="10" fill="#E3E5E7" stroke="#AEB2B5" strokeWidth="0.6" />
          <polygon points="0,-40 10,-10 -10,-10" fill={`url(#${mIds.silver})`} />
        </g>
        <g transform="translate(272, 176)">
          <rect x="-16" y="-26" width="32" height="26" rx="1" fill="#78252C" />
          <rect x="-12" y="-22" width="24" height="18" fill={`url(#${mIds.paper})`} />
          <circle cx="0" cy="-13" r="3.4" fill={`url(#${mIds.gold})`} />
        </g>

        <text x="180" y="204" textAnchor="middle" fontSize="12.5" fontFamily="serif" fontStyle="italic" fill="#252525" letterSpacing="0.5">
          Celebrating Innovation.
        </text>
      </svg>
    </div>
  );
}
