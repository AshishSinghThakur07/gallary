export type ProgrammeIllustrationId =
  | 'idea'
  | 'ppt'
  | 'submission'
  | 'inauguration'
  | 'showcase'
  | 'finale';

/**
 * Lightweight, procedural SVG illustrations for the Event Programme journey.
 * - Zero WebGL, zero external images, zero heavy runtime libraries.
 * - Animated solely through CSS `transform`, `opacity`, and `stroke-dashoffset`.
 * - Respects viewport play-state gating and `prefers-reduced-motion`.
 */

interface VisualProps {
  className?: string;
}

/** Custom animated single-color printer icon for the Print Programme button. */
export function AnimatedPrinterIcon({ className = '' }: VisualProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={`prog-printer-icon ${className}`}
    >
      <path d="M5 7V3h10v4" className="prog-printer-top" />
      <rect x="2.5" y="7" width="15" height="7" />
      <circle cx="14.5" cy="10" r="0.7" fill="currentColor" stroke="none" />
      <g className="prog-printer-sheet">
        <rect x="5" y="11.5" width="10" height="6" fill="var(--palette-white)" />
        <line x1="7" y1="13.8" x2="13" y2="13.8" />
        <line x1="7" y1="15.8" x2="11" y2="15.8" />
      </g>
    </svg>
  );
}

/** Compact custom single-color icon per stage (used in timeline nodes & headers). */
export function StageIcon({
  id,
  className = '',
}: {
  id: ProgrammeIllustrationId;
  className?: string;
}) {
  switch (id) {
    case 'idea':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={`prog-stage-icon ${className}`}>
          <path d="M7.5 14h5M8 16.5h4M10 2.5a4.8 4.8 0 0 0-2.9 8.6c.6.5.9 1.2.9 1.9h4c0-.7.3-1.4.9-1.9A4.8 4.8 0 0 0 10 2.5Z" />
          <path d="M10 1v1M3 6l1 .5M17 6l-1 .5" className="prog-icon-ray" />
        </svg>
      );
    case 'ppt':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={`prog-stage-icon ${className}`}>
          <rect x="2.5" y="3.5" width="15" height="10" />
          <path d="M6 10.5V8M10 10.5V6.5M14 10.5V9" className="prog-icon-bars" />
          <path d="M10 13.5v3.5M7 17h6" />
        </svg>
      );
    case 'submission':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={`prog-stage-icon ${className}`}>
          <path d="M3.5 13v3.5h13V13" />
          <path d="M10 13V4M6.5 7.5 10 4l3.5 3.5" className="prog-icon-upload" />
        </svg>
      );
    case 'inauguration':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={`prog-stage-icon ${className}`}>
          <line x1="2" y1="10" x2="8.5" y2="10" />
          <line x1="11.5" y1="10" x2="18" y2="10" />
          <circle cx="6.2" cy="5.5" r="1.8" />
          <circle cx="6.2" cy="14.5" r="1.8" />
          <path d="M7.6 6.7 13.8 12.5M7.6 13.3 13.8 7.5" className="prog-icon-snip" />
        </svg>
      );
    case 'showcase':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={`prog-stage-icon ${className}`}>
          <path d="M2.5 16.5h15M4 16.5V8l6-3.5L16 8v8.5" />
          <rect x="7" y="10.5" width="2.5" height="6" />
          <rect x="11.5" y="11.5" width="2.5" height="5" />
          <circle cx="10" cy="7.5" r="1" fill="currentColor" stroke="none" className="prog-icon-pulse" />
        </svg>
      );
    case 'finale':
      return (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={`prog-stage-icon ${className}`}>
          <path d="M6 3.5h8v4a4 4 0 0 1-8 0v-4Z" />
          <path d="M6 5H3.5a2 2 0 0 0 2.5 2.5M14 5h2.5A2 2 0 0 1 14 7.5" />
          <path d="M10 11.5v4M7 16.5h6" />
          <circle cx="10" cy="1.8" r="0.8" fill="currentColor" stroke="none" className="prog-icon-pulse" />
        </svg>
      );
  }
}

/** DAY 01 · Stage 01 — Technical blueprint draws itself, nodes connect, bulb illuminates. */
function IdeaDevelopmentVisual() {
  return (
    <svg
      viewBox="0 0 320 132"
      className="prog-svg w-full h-auto"
      role="img"
      aria-label="Blueprint sketching connected idea nodes and illuminating lightbulb"
    >
      {/* Drafting border & ticks */}
      <rect x="10" y="10" width="300" height="112" fill="none" stroke="rgba(16,27,53,0.14)" strokeDasharray="3 4" />
      <path d="M10 66h300M160 10v112" stroke="rgba(16,27,53,0.08)" strokeWidth="0.75" />
      <path d="M10 18h8M18 10v8M310 18h-8M302 10v8M10 114h8M18 122v-8M310 114h-8M302 122v-8" stroke="rgba(16,27,53,0.35)" strokeWidth="1" />

      {/* Hand-sketched lines drawing themselves into structured blueprint */}
      <path
        className="prog-draw prog-delay-1"
        pathLength={100}
        d="M36 96 L92 42 L160 66 L224 38 L278 82"
        fill="none"
        stroke="var(--palette-navy)"
        strokeWidth="1.4"
        strokeDasharray="100"
      />
      <path
        className="prog-draw prog-delay-2"
        pathLength={100}
        d="M36 96 L112 94 L160 66 L216 98 L278 82"
        fill="none"
        stroke="rgba(16,27,53,0.45)"
        strokeWidth="1"
        strokeDasharray="100"
      />
      <rect
        className="prog-draw prog-delay-3"
        pathLength={100}
        x="228"
        y="52"
        width="56"
        height="40"
        fill="var(--palette-ivory)"
        stroke="var(--palette-navy)"
        strokeWidth="1.2"
        strokeDasharray="100"
      />
      <circle cx="256" cy="72" r="10" fill="none" stroke="var(--palette-red)" strokeWidth="1.1" strokeDasharray="3 2" className="prog-slow-spin" style={{ transformOrigin: '256px 72px' }} />
      <circle cx="256" cy="72" r="3" fill="var(--palette-navy)" />

      {/* Connected idea nodes */}
      {[
        { cx: 36, cy: 96, cls: 'prog-delay-1' },
        { cx: 92, cy: 42, cls: 'prog-delay-2' },
        { cx: 112, cy: 94, cls: 'prog-delay-2' },
        { cx: 224, cy: 38, cls: 'prog-delay-3' },
        { cx: 216, cy: 98, cls: 'prog-delay-3' },
      ].map((n) => (
        <g key={`${n.cx}-${n.cy}`} className={`prog-node ${n.cls}`} style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}>
          <circle cx={n.cx} cy={n.cy} r="5.5" fill="var(--palette-white)" stroke="var(--palette-navy)" strokeWidth="1.3" />
          <circle cx={n.cx} cy={n.cy} r="2" fill="var(--palette-red)" />
        </g>
      ))}

      {/* Subtle lightbulb halo & filament at center */}
      <g className="prog-bulb" style={{ transformOrigin: '160px 60px' }}>
        <circle cx="160" cy="56" r="24" fill="rgba(255,133,0,0.14)" className="prog-bulb-glow" />
        <path
          d="M160 39a14 14 0 0 0-8.6 25c1.5 1.2 2.4 3 2.4 5h12.4c0-2 .9-3.8 2.4-5A14 14 0 0 0 160 39Z"
          fill="var(--palette-white)"
          stroke="var(--palette-navy)"
          strokeWidth="1.5"
        />
        <path d="M155 72h10M156.5 76h7" stroke="var(--palette-navy)" strokeWidth="1.4" />
        <path d="M156 59l2.5-6 3 6 2.5-6" fill="none" stroke="var(--palette-orange)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M160 28v5M138 40l3.5 3.5M182 40l-3.5 3.5M134 56h5M181 56h5" stroke="var(--palette-orange)" strokeWidth="1.3" className="prog-bulb-rays" />
      </g>

      {/* Architectural label */}
      <text x="20" y="25" fontSize="7.5" fontFamily="monospace" fill="rgba(16,27,53,0.58)" letterSpacing="1.2">
        DRAFT // CONCEPT GRID
      </text>
      <text x="234" y="106" fontSize="7" fontFamily="monospace" fill="rgba(16,27,53,0.55)" letterSpacing="0.8">
        MODULE 01
      </text>
    </svg>
  );
}

/** DAY 01 · Stage 02 — Floating presentation slides assemble with live charts & text bars. */
function PptPreparationVisual() {
  return (
    <svg
      viewBox="0 0 320 132"
      className="prog-svg w-full h-auto"
      role="img"
      aria-label="Presentation slides assembling sequentially with charts and text lines"
    >
      {/* Background reference sheet */}
      <rect x="26" y="26" width="128" height="82" fill="var(--palette-ivory)" stroke="rgba(16,27,53,0.28)" strokeWidth="1" className="prog-slide-back" />
      <line x1="36" y1="40" x2="96" y2="40" stroke="rgba(16,27,53,0.24)" strokeWidth="3" />
      <line x1="36" y1="50" x2="118" y2="50" stroke="rgba(16,27,53,0.14)" strokeWidth="2" />
      <line x1="36" y1="58" x2="108" y2="58" stroke="rgba(16,27,53,0.14)" strokeWidth="2" />

      {/* Mid floating slide */}
      <g className="prog-slide-mid">
        <rect x="166" y="22" width="128" height="82" fill="var(--palette-white)" stroke="rgba(16,27,53,0.38)" strokeWidth="1.1" />
        <rect x="166" y="22" width="128" height="10" fill="var(--palette-navy)" />
        <circle cx="174" cy="27" r="1.5" fill="var(--palette-orange)" />
        <line x1="176" y1="44" x2="226" y2="44" stroke="var(--palette-navy)" strokeWidth="2.5" />
        {/* Donut / schematic diagram */}
        <circle cx="204" cy="74" r="16" fill="none" stroke="rgba(16,27,53,0.14)" strokeWidth="5" />
        <circle
          cx="204"
          cy="74"
          r="16"
          fill="none"
          stroke="var(--palette-red)"
          strokeWidth="5"
          pathLength={100}
          strokeDasharray="100"
          className="prog-donut"
          style={{ transformOrigin: '204px 74px', transform: 'rotate(-90deg)' }}
        />
        {/* Text placeholders wiping in */}
        <rect x="234" y="59" width="44" height="3.5" fill="rgba(16,27,53,0.45)" className="prog-bar-line prog-delay-2" />
        <rect x="234" y="68" width="38" height="3" fill="rgba(16,27,53,0.22)" className="prog-bar-line prog-delay-3" />
        <rect x="234" y="76" width="48" height="3" fill="rgba(16,27,53,0.22)" className="prog-bar-line prog-delay-4" />
        <rect x="234" y="84" width="30" height="3" fill="var(--palette-orange)" className="prog-bar-line prog-delay-4" />
      </g>

      {/* Primary foreground presentation slide */}
      <g className="prog-slide-front">
        <rect x="78" y="34" width="152" height="84" fill="var(--palette-white)" stroke="var(--palette-navy)" strokeWidth="1.5" />
        <rect x="78" y="34" width="152" height="12" fill="var(--palette-navy)" />
        <text x="86" y="43" fontSize="6.5" fontFamily="monospace" fill="var(--palette-ivory)" letterSpacing="0.8">
          SLIDE 01–04 // DECK
        </text>
        <rect x="218" y="38" width="5" height="4" fill="var(--palette-orange)" />

        {/* Bar chart drawing upward */}
        <line x1="92" y1="102" x2="152" y2="102" stroke="var(--palette-navy)" strokeWidth="1" />
        <rect x="96" y="84" width="9" height="18" fill="rgba(16,27,53,0.25)" className="prog-chart-bar prog-delay-1" style={{ transformOrigin: '100px 102px' }} />
        <rect x="110" y="72" width="9" height="30" fill="rgba(16,27,53,0.62)" className="prog-chart-bar prog-delay-2" style={{ transformOrigin: '114px 102px' }} />
        <rect x="124" y="62" width="9" height="40" fill="var(--palette-navy)" className="prog-chart-bar prog-delay-3" style={{ transformOrigin: '128px 102px' }} />
        <rect x="138" y="56" width="9" height="46" fill="var(--palette-red)" className="prog-chart-bar prog-delay-4" style={{ transformOrigin: '142px 102px' }} />
        <path
          d="M98 81 L114 68 L128 59 L144 52"
          fill="none"
          stroke="var(--palette-orange)"
          strokeWidth="1.5"
          pathLength={100}
          strokeDasharray="100"
          className="prog-draw prog-delay-3"
        />

        {/* Structured text rows */}
        <rect x="164" y="58" width="50" height="4.5" fill="var(--palette-navy)" className="prog-bar-line prog-delay-2" />
        <rect x="164" y="69" width="52" height="3" fill="rgba(16,27,53,0.34)" className="prog-bar-line prog-delay-3" />
        <rect x="164" y="76" width="44" height="3" fill="rgba(16,27,53,0.25)" className="prog-bar-line prog-delay-3" />
        <rect x="164" y="83" width="48" height="3" fill="rgba(16,27,53,0.25)" className="prog-bar-line prog-delay-4" />
        <rect x="164" y="95" width="32" height="7" fill="var(--palette-ivory)" stroke="var(--palette-red)" strokeWidth="0.9" className="prog-bar-line prog-delay-4" />
      </g>

      {/* Completion tick badge on slide corner */}
      <g className="prog-node prog-delay-4" style={{ transformOrigin: '230px 34px' }}>
        <rect x="221" y="25" width="18" height="18" fill="var(--palette-red)" />
        <path d="M225.5 34.2 L228.5 37 L234.8 30.8" fill="none" stroke="var(--palette-white)" strokeWidth="1.8" strokeLinecap="square" />
      </g>
    </svg>
  );
}

/** DAY 01 · Stage 03 — Document moves to upload portal, circular ring completes, green tick & outgoing signal. */
function OnlineSubmissionVisual() {
  return (
    <svg
      viewBox="0 0 320 132"
      className="prog-svg w-full h-auto"
      role="img"
      aria-label="Document moving to online upload portal with progress ring turning into green confirmation tick and outgoing signal"
    >
      {/* Horizontal pathway line out to Day 02 */}
      <line x1="88" y1="66" x2="310" y2="66" stroke="rgba(16,27,53,0.16)" strokeWidth="1" strokeDasharray="4 4" />

      {/* Moving presentation document */}
      <g className="prog-doc-move">
        <rect x="26" y="42" width="40" height="48" fill="var(--palette-white)" stroke="var(--palette-navy)" strokeWidth="1.4" />
        <polygon points="56,42 66,52 56,52" fill="var(--palette-ivory-subtle)" stroke="var(--palette-navy)" strokeWidth="1" />
        <line x1="33" y1="60" x2="59" y2="60" stroke="var(--palette-navy)" strokeWidth="1.6" />
        <line x1="33" y1="67" x2="54" y2="67" stroke="rgba(16,27,53,0.38)" strokeWidth="1.3" />
        <line x1="33" y1="74" x2="50" y2="74" stroke="var(--palette-red)" strokeWidth="1.3" />
        <line x1="33" y1="81" x2="45" y2="81" stroke="rgba(16,27,53,0.28)" strokeWidth="1.3" />
      </g>

      {/* Upload portal frame */}
      <rect x="132" y="24" width="84" height="84" fill="var(--palette-ivory)" stroke="var(--palette-navy)" strokeWidth="1.3" strokeDasharray="4 3" />
      <rect x="136" y="28" width="76" height="76" fill="var(--palette-white)" stroke="rgba(16,27,53,0.14)" strokeWidth="1" />

      {/* Circular progress indicator */}
      <circle cx="174" cy="66" r="24" fill="none" stroke="rgba(16,27,53,0.12)" strokeWidth="3.5" />
      <circle
        cx="174"
        cy="66"
        r="24"
        fill="none"
        stroke="#1E7F55"
        strokeWidth="3.5"
        pathLength={100}
        strokeDasharray="100"
        strokeLinecap="square"
        className="prog-progress-ring"
        style={{ transformOrigin: '174px 66px', transform: 'rotate(-90deg)' }}
      />

      {/* Upload arrow fades out, green checkmark fades/draws in */}
      <g className="prog-upload-arrow">
        <path d="M174 75V57M166 64l8-8 8 8" fill="none" stroke="var(--palette-navy)" strokeWidth="2.1" strokeLinecap="square" />
      </g>
      <path
        className="prog-confirm-tick"
        pathLength={100}
        strokeDasharray="100"
        d="M164 66.5 L171 73.5 L185 59"
        fill="none"
        stroke="#1E7F55"
        strokeWidth="2.8"
        strokeLinecap="square"
      />

      {/* Digital signal travelling right toward Day 02 panel */}
      <line x1="216" y1="66" x2="312" y2="66" stroke="var(--palette-orange)" strokeWidth="1.8" pathLength={100} strokeDasharray="100" className="prog-signal-line" />
      <circle cx="220" cy="66" r="4" fill="var(--palette-red)" className="prog-signal-dot" />
      <path d="M300 60l8 6-8 6" fill="none" stroke="var(--palette-navy)" strokeWidth="1.6" />

      <text x="136" y="124" fontSize="7" fontFamily="monospace" fill="rgba(16,27,53,0.58)" letterSpacing="0.8">
        PREVIEW · TO DAY 02
      </text>
    </svg>
  );
}

/** DAY 02 · Stage 01 — Red ribbon stretches, scissors snip, ribbon separates & entrance reveals. */
function InaugurationVisual() {
  return (
    <svg
      viewBox="0 0 360 128"
      className="prog-svg w-full h-auto"
      role="img"
      aria-label="Scissors cutting red ceremonial ribbon revealing exhibition entrance"
    >
      {/* Subtle architectural entrance glow behind parting doors */}
      <rect x="118" y="16" width="124" height="94" fill="rgba(255,133,0,0.16)" className="prog-entrance-glow" />
      <polygon points="180,14 106,110 254,110" fill="rgba(255,133,0,0.1)" className="prog-entrance-glow" />

      {/* Entrance frame */}
      <rect x="112" y="12" width="136" height="100" fill="none" stroke="rgba(247,244,236,0.45)" strokeWidth="1.5" />
      <line x1="112" y1="24" x2="248" y2="24" stroke="var(--palette-orange)" strokeWidth="1.5" />

      {/* Sliding doors parting on opening */}
      <rect x="118" y="25" width="61" height="86" fill="#182747" stroke="rgba(247,244,236,0.22)" strokeWidth="1" className="prog-door-left" />
      <rect x="181" y="25" width="61" height="86" fill="#182747" stroke="rgba(247,244,236,0.22)" strokeWidth="1" className="prog-door-right" />

      {/* Stanchion posts */}
      <line x1="42" y1="54" x2="42" y2="112" stroke="rgba(247,244,236,0.75)" strokeWidth="2.5" />
      <circle cx="42" cy="52" r="4.5" fill="var(--palette-orange)" />
      <line x1="318" y1="54" x2="318" y2="112" stroke="rgba(247,244,236,0.75)" strokeWidth="2.5" />
      <circle cx="318" cy="52" r="4.5" fill="var(--palette-orange)" />
      <line x1="20" y1="112" x2="340" y2="112" stroke="rgba(247,244,236,0.3)" strokeWidth="1.2" />

      {/* Red ceremonial ribbon splitting naturally into left & right halves */}
      <g className="prog-ribbon-left" style={{ transformOrigin: '42px 72px' }}>
        <path d="M42 68 L180 68 L175 76 L42 76 Z" fill="var(--palette-red)" />
        <path d="M42 72 L177 72" stroke="rgba(247,244,236,0.25)" strokeWidth="0.8" />
      </g>
      <g className="prog-ribbon-right" style={{ transformOrigin: '318px 72px' }}>
        <path d="M180 68 L318 68 L318 76 L185 76 Z" fill="var(--palette-red)" />
        <path d="M183 72 L318 72" stroke="rgba(247,244,236,0.25)" strokeWidth="0.8" />
      </g>

      {/* Scissors pivoting & snipping right at center */}
      <g className="prog-scissors" style={{ transformOrigin: '180px 72px' }}>
        <g className="prog-blade-top" style={{ transformOrigin: '180px 72px' }}>
          <path d="M180 72 L205 63 L206 67 Z" fill="#E9E4D8" />
          <path d="M180 72 L152 61" stroke="#E9E4D8" strokeWidth="2.4" />
          <circle cx="147" cy="59" r="6" fill="none" stroke="var(--palette-orange)" strokeWidth="2.1" />
        </g>
        <g className="prog-blade-bottom" style={{ transformOrigin: '180px 72px' }}>
          <path d="M180 72 L205 81 L206 77 Z" fill="#C9C3B4" />
          <path d="M180 72 L152 83" stroke="#C9C3B4" strokeWidth="2.4" />
          <circle cx="147" cy="85" r="6" fill="none" stroke="var(--palette-orange)" strokeWidth="2.1" />
        </g>
        <circle cx="180" cy="72" r="2.5" fill="var(--palette-navy)" stroke="var(--palette-ivory)" strokeWidth="1" />
      </g>

      <text x="20" y="124" fontSize="6.8" fontFamily="monospace" fill="rgba(247,244,236,0.58)" letterSpacing="1">
        OPENING // CAMPUS ATRIUM
      </text>
    </svg>
  );
}

/**
 * DAY 02 · Stage 02 (CENTERPIECE) — Multidisciplinary exhibition hall miniature:
 * stalls emerging, robotic arm, meshing gears, wind turbine, electronic PCB,
 * architectural cable-stayed bridge model, sweeping spotlights & visitor silhouettes.
 */
function ProjectExhibitionVisual() {
  return (
    <svg
      viewBox="0 0 560 220"
      className="prog-svg w-full h-auto"
      role="img"
      aria-label="Miniature multidisciplinary exhibition hall with robotic arm, mechanical gears, wind turbine, electronics PCB, bridge model, spotlights, and visitors"
    >
      {/* Architectural backdrop grid */}
      <path d="M20 40h520M20 84h520M20 128h520M20 172h520" stroke="rgba(247,244,236,0.06)" strokeWidth="1" />
      <path d="M90 20v168M190 20v168M290 20v168M390 20v168M490 20v168" stroke="rgba(247,244,236,0.05)" strokeWidth="1" />

      {/* Sweeping exhibition spotlights from overhead truss */}
      <line x1="16" y1="22" x2="544" y2="22" stroke="rgba(247,244,236,0.34)" strokeWidth="2.5" />
      <polygon points="108,24 52,188 164,188" fill="rgba(255,133,0,0.08)" className="prog-spot prog-spot-1" style={{ transformOrigin: '108px 24px' }} />
      <polygon points="282,24 218,188 346,188" fill="rgba(247,244,236,0.065)" className="prog-spot prog-spot-2" style={{ transformOrigin: '282px 24px' }} />
      <polygon points="454,24 398,188 510,188" fill="rgba(255,133,0,0.08)" className="prog-spot prog-spot-3" style={{ transformOrigin: '454px 24px' }} />
      {[108, 282, 454].map((x) => (
        <rect key={x} x={x - 5} y="19" width="10" height="7" fill="var(--palette-orange)" />
      ))}

      {/* Main exhibition floor plinth */}
      <rect x="20" y="186" width="520" height="8" fill="#1F3157" stroke="rgba(247,244,236,0.35)" strokeWidth="1" />
      <line x1="20" y1="190" x2="540" y2="190" stroke="var(--palette-orange)" strokeWidth="0.9" strokeDasharray="8 6" />

      {/* ZONE A (Left): Energy Wind Turbine + Architectural Stall */}
      <g className="prog-stall prog-delay-1" style={{ transformOrigin: '80px 186px' }}>
        <rect x="34" y="148" width="90" height="38" fill="#162442" stroke="rgba(247,244,236,0.36)" strokeWidth="1.2" />
        <rect x="34" y="148" width="90" height="7" fill="var(--palette-orange)" />
        {/* Solar panel tilt */}
        <polygon points="44,148 54,132 82,132 72,148" fill="#2A4D86" stroke="var(--palette-ivory)" strokeWidth="0.9" />
        <line x1="59" y1="132" x2="53" y2="148" stroke="rgba(247,244,236,0.45)" strokeWidth="0.7" />
        <line x1="69" y1="132" x2="63" y2="148" stroke="rgba(247,244,236,0.45)" strokeWidth="0.7" />
        {/* Wind turbine mast & rotating blades */}
        <line x1="100" y1="148" x2="100" y2="78" stroke="var(--palette-ivory)" strokeWidth="2.4" />
        <g className="prog-turbine-rotor" style={{ transformOrigin: '100px 78px' }}>
          <path d="M100 78 L96 42 L103 44 Z" fill="var(--palette-ivory)" />
          <path d="M100 78 L131 94 L126 100 Z" fill="var(--palette-ivory)" />
          <path d="M100 78 L69 94 L74 100 Z" fill="var(--palette-ivory)" />
        </g>
        <circle cx="100" cy="78" r="4" fill="var(--palette-orange)" />
        <text x="44" y="172" fontSize="6.5" fontFamily="monospace" fill="rgba(247,244,236,0.7)" letterSpacing="0.8">
          ENERGY
        </text>
      </g>

      {/* ZONE B (Center-Left): Mechanical Gears Stall */}
      <g className="prog-stall prog-delay-2" style={{ transformOrigin: '198px 186px' }}>
        <rect x="148" y="138" width="98" height="48" fill="#162442" stroke="rgba(247,244,236,0.36)" strokeWidth="1.2" />
        <rect x="148" y="138" width="98" height="6" fill="rgba(247,244,236,0.22)" />
        {/* Meshing Gears */}
        <g className="prog-gear-cw" style={{ transformOrigin: '182px 110px' }}>
          <circle cx="182" cy="110" r="18" fill="none" stroke="var(--palette-ivory)" strokeWidth="5" strokeDasharray="6 4.5" />
          <circle cx="182" cy="110" r="13" fill="none" stroke="rgba(247,244,236,0.6)" strokeWidth="1.4" />
          <circle cx="182" cy="110" r="4.5" fill="var(--palette-orange)" />
        </g>
        <g className="prog-gear-ccw prog-detail-desktop" style={{ transformOrigin: '214px 120px' }}>
          <circle cx="214" cy="120" r="12" fill="none" stroke="var(--palette-orange)" strokeWidth="4" strokeDasharray="5 3.6" />
          <circle cx="214" cy="120" r="3.5" fill="var(--palette-ivory)" />
        </g>
        <text x="160" y="166" fontSize="6.5" fontFamily="monospace" fill="rgba(247,244,236,0.7)" letterSpacing="0.8">
          MECHANICAL
        </text>
      </g>

      {/* ZONE C (Center): Cable-Stayed Civil Bridge Model */}
      <g className="prog-stall prog-delay-3" style={{ transformOrigin: '322px 186px' }}>
        <rect x="266" y="124" width="122" height="62" fill="#162442" stroke="var(--palette-ivory)" strokeWidth="1.3" />
        <rect x="266" y="124" width="122" height="7" fill="var(--palette-red)" />
        {/* Bridge deck */}
        <line x1="276" y1="108" x2="378" y2="108" stroke="var(--palette-ivory)" strokeWidth="2.8" />
        {/* Twin pylons */}
        <line x1="302" y1="68" x2="302" y2="124" stroke="var(--palette-ivory)" strokeWidth="2.4" />
        <line x1="352" y1="68" x2="352" y2="124" stroke="var(--palette-ivory)" strokeWidth="2.4" />
        {/* Stay cables */}
        <path
          d="M302 72 L278 108 M302 80 L286 108 M302 72 L322 108 M352 72 L332 108 M352 80 L342 108 M352 72 L376 108"
          stroke="rgba(247,244,236,0.58)"
          strokeWidth="0.9"
        />
        {/* Moving miniature vehicle crossing bridge */}
        <rect x="278" y="102" width="10" height="4.5" fill="var(--palette-orange)" className="prog-bridge-car" />
        <text x="278" y="152" fontSize="6.5" fontFamily="monospace" fill="rgba(247,244,236,0.75)" letterSpacing="0.8">
          CIVIL &amp; ARCH
        </text>
        <text x="278" y="164" fontSize="5.8" fontFamily="monospace" fill="var(--palette-orange)" letterSpacing="0.6">
          LIVE MODEL
        </text>
      </g>

      {/* ZONE D (Right): Industrial Robotic Arm + Electronics PCB */}
      <g className="prog-stall prog-delay-4" style={{ transformOrigin: '466px 186px' }}>
        <rect x="408" y="138" width="118" height="48" fill="#162442" stroke="rgba(247,244,236,0.36)" strokeWidth="1.2" />
        <rect x="408" y="138" width="118" height="6" fill="var(--palette-orange)" />
        {/* Electronic PCB traces + moving signal pulse */}
        <g className="prog-detail-desktop">
          <rect x="476" y="152" width="38" height="24" fill="#10243B" stroke="rgba(247,244,236,0.4)" strokeWidth="0.9" />
          <path d="M482 158h12v10h14" fill="none" stroke="rgba(255,133,0,0.6)" strokeWidth="1.1" />
          <rect x="490" y="161" width="8" height="7" fill="var(--palette-ivory)" />
          <circle cx="482" cy="158" r="2" fill="var(--palette-orange)" className="prog-pcb-dot" />
        </g>
        {/* Articulated Robotic Arm */}
        <rect x="424" y="128" width="22" height="10" fill="var(--palette-ivory)" />
        <g className="prog-arm-base" style={{ transformOrigin: '435px 128px' }}>
          <line x1="435" y1="128" x2="452" y2="88" stroke="var(--palette-ivory)" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="435" cy="128" r="5" fill="var(--palette-orange)" />
          <g className="prog-arm-forearm" style={{ transformOrigin: '452px 88px' }}>
            <line x1="452" y1="88" x2="486" y2="104" stroke="var(--palette-orange)" strokeWidth="4" strokeLinecap="round" />
            <circle cx="452" cy="88" r="4.2" fill="var(--palette-ivory)" />
            <path d="M486 104 L495 100 M486 104 L495 109" stroke="var(--palette-ivory)" strokeWidth="1.8" />
          </g>
        </g>
        <text x="418" y="166" fontSize="6.5" fontFamily="monospace" fill="rgba(247,244,236,0.7)" letterSpacing="0.8">
          ROBOTICS / ECE
        </text>
      </g>

      {/* Subtle architectural visitor silhouettes */}
      {[
        { x: 136, h: 20 },
        { x: 256, h: 22 },
        { x: 270, h: 18 },
        { x: 398, h: 21 },
      ].map((v, idx) => (
        <g key={v.x} className={`prog-visitor ${idx % 2 === 0 ? 'prog-detail-desktop' : ''}`}>
          <circle cx={v.x} cy={186 - v.h - 4} r="3.4" fill="rgba(247,244,236,0.52)" />
          <path d={`M${v.x - 4.5} 186 L${v.x - 3.2} ${186 - v.h} L${v.x + 3.2} ${186 - v.h} L${v.x + 4.5} 186 Z`} fill="rgba(247,244,236,0.42)" />
        </g>
      ))}

      {/* Top metadata bar */}
      <text x="20" y="14" fontSize="7.2" fontFamily="monospace" fill="rgba(247,244,236,0.6)" letterSpacing="1.2">
        CONCEPTUAL MULTIDISCIPLINARY EXHIBITION FLOOR · ZONES 01–07
      </text>
    </svg>
  );
}

/** DAY 02 · Stage 03 — Curtains part, trophy rises under soft spotlight, minimal golden particles. */
function ClosingCeremonyVisual() {
  return (
    <svg
      viewBox="0 0 360 128"
      className="prog-svg w-full h-auto"
      role="img"
      aria-label="Opening stage curtain revealing trophy under spotlight with minimal golden particles"
    >
      {/* Spotlight beam */}
      <polygon points="180,8 122,114 238,114" fill="rgba(255,133,0,0.16)" className="prog-entrance-glow" />
      <line x1="118" y1="114" x2="242" y2="114" stroke="rgba(247,244,236,0.4)" strokeWidth="1.2" />

      {/* Minimal trophy silhouette emerging on pedestal */}
      <g className="prog-trophy">
        <rect x="160" y="96" width="40" height="18" fill="#1F3157" stroke="rgba(247,244,236,0.45)" strokeWidth="1" />
        <path d="M167 42h26v18a13 13 0 0 1-26 0V42Z" fill="var(--palette-orange)" stroke="var(--palette-ivory)" strokeWidth="1" />
        <path d="M167 48h-8a8 8 0 0 0 8 10M193 48h8a8 8 0 0 1-8 10" fill="none" stroke="var(--palette-orange)" strokeWidth="2.4" />
        <rect x="176" y="73" width="8" height="15" fill="var(--palette-ivory)" />
        <rect x="167" y="88" width="26" height="8" fill="var(--palette-orange)" />
      </g>

      {/* Restrained golden particles rising */}
      {[
        { cx: 140, cy: 76, r: 1.8, cls: 'prog-p1' },
        { cx: 158, cy: 52, r: 1.4, cls: 'prog-p2' },
        { cx: 206, cy: 48, r: 1.7, cls: 'prog-p3' },
        { cx: 222, cy: 72, r: 1.3, cls: 'prog-p4' },
        { cx: 180, cy: 32, r: 1.5, cls: 'prog-p2' },
      ].map((p) => (
        <circle key={`${p.cx}-${p.cy}`} cx={p.cx} cy={p.cy} r={p.r} fill="var(--palette-orange)" className={`prog-particle ${p.cls}`} />
      ))}

      {/* Parting theatrical curtains */}
      <rect x="12" y="10" width="168" height="104" fill="#182747" stroke="rgba(247,244,236,0.22)" strokeWidth="1" className="prog-curtain-left" />
      <rect x="180" y="10" width="168" height="104" fill="#182747" stroke="rgba(247,244,236,0.22)" strokeWidth="1" className="prog-curtain-right" />
      {/* Subtle architectural drapery folds */}
      <path d="M52 10v104M94 10v104M136 10v104" stroke="rgba(247,244,236,0.08)" strokeWidth="1" className="prog-curtain-left" />
      <path d="M224 10v104M266 10v104M308 10v104" stroke="rgba(247,244,236,0.08)" strokeWidth="1" className="prog-curtain-right" />

      {/* Header rod */}
      <line x1="12" y1="10" x2="348" y2="10" stroke="var(--palette-orange)" strokeWidth="2.5" />

      <text x="16" y="124" fontSize="6.8" fontFamily="monospace" fill="rgba(247,244,236,0.55)" letterSpacing="1">
        CLOSING // CELEBRATING INNOVATION
      </text>
    </svg>
  );
}

export function ProgrammeStageVisual({ id }: { id: ProgrammeIllustrationId }) {
  switch (id) {
    case 'idea':
      return <IdeaDevelopmentVisual />;
    case 'ppt':
      return <PptPreparationVisual />;
    case 'submission':
      return <OnlineSubmissionVisual />;
    case 'inauguration':
      return <InaugurationVisual />;
    case 'showcase':
      return <ProjectExhibitionVisual />;
    case 'finale':
      return <ClosingCeremonyVisual />;
  }
}
