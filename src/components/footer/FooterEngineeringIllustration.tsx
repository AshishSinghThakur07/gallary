/**
 * Full-width realistic technical engineering panorama strip spanning the footer.
 * Depicts the seven RRGI EXHIBITION 2026 disciplines with shaded metallic gradients,
 * architectural bevels, mechanical detailing, cast datum shadows, and subtle
 * orange engineering highlights:
 *   01 Wind Turbine (Energy)      02 Spur Gear (Mechanical)
 *   03 Cable-Stayed Bridge (Civil) 04 Microprocessor (Computing & AI)
 *   05 6-Axis Robot Arm (Robotics) 06 DNA Double Helix (Biotech)
 *   07 RF Lattice Tower (Electronics & Communication)
 *
 * Pure vector SVG: crisp at every DPI, zero WebGL cost, respects reduced motion.
 */
export function FooterEngineeringIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[380px] border border-white/14 bg-[#0B1424]/80 overflow-hidden select-none rounded-[2px]"
    >
      <svg
        viewBox="0 0 1440 124"
        className="w-full h-[56px] sm:h-[64px] block"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Architectural drafting micro-grid */}
          <pattern id="ftr-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" stroke="rgba(224,229,238,0.045)" strokeWidth="0.7" />
          </pattern>
          {/* Metallic brushed gradients */}
          <linearGradient id="ftr-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#697990" />
            <stop offset="40%" stopColor="#DCE4EE" />
            <stop offset="72%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#4F5E74" />
          </linearGradient>
          <linearGradient id="ftr-metal-vert" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4EAF2" />
            <stop offset="48%" stopColor="#9AA9BE" />
            <stop offset="100%" stopColor="#58677D" />
          </linearGradient>
          <linearGradient id="ftr-concrete" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D7D3C9" />
            <stop offset="55%" stopColor="#9B9E9C" />
            <stop offset="100%" stopColor="#5C6268" />
          </linearGradient>
          <linearGradient id="ftr-orange" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFA947" />
            <stop offset="52%" stopColor="#FF8500" />
            <stop offset="100%" stopColor="#C46100" />
          </linearGradient>
          <linearGradient id="ftr-pcb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4052" />
            <stop offset="100%" stopColor="#0E2231" />
          </linearGradient>
          <linearGradient id="ftr-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B88332" />
            <stop offset="45%" stopColor="#F2CE7E" />
            <stop offset="100%" stopColor="#9C6A22" />
          </linearGradient>
          <linearGradient id="ftr-teal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#72C4BC" />
            <stop offset="100%" stopColor="#2A6E6B" />
          </linearGradient>
          <radialGradient id="ftr-beacon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF9E33" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FF8500" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Full-width background blueprint grid */}
        <rect width="1440" height="124" fill="url(#ftr-grid)" />

        {/* Subtle horizon bands */}
        <rect x="0" y="100" width="1440" height="24" fill="rgba(16,27,53,0.65)" />
        <line x1="0" y1="100" x2="1440" y2="100" stroke="rgba(224,229,238,0.28)" strokeWidth="1" />
        <line x1="0" y1="104" x2="1440" y2="104" stroke="rgba(255,133,0,0.28)" strokeWidth="0.8" strokeDasharray="18 28 6 28" />

        {/* Precision ruler tick marks along full datum */}
        {Array.from({ length: 73 }, (_, i) => {
          const x = i * 20;
          const major = i % 5 === 0;
          return (
            <line
              key={i}
              x1={x}
              y1="100"
              x2={x}
              y2={major ? '109' : '104.5'}
              stroke={major ? 'rgba(255,133,0,0.52)' : 'rgba(224,229,238,0.2)'}
              strokeWidth={major ? '1' : '0.65'}
            />
          );
        })}

        {/* Thin orange signal conduit segments connecting all 7 disciplines */}
        <g stroke="#FF8500" strokeWidth="1.2" opacity="0.62">
          <line x1="158" y1="100" x2="275" y2="100" />
          <line x1="364" y1="100" x2="452" y2="100" />
          <line x1="628" y1="100" x2="682" y2="100" />
          <line x1="762" y1="100" x2="848" y2="100" />
          <line x1="964" y1="100" x2="1058" y2="100" />
          <line x1="1126" y1="100" x2="1248" y2="100" />
        </g>

        {/* ================================================================ */}
        {/* 1. WIND TURBINE (Energy & Sustainability)                         */}
        {/* ================================================================ */}
        <g transform="translate(120, 0)">
          {/* Ground shadow */}
          <ellipse cx="0" cy="100.5" rx="22" ry="2.8" fill="rgba(0,0,0,0.45)" />
          {/* Foundation pedestal & flange */}
          <rect x="-14" y="95" width="28" height="5" rx="1" fill="url(#ftr-concrete)" />
          <rect x="-8" y="91" width="16" height="4" fill="#64748B" />
          {/* Tapered tubular steel mast */}
          <polygon points="-5.2,91 5.2,91 2.6,34 -2.6,34" fill="url(#ftr-metal)" />
          {/* Nacelle housing */}
          <rect x="-9" y="29" width="19" height="8" rx="3" fill="url(#ftr-metal-vert)" stroke="#475569" strokeWidth="0.6" />
          <rect x="4" y="31" width="4" height="3" fill="#FF8500" />
          {/* Three sculpted airfoil blades */}
          <g transform="translate(0,33)">
            <path d="M0,0 C-1.8,-10 -2.6,-20 -0.8,-29 C0.6,-20 2,-10 0,0 Z" fill="url(#ftr-metal-vert)" stroke="#64748B" strokeWidth="0.45" />
            <path d="M0,0 C9.5,3.5 18,9.5 25,15.5 C16.5,11.5 8,7.2 0,0 Z" fill="url(#ftr-metal-vert)" stroke="#64748B" strokeWidth="0.45" />
            <path d="M0,0 C-9.5,3.5 -18,9.5 -25,15.5 C-16.5,11.5 -8,7.2 0,0 Z" fill="url(#ftr-metal-vert)" stroke="#64748B" strokeWidth="0.45" />
            {/* Aerodynamic spinner hub */}
            <circle cx="0" cy="0" r="3.6" fill="url(#ftr-orange)" stroke="#7C3B00" strokeWidth="0.5" />
            <circle cx="-0.9" cy="-0.9" r="1.1" fill="#FFD9A8" opacity="0.7" />
          </g>
          <text x="0" y="117" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            ENERGY
          </text>
        </g>

        {/* ================================================================ */}
        {/* 2. MACHINED SPUR GEAR (Mechanical Engineering)                    */}
        {/* ================================================================ */}
        <g transform="translate(318, 62)">
          <ellipse cx="0" cy="38.5" rx="34" ry="3" fill="rgba(0,0,0,0.45)" />
          {/* Small meshing pinion */}
          <g transform="translate(27,18)">
            <circle cx="0" cy="0" r="11" fill="url(#ftr-metal)" stroke="#334155" strokeWidth="0.6" />
            <circle cx="0" cy="0" r="12.5" stroke="#B6C3D4" strokeWidth="3.2" strokeDasharray="3.3 3.2" />
            <circle cx="0" cy="0" r="4" fill="#0D1626" stroke="#FF8500" strokeWidth="1" />
          </g>
          {/* Main toothed involute gear */}
          <circle cx="0" cy="0" r="28" fill="none" stroke="url(#ftr-metal)" strokeWidth="6.5" strokeDasharray="5.8 5.2" />
          <circle cx="0" cy="0" r="25.5" fill="url(#ftr-metal-vert)" stroke="#475569" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="20" fill="#132036" stroke="#94A3B8" strokeWidth="0.9" />
          {/* Five machined lightening spokes */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <rect
              key={deg}
              x="-2.2"
              y="-20"
              width="4.4"
              height="12"
              fill="url(#ftr-metal)"
              transform={`rotate(${deg})`}
            />
          ))}
          {/* Center hub flange + shaft bore */}
          <circle cx="0" cy="0" r="9.5" fill="url(#ftr-metal-vert)" stroke="#475569" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="4.5" fill="#0B1424" stroke="#FF8500" strokeWidth="1.2" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle
              key={deg}
              cx={Math.cos((deg * Math.PI) / 180) * 7}
              cy={Math.sin((deg * Math.PI) / 180) * 7}
              r="0.8"
              fill="#334155"
            />
          ))}
          <text x="4" y="55" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            MECHANICAL
          </text>
        </g>

        {/* ================================================================ */}
        {/* 3. CABLE-STAYED BRIDGE (Civil Engineering)                        */}
        {/* ================================================================ */}
        <g transform="translate(540, 0)">
          <ellipse cx="0" cy="100.5" rx="92" ry="3" fill="rgba(0,0,0,0.45)" />
          {/* River reflection band under deck */}
          <rect x="-78" y="92" width="156" height="8" fill="rgba(54,104,148,0.22)" />
          {/* Concrete pile-cap piers */}
          <rect x="-54" y="76" width="12" height="24" fill="url(#ftr-concrete)" />
          <rect x="42" y="76" width="12" height="24" fill="url(#ftr-concrete)" />
          <rect x="-86" y="78" width="10" height="22" fill="url(#ftr-concrete)" />
          <rect x="76" y="78" width="10" height="22" fill="url(#ftr-concrete)" />
          {/* Twin fan cable arrays */}
          <g stroke="#CBD5E1" strokeWidth="0.8" opacity="0.82">
            {[-18, -32, -46, -60, 16, 30, 44].map((dx, i) => (
              <line key={`l${i}`} x1="-48" y1={30 + (i % 4) * 3} x2={-48 + dx} y2="75" />
            ))}
            {[-16, -30, -44, 18, 32, 46, 60].map((dx, i) => (
              <line key={`r${i}`} x1="48" y1={30 + (i % 4) * 3} x2={48 + dx} y2="75" />
            ))}
          </g>
          {/* Tapered Warm-Ivory H-Towers */}
          <polygon points="-51.5,76 -44.5,76 -46,24 -50,24" fill="url(#ftr-concrete)" stroke="#475569" strokeWidth="0.45" />
          <polygon points="44.5,76 51.5,76 50,24 46,24" fill="url(#ftr-concrete)" stroke="#475569" strokeWidth="0.45" />
          <rect x="-51" y="32" width="6" height="3.2" fill="#FF8500" />
          <rect x="45" y="32" width="6" height="3.2" fill="#FF8500" />
          {/* Cambered bridge deck + parapet + orange roadway stripe */}
          <path d="M-94,76 Q0,71 94,76 L94,81 Q0,76 -94,81 Z" fill="url(#ftr-metal-vert)" stroke="#475569" strokeWidth="0.5" />
          <path d="M-92,77.8 Q0,72.8 92,77.8" stroke="#FF8500" strokeWidth="1" opacity="0.85" />
          <text x="0" y="117" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            CIVIL
          </text>
        </g>

        {/* ================================================================ */}
        {/* 4. MICROPROCESSOR & PCB (Computing & AI)                          */}
        {/* ================================================================ */}
        <g transform="translate(722, 62)">
          <ellipse cx="0" cy="38.5" rx="44" ry="3" fill="rgba(0,0,0,0.45)" />
          {/* Gold lead pins on all four edges */}
          <g stroke="url(#ftr-gold)" strokeWidth="2.1" strokeLinecap="round">
            {[-20, -12, -4, 4, 12, 20].map((p) => (
              <g key={p}>
                <line x1={p} y1="-34" x2={p} y2="-26" />
                <line x1={p} y1="26" x2={p} y2="34" />
                <line x1="-36" y1={p * 0.9} x2="-28" y2={p * 0.9} />
                <line x1="28" y1={p * 0.9} x2="36" y2={p * 0.9} />
              </g>
            ))}
          </g>
          {/* Multi-layer PCB substrate */}
          <rect x="-29" y="-27" width="58" height="54" rx="3.5" fill="url(#ftr-pcb)" stroke="#64748B" strokeWidth="1" />
          {/* Corner mounting pads */}
          {[
            [-23, -21],
            [23, -21],
            [-23, 21],
            [23, 21],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.2" fill="url(#ftr-gold)" />
          ))}
          {/* Brushed aluminum IHS heatspreader */}
          <rect x="-18" y="-17" width="36" height="34" rx="2" fill="url(#ftr-metal-vert)" stroke="#334155" strokeWidth="0.7" />
          {/* Exposed silicon AI core die */}
          <rect x="-10" y="-9.5" width="20" height="19" rx="1" fill="#0F172A" stroke="#FF8500" strokeWidth="1.3" />
          <path d="M-5,-4.5 H5 V4.5 H-5 Z" fill="rgba(255,133,0,0.2)" stroke="#FFA947" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="1.8" fill="#FF8500" />
          <text x="0" y="55" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            COMPUTING &amp; AI
          </text>
        </g>

        {/* ================================================================ */}
        {/* 5. 6-AXIS INDUSTRIAL ROBOTIC ARM (Robotics & Mechatronics)        */}
        {/* ================================================================ */}
        <g transform="translate(906, 0)">
          <ellipse cx="0" cy="100.5" rx="34" ry="3" fill="rgba(0,0,0,0.45)" />
          {/* Heavy bolted rail pedestal */}
          <rect x="-26" y="93" width="52" height="7" rx="1" fill="url(#ftr-metal)" />
          <rect x="-14" y="83" width="28" height="10" rx="1.5" fill="#1E293B" stroke="#64748B" strokeWidth="0.7" />
          {/* Rotating orange turret */}
          <rect x="-10" y="73" width="20" height="10" rx="2" fill="url(#ftr-orange)" />
          {/* Ribbed lower arm */}
          <g>
            <line x1="-2" y1="74" x2="-14" y2="38" stroke="url(#ftr-orange)" strokeWidth="9" strokeLinecap="round" />
            <line x1="-2" y1="72" x2="-13" y2="41" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          {/* Upper forearm */}
          <g>
            <line x1="-14" y1="38" x2="26" y2="29" stroke="url(#ftr-orange)" strokeWidth="7" strokeLinecap="round" />
            <line x1="-11" y1="37" x2="22" y2="30" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Anodized joint actuator housings */}
          <circle cx="-2" cy="74" r="6" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="-2" cy="74" r="2.2" fill="#FF8500" />
          <circle cx="-14" cy="38" r="5.5" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1" />
          <circle cx="-14" cy="38" r="2" fill="#FF8500" />
          {/* ISO wrist flange & parallel gripper jaws */}
          <circle cx="26" cy="29" r="4" fill="url(#ftr-metal-vert)" stroke="#334155" strokeWidth="0.6" />
          <line x1="26" y1="33" x2="26" y2="42" stroke="#CBD5E1" strokeWidth="3" />
          <path d="M21,42 L31,42 L31,51 M21,42 L21,51" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Gripped gold test block */}
          <rect x="23" y="46" width="6" height="6" rx="0.5" fill="url(#ftr-gold)" />
          <text x="0" y="117" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            ROBOTICS
          </text>
        </g>

        {/* ================================================================ */}
        {/* 6. DNA DOUBLE HELIX (Biotechnology & Healthcare)                  */}
        {/* ================================================================ */}
        <g transform="translate(1092, 0)">
          <ellipse cx="0" cy="100.5" rx="22" ry="2.8" fill="rgba(0,0,0,0.45)" />
          {/* Glass microscope pedestal */}
          <rect x="-15" y="95" width="30" height="5" rx="2" fill="url(#ftr-metal-vert)" />
          <rect x="-10" y="92" width="20" height="3" fill="#2A6E6B" />
          {/* Paired molecular base-pair rungs */}
          {[
            [24, -8, 8],
            [33, -12, 12],
            [42, -9, 9],
            [52, -4, 4],
            [61, -11, 11],
            [70, -13, 13],
            [79, -9, 9],
            [87, -5, 5],
          ].map(([y, x1, x2], i) => (
            <g key={i}>
              <line x1={x1} y1={y} x2="0" y2={y} stroke="#72C4BC" strokeWidth="1.9" opacity="0.88" />
              <line x1="0" y1={y} x2={x2} y2={y} stroke={i % 2 === 0 ? '#FF9E33' : '#CC7862'} strokeWidth="1.9" opacity="0.88" />
              <circle cx={x1} cy={y} r="1.9" fill="#E6F7F5" />
              <circle cx={x2} cy={y} r="1.9" fill={i % 2 === 0 ? '#FFD9A8' : '#F3C7B8'} />
            </g>
          ))}
          {/* Smooth overlapping phosphate-sugar ribbons */}
          <path
            d="M-12,18 C16,30 -16,47 12,62 C18,67 -14,80 10,92"
            stroke="url(#ftr-teal)"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M12,18 C-16,30 16,47 -12,62 C-18,67 14,80 -10,92"
            stroke="url(#ftr-metal-vert)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.92"
          />
          <text x="0" y="117" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            BIOTECH
          </text>
        </g>

        {/* ================================================================ */}
        {/* 7. RF LATTICE COMMUNICATION TOWER (Electronics & Comm)            */}
        {/* ================================================================ */}
        <g transform="translate(1312, 0)">
          <ellipse cx="0" cy="100.5" rx="28" ry="3" fill="rgba(0,0,0,0.45)" />
          {/* Concrete anchor footings */}
          <rect x="-22" y="95" width="44" height="5" rx="1" fill="url(#ftr-concrete)" />
          {/* Concentric RF signal radiation arcs */}
          <circle cx="0" cy="20" r="16" stroke="#FF8500" strokeWidth="0.9" opacity="0.28" />
          <circle cx="0" cy="20" r="25" stroke="#FF8500" strokeWidth="0.7" opacity="0.16" />
          <circle cx="0" cy="20" r="11" fill="url(#ftr-beacon)" />
          {/* Tapered steel truss frame + cross-bracing */}
          <g stroke="url(#ftr-metal-vert)" strokeWidth="1.8" strokeLinejoin="round">
            <line x1="-18" y1="95" x2="-3" y2="24" />
            <line x1="18" y1="95" x2="3" y2="24" />
          </g>
          <g stroke="#94A3B8" strokeWidth="0.95">
            <line x1="-15" y1="82" x2="15" y2="82" />
            <line x1="-11.5" y1="67" x2="11.5" y2="67" />
            <line x1="-8" y1="52" x2="8" y2="52" />
            <line x1="-5.2" y1="38" x2="5.2" y2="38" />
            <line x1="-18" y1="95" x2="15" y2="82" />
            <line x1="18" y1="95" x2="-15" y2="82" />
            <line x1="-15" y1="82" x2="11.5" y2="67" />
            <line x1="15" y1="82" x2="-11.5" y2="67" />
            <line x1="-11.5" y1="67" x2="8" y2="52" />
            <line x1="11.5" y1="67" x2="-8" y2="52" />
            <line x1="-8" y1="52" x2="5.2" y2="38" />
            <line x1="8" y1="52" x2="-5.2" y2="38" />
          </g>
          {/* Side parabolic microwave dish */}
          <path d="M9,58 Q20,56 19,69 Q9,69 9,58 Z" fill="url(#ftr-metal-vert)" stroke="#475569" strokeWidth="0.6" />
          {/* Top sector antenna array + aviation beacon */}
          <rect x="-8" y="25" width="3" height="10" rx="0.5" fill="#DCE4EE" />
          <rect x="5" y="25" width="3" height="10" rx="0.5" fill="#DCE4EE" />
          <line x1="0" y1="24" x2="0" y2="17" stroke="#CBD5E1" strokeWidth="1.6" />
          <circle cx="0" cy="17" r="3" fill="url(#ftr-orange)" />
          <circle cx="-0.8" cy="16.2" r="0.9" fill="#FFF2DE" />
          <text x="0" y="117" textAnchor="middle" fill="#8D9BB2" fontSize="7.2" fontFamily="monospace" letterSpacing="1.2">
            ELECTRONICS
          </text>
        </g>
      </svg>
    </div>
  );
}
