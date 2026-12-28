import { ILLUSTRATION_PALETTE } from '../config/illustrationConfig';
import type { IllustrationDefinition } from '../types/illustration.types';

export interface IllustrationFallbackProps {
  definition: IllustrationDefinition;
  mode?: 'loading' | 'static';
}

/**
 * Premium static architectural vector diagram displayed when WebGL is
 * unavailable or while the lazy illustration canvas initializes.
 * Shows the completed Computing & AI composition: motherboard, seated
 * processor package, copper traces, and four-layer conceptual neural network.
 */
export function IllustrationFallback({
  definition,
  mode = 'static',
}: IllustrationFallbackProps) {
  return (
    <div
      role="img"
      aria-label={definition.accessibilityDescription}
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background: `radial-gradient(ellipse at 32% 28%, ${ILLUSTRATION_PALETTE.bgHorizon} 0%, ${ILLUSTRATION_PALETTE.bgMid} 52%, ${ILLUSTRATION_PALETTE.bgOuter} 100%)`,
      }}
    >
      {definition.id === 'energy-sustainability' ? (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
          {/* Compact green architectural terrain base */}
          <polygon points="320,224 548,286 320,348 92,286" fill="#6E8263" />
          <polygon points="92,286 320,348 320,362 92,300" fill="#2A3038" />
          <polygon points="548,286 320,348 320,362 548,300" fill="#343A43" />
          {/* Energy flow ribbons */}
          <polyline points="164,264 294,258 358,256 456,266" fill="none" stroke="#FF8500" strokeWidth="3" strokeOpacity="0.85" />
          <polyline points="262,292 294,258" fill="none" stroke="#FF8500" strokeWidth="2.5" strokeOpacity="0.8" />
          {/* Wind turbine left */}
          <line x1="164" y1="264" x2="164" y2="128" stroke="#F7F4EC" strokeWidth="9" />
          <circle cx="164" cy="128" r="8" fill="#A8AFB8" />
          <line x1="164" y1="128" x2="164" y2="68" stroke="#F7F4EC" strokeWidth="6" strokeLinecap="round" />
          <line x1="164" y1="128" x2="216" y2="158" stroke="#F7F4EC" strokeWidth="6" strokeLinecap="round" />
          <line x1="164" y1="128" x2="112" y2="158" stroke="#F7F4EC" strokeWidth="6" strokeLinecap="round" />
          {/* Solar panel array */}
          <polygon points="222,272 290,256 306,274 238,292" fill="#28476B" stroke="#A8AFB8" strokeWidth="2" />
          {/* Converter & Battery Storage */}
          <rect x="282" y="228" width="28" height="34" rx="2" fill="#303743" />
          <rect x="332" y="214" width="44" height="48" rx="3" fill="#DCE1E6" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="340" y={248 - i * 8} width="28" height="5" fill="#FF8500" />
          ))}
          {/* Miniature illuminated sustainable buildings */}
          <rect x="424" y="182" width="46" height="86" fill="#E7E2D6" />
          <rect x="424" y="176" width="46" height="7" fill="#2B333E" />
          {[198, 222, 246].map((wy) => (
            <rect key={wy} x="432" y={wy} width="30" height="8" fill="#F5CE86" />
          ))}
          <rect x="478" y="214" width="38" height="54" fill="#E7E2D6" />
          <rect x="484" y="228" width="26" height="7" fill="#F5CE86" />
          <rect x="484" y="246" width="26" height="7" fill="#F5CE86" />
        </svg>
      ) : definition.id === 'biotechnology-healthcare' ? (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
          {/* Left: Clean Compound Optical Microscope */}
          <rect x="130" y="302" width="146" height="22" rx="4" fill="#E8EBEF" />
          <rect x="150" y="138" width="28" height="166" rx="4" fill="#E8EBEF" />
          <rect x="150" y="122" width="112" height="28" rx="4" fill="#E8EBEF" />
          <line x1="238" y1="82" x2="220" y2="128" stroke="#303743" strokeWidth="14" strokeLinecap="round" />
          <rect x="218" y="150" width="38" height="34" rx="2" fill="#A8AFB8" />
          <rect x="180" y="216" width="98" height="10" rx="2" fill="#303743" />
          <ellipse cx="229" cy="212" rx="24" ry="4" fill="#79BFC5" opacity="0.8" />
          <circle cx="164" cy="256" r="14" fill="#303743" stroke="#A8AFB8" strokeWidth="3" />
          {/* Optical Transition Ring */}
          <circle cx="322" cy="200" r="32" fill="none" stroke="#79BFC5" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.55" />
          {/* Right: Complementary B-DNA Double Helix */}
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const y = 104 + i * 28;
              const dx = Math.sin(i * 0.85) * 44;
              return (
                <g key={i}>
                  <line x1={460 - dx} y1={y} x2={460} y2={y} stroke={i % 2 === 0 ? '#79BFC5' : '#D9A76C'} strokeWidth="4" />
                  <line x1={460} y1={y} x2={460 + dx} y2={y} stroke={i % 2 === 0 ? '#B77D89' : '#E8EBEF'} strokeWidth="4" />
                  <circle cx={460 - dx} cy={y} r="6.5" fill="#408B83" />
                  <circle cx={460 + dx} cy={y} r="6.5" fill="#527EA8" />
                </g>
              );
            })}
            <ellipse cx="460" cy="196" rx="68" ry="12" fill="none" stroke="#FF8500" strokeWidth="2.4" opacity="0.85" />
          </g>
        </svg>
      ) : definition.id === 'civil-engineering' ? (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
          {/* Terrain strata & recessed river channel */}
          <rect x="64" y="294" width="512" height="32" fill="#3C4148" />
          <rect x="64" y="274" width="512" height="20" fill="#5B5649" />
          <rect x="64" y="246" width="138" height="28" fill="#5B5649" />
          <rect x="438" y="246" width="138" height="28" fill="#5B5649" />
          <rect x="64" y="240" width="138" height="7" fill="#777D68" />
          <rect x="438" y="240" width="138" height="7" fill="#777D68" />
          <rect x="202" y="264" width="236" height="10" fill="#39556E" />
          {/* Foundation pile caps & piles */}
          <rect x="172" y="264" width="54" height="54" fill="#8F918D" opacity="0.6" />
          <rect x="414" y="264" width="54" height="54" fill="#8F918D" opacity="0.6" />
          {/* Stay cables */}
          <g stroke="#C2C8D0" strokeWidth="1.4" opacity="0.9">
            {[232, 256, 280, 304].map((dx, i) => (
              <line key={`cl-${dx}`} x1="199" y1={108 + i * 16} x2={dx} y2="218" />
            ))}
            {[166, 144, 122, 100].map((dx, i) => (
              <line key={`cls-${dx}`} x1="199" y1={108 + i * 16} x2={dx} y2="218" />
            ))}
            {[408, 384, 360, 336].map((dx, i) => (
              <line key={`cr-${dx}`} x1="441" y1={108 + i * 16} x2={dx} y2="218" />
            ))}
            {[474, 496, 518, 540].map((dx, i) => (
              <line key={`crs-${dx}`} x1="441" y1={108 + i * 16} x2={dx} y2="218" />
            ))}
          </g>
          {/* Twin reinforced-concrete pylons */}
          <rect x="189" y="92" width="20" height="172" fill="#B8B9B5" />
          <rect x="431" y="92" width="20" height="172" fill="#B8B9B5" />
          {/* Bridge deck & restrained load path */}
          <rect x="76" y="218" width="488" height="12" fill="#343A40" />
          <rect x="76" y="230" width="488" height="7" fill="#89939F" />
          <line x1="76" y1="230" x2="564" y2="230" stroke="#FF8500" strokeWidth="2.5" opacity="0.82" />
          <line x1="199" y1="108" x2="199" y2="264" stroke="#FF8500" strokeWidth="2.5" opacity="0.7" />
          <line x1="441" y1="108" x2="441" y2="264" stroke="#FF8500" strokeWidth="2.5" opacity="0.7" />
          {/* Scale vehicle */}
          <rect x="298" y="209" width="28" height="9" rx="2" fill="#F7F4EC" />
        </svg>
      ) : definition.id === 'electronics-communication' ? (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
          {/* TX muted-green embedded development board */}
          <polygon points="228,176 380,236 228,312 76,252" fill="#244138" stroke="#526C91" strokeOpacity="0.6" />
          <polygon points="76,252 228,312 228,324 76,264" fill="#152822" />
          <polygon points="380,236 228,312 228,324 380,248" fill="#1A322B" />
          {/* Copper traces */}
          <polyline points="148,250 198,246 254,228 298,224" fill="none" stroke="#B77B48" strokeWidth="2.2" />
          <polyline points="178,246 208,246" fill="none" stroke="#FF8500" strokeWidth="2.6" strokeLinecap="round" />
          {/* MCU package + pins */}
          <polygon points="218,222 260,238 218,256 176,238" fill="#222832" stroke="#A8AFB8" strokeWidth="1" />
          {/* RF shield */}
          <polygon points="292,202 336,218 292,236 248,218" fill="#A8AFB8" stroke="#222832" strokeWidth="0.8" />
          {/* TX antenna */}
          <rect x="318" y="112" width="10" height="96" rx="2" fill="#303743" />
          <circle cx="323" cy="112" r="5" fill="#FF8500" />
          {/* RX receiver board */}
          <polygon points="502,198 576,226 502,262 428,234" fill="#244138" stroke="#526C91" strokeOpacity="0.6" />
          <polygon points="428,234 502,262 502,272 428,244" fill="#152822" />
          <polygon points="576,226 502,262 502,272 576,236" fill="#1A322B" />
          <rect x="466" y="128" width="9" height="86" rx="2" fill="#303743" />
          <circle cx="470.5" cy="128" r="4.5" fill="#FF8500" />
          <circle cx="524" cy="236" r="4" fill="#FF8500" />
          {/* Restrained wireless wavefront arcs */}
          <path d="M 346 98 A 40 40 0 0 1 346 164" fill="none" stroke="#FF8500" strokeWidth="1.8" strokeOpacity="0.8" />
          <path d="M 372 86 A 64 64 0 0 1 372 178" fill="none" stroke="#FF8500" strokeWidth="1.6" strokeOpacity="0.62" />
          <path d="M 400 76 A 88 88 0 0 1 400 190" fill="none" stroke="#FF8500" strokeWidth="1.4" strokeOpacity="0.45" />
          <path d="M 428 68 A 108 108 0 0 1 428 198" fill="none" stroke="#FFB15C" strokeWidth="1.2" strokeOpacity="0.3" />
        </svg>
      ) : definition.id === 'mechanical-engineering' ? (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
          {/* Base stand */}
          <rect x="132" y="294" width="330" height="22" rx="3" fill="#2B323D" stroke="#89939F" strokeWidth="1" />
          <rect x="240" y="302" width="84" height="5" rx="1" fill="#FF8500" />
          {/* Cutaway engine block rear */}
          <rect x="150" y="138" width="286" height="156" rx="4" fill="#252C37" stroke="#526C91" strokeOpacity="0.45" />
          {/* Cylinder head & orange cam bar */}
          <rect x="142" y="102" width="302" height="36" rx="3" fill="#A1A9B3" />
          <rect x="154" y="84" width="278" height="18" rx="2" fill="#303743" />
          <rect x="166" y="84" width="254" height="4" fill="#FF8500" />
          {/* Four inline cutaway pistons + connecting rods */}
          {[192, 260, 328, 396].map((px, i) => {
            const topY = i === 0 || i === 3 ? 156 : 196;
            const pinY = i === 0 || i === 3 ? 250 : 272;
            return (
              <g key={px}>
                <line x1={px} y1={topY + 26} x2={px} y2={pinY} stroke="#5B6470" strokeWidth="10" strokeLinecap="round" />
                <circle cx={px} cy={pinY} r="7" fill="#B77B48" />
                <rect x={px - 22} y={topY} width="44" height="36" rx="2" fill="#C7CED6" stroke="#222831" strokeWidth="0.8" />
                <line x1={px - 22} y1={topY + 9} x2={px + 22} y2={topY + 9} stroke="#222831" strokeWidth="2" />
                <line x1={px - 22} y1={topY + 16} x2={px + 22} y2={topY + 16} stroke="#222831" strokeWidth="2" />
              </g>
            );
          })}
          {/* Crankshaft centerline */}
          <line x1="126" y1="262" x2="462" y2="262" stroke="#8D97A3" strokeWidth="12" strokeLinecap="round" />
          {/* Intermeshing 18T / 24T front steel timing gears */}
          <circle cx="468" cy="256" r="36" fill="none" stroke="#8E98A4" strokeWidth="12" strokeDasharray="8 5" />
          <circle cx="468" cy="256" r="24" fill="#2B323D" stroke="#FF8500" strokeWidth="2" />
          <circle cx="520" cy="196" r="46" fill="none" stroke="#6A7482" strokeWidth="12" strokeDasharray="9 5" />
          <circle cx="520" cy="196" r="30" fill="#2B323D" stroke="#A8AFB8" strokeWidth="2" />
        </svg>
      ) : definition.id === 'robotics-mechatronics' ? (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
          {/* Workstation isometric deck */}
          <polygon
            points="320,218 528,284 320,348 112,284"
            fill="#202734"
            stroke="#526C91"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          <polygon points="112,284 320,348 320,360 112,296" fill="#101827" />
          <polygon points="528,284 320,348 320,360 528,296" fill="#172238" />
          {/* Pickup pad */}
          <polygon points="392,268 446,285 392,302 338,285" fill="#3A4352" stroke="#89939F" strokeWidth="0.9" />
          {/* Assembly fixture + placed workpiece */}
          <polygon points="392,232 446,249 392,266 338,249" fill="#3A4352" stroke="#B77B48" strokeWidth="1" />
          <polygon points="392,216 414,224 392,232 370,224" fill="#C9D0D8" />
          <polygon points="370,224 392,232 392,248 370,240" fill="#89939F" />
          <polygon points="414,224 392,232 392,248 414,240" fill="#6D7682" />
          <circle cx="422" cy="256" r="3" fill="#FF8500" />
          {/* 6-axis industrial robotic arm */}
          <polygon points="224,254 276,271 224,288 172,271" fill="#303743" stroke="#89939F" strokeWidth="1" />
          <rect x="206" y="218" width="36" height="44" rx="4" fill="#303743" />
          <ellipse cx="224" cy="260" rx="22" ry="7" fill="none" stroke="#FF8500" strokeWidth="1.6" />
          <line x1="224" y1="224" x2="262" y2="112" stroke="#FF8500" strokeWidth="22" strokeLinecap="round" />
          <line x1="262" y1="112" x2="392" y2="136" stroke="#303743" strokeWidth="17" strokeLinecap="round" />
          <line x1="262" y1="112" x2="392" y2="136" stroke="#FF8500" strokeWidth="8" strokeLinecap="round" />
          <circle cx="224" cy="224" r="14" fill="#A8AFB8" stroke="#101827" strokeWidth="2" />
          <circle cx="262" cy="112" r="12" fill="#A8AFB8" stroke="#101827" strokeWidth="2" />
          <circle cx="392" cy="136" r="9" fill="#89939F" />
          {/* Wrist & parallel gripper */}
          <rect x="384" y="136" width="16" height="32" rx="2" fill="#303743" />
          <rect x="372" y="168" width="40" height="10" rx="1" fill="#303743" />
          <rect x="376" y="178" width="5" height="22" fill="#A8AFB8" />
          <rect x="403" y="178" width="5" height="22" fill="#A8AFB8" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 640 400"
          className="w-[88%] max-w-[560px] h-auto"
          aria-hidden="true"
        >
        <defs>
          <linearGradient id="ia-pcb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D2C46" />
            <stop offset="100%" stopColor="#121C2E" />
          </linearGradient>
          <linearGradient id="ia-ihs" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C8CFD7" />
            <stop offset="100%" stopColor="#8E97A4" />
          </linearGradient>
        </defs>

        {/* Subtle reference crosshair */}
        <line x1="60" y1="312" x2="580" y2="312" stroke="#526C91" strokeOpacity="0.22" strokeWidth="1" />

        {/* Isometric motherboard base */}
        <polygon
          points="320,168 536,248 320,330 104,248"
          fill="url(#ia-pcb)"
          stroke="#526C91"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
        <polygon points="104,248 320,330 320,340 104,258" fill="#101827" />
        <polygon points="536,248 320,330 320,340 536,258" fill="#172238" />

        {/* Copper circuit trace buses */}
        <g stroke="#B77B48" strokeWidth="1.5" strokeOpacity="0.85" fill="none">
          <polyline points="200,248 250,248 272,256" />
          <polyline points="216,262 258,262 280,270" />
          <polyline points="370,256 410,270 462,250" />
          <polyline points="382,248 424,262 478,242" />
        </g>
        {/* Active orange pulse highlights */}
        <g stroke="#FF8500" strokeWidth="2" strokeLinecap="round">
          <line x1="228" y1="248" x2="246" y2="248" />
          <line x1="402" y1="266" x2="424" y2="258" />
        </g>

        {/* DIMM memory rails */}
        <g fill="#2B3648" stroke="#8F9BA8" strokeWidth="0.8">
          <polygon points="392,218 468,246 460,250 384,222" />
          <polygon points="410,210 486,238 478,242 402,214" />
        </g>
        <line x1="400" y1="218" x2="454" y2="238" stroke="#FF8500" strokeWidth="1.6" />

        {/* Seated processor socket & brushed aluminum IHS */}
        <polygon
          points="320,198 386,222 320,248 254,222"
          fill="#222C3B"
          stroke="#A8AFB8"
          strokeWidth="1"
        />
        <polygon
          points="320,192 368,210 320,228 272,210"
          fill="url(#ia-ihs)"
          stroke="#F7F4EC"
          strokeWidth="0.7"
          strokeOpacity="0.6"
        />
        <polygon points="272,210 320,228 320,235 272,217" fill="#7D8693" />
        <polygon points="368,210 320,228 320,235 368,217" fill="#636D7A" />
        <circle cx="362" cy="236" r="2.6" fill="#FF8500" />

        {/* Vertical filaments connecting processor to conceptual neural layers */}
        <g stroke="#FFB15C" strokeWidth="0.9" strokeOpacity="0.5" fill="none">
          <line x1="300" y1="198" x2="210" y2="128" />
          <line x1="320" y1="192" x2="210" y2="106" />
          <line x1="336" y1="198" x2="210" y2="148" />
        </g>

        {/* Conceptual 4-layer structured neural network */}
        <g stroke="#526C91" strokeWidth="0.9" strokeOpacity="0.55">
          {[84, 114, 144].map((y1) =>
            [72, 98, 124, 150].map((y2) => (
              <line key={`l0-${y1}-${y2}`} x1="210" y1={y1} x2="288" y2={y2} />
            )),
          )}
          {[72, 98, 124, 150].map((y1) =>
            [86, 114, 142].map((y2) => (
              <line key={`l1-${y1}-${y2}`} x1="288" y1={y1} x2="366" y2={y2} />
            )),
          )}
          {[86, 114, 142].map((y1) =>
            [96, 130].map((y2) => (
              <line key={`l2-${y1}-${y2}`} x1="366" y1={y1} x2="438" y2={y2} />
            )),
          )}
        </g>

        {/* Highlighted signal path */}
        <polyline
          points="210,114 288,98 366,114 438,96"
          fill="none"
          stroke="#FF8500"
          strokeWidth="1.8"
          strokeOpacity="0.88"
        />

        {/* Layer nodes */}
        {[
          { x: 210, ys: [84, 114, 144] },
          { x: 288, ys: [72, 98, 124, 150] },
          { x: 366, ys: [86, 114, 142] },
          { x: 438, ys: [96, 130] },
        ].map((layer) =>
          layer.ys.map((y) => (
            <g key={`n-${layer.x}-${y}`}>
              <circle cx={layer.x} cy={y} r="7" fill="none" stroke="#C5CCD4" strokeWidth="1.1" />
              <circle
                cx={layer.x}
                cy={y}
                r="3.4"
                fill={y === 114 || y === 98 || y === 96 ? '#FF8500' : '#3C516F'}
              />
            </g>
          )),
        )}
        </svg>
      )}

      {mode === 'loading' && (
        <span className="mt-2 font-sans text-[0.6875rem] tracking-[0.14em] uppercase text-[#F7F4EC]/70">
          Preparing engineering illustration...
        </span>
      )}
    </div>
  );
}
