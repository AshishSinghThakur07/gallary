import type { IllustrationId } from '../types/illustration.types';
import { OVERVIEW_DISCIPLINES } from './config/overviewLayout';

export interface OverviewFallbackSVGProps {
  mode?: 'loading' | 'static';
  onSelectDiscipline?: (id: IllustrationId) => void;
}

/**
 * Lightweight zero-WebGL isometric SVG fallback for IA-14 Connected Ecosystem.
 * Used both as the instant matching poster during async chunk loading and as
 * an accessible fallback on non-WebGL / FALLBACK devices.
 */
export function OverviewFallbackSVG({
  mode = 'static',
  onSelectDiscipline,
}: OverviewFallbackSVGProps) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 38% 36%, #24364E 0%, #162236 52%, #0D1422 100%)',
      }}
      role="img"
      aria-label="Isometric engineering ecosystem connecting Energy, Civil, Electronics, Mechanical, Computing & AI, Robotics, and Biotechnology disciplines."
    >
      <style>{`
        @keyframes ia14Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes ia14Dash { to { stroke-dashoffset: -28; } }
        @keyframes ia14Pulse { 0%,100% { opacity: 0.25; } 50% { opacity: 0.9; } }
        @keyframes ia14Car { 0% { transform: translate(-26px, 12px); } 100% { transform: translate(34px, -16px); } }
        @media (prefers-reduced-motion: reduce) {
          .ia14-anim { animation: none !important; }
        }
      `}</style>

      <svg
        viewBox="0 0 640 400"
        className="w-full h-full max-w-[780px] p-4"
        aria-hidden="true"
      >
        {/* Soft grounded floating shadow beneath island */}
        <ellipse cx="320" cy="346" rx="228" ry="38" fill="#05080F" opacity="0.52" />

        {/* IA-15 layered floating matte-graphite base platform */}
        <polygon points="320,96 576,214 320,322 64,214" fill="#2A3648" stroke="#B7C1CD" strokeOpacity="0.5" strokeWidth="1.2" />
        <polygon points="74,222 320,334 566,222 566,232 320,342 74,232" fill="#46566C" opacity="0.9" />
        <polygon points="64,232 320,344 320,356 64,244" fill="#1C2636" />
        <polygon points="576,232 320,344 320,356 576,244" fill="#141E2D" />

        {/* Subtle connected copper pathways toward center CPU */}
        <g fill="none" stroke="#B77B48" strokeWidth="1.6" strokeOpacity="0.8">
          <polyline points="175,188 265,214" />
          <polyline points="322,158 322,196" />
          <polyline points="462,188 378,214" />
          <polyline points="196,256 268,236" />
          <polyline points="444,248 374,230" />
          <polyline points="384,284 352,248" />
        </g>
        <g
          fill="none"
          stroke="#FF9A2E"
          strokeWidth="2"
          strokeDasharray="6 22"
          className="ia14-anim"
          style={{ animation: 'ia14Dash 2.6s linear infinite' }}
        >
          <polyline points="175,188 265,214" />
          <polyline points="322,158 322,196" />
          <polyline points="462,188 378,214" />
          <polyline points="196,256 268,236" />
          <polyline points="444,248 374,230" />
          <polyline points="384,284 352,248" />
        </g>

        {/* 07 Energy — Wind turbine + solar panel (rear left) */}
        <g transform="translate(166, 178)">
          <ellipse cx="0" cy="8" rx="34" ry="15" fill="#73866A" opacity="0.72" />
          <line x1="-10" y1="6" x2="-10" y2="-62" stroke="#F2EEE5" strokeWidth="4" />
          <g
            transform="translate(-10, -62)"
            className="ia14-anim"
            style={{ animation: 'ia14Spin 4s linear infinite', transformOrigin: '-10px -62px' }}
          >
            <g transform="translate(10, 62)">
              <line x1="-10" y1="-62" x2="-10" y2="-88" stroke="#F2EEE5" strokeWidth="3" strokeLinecap="round" />
              <line x1="-10" y1="-62" x2="12" y2="-50" stroke="#F2EEE5" strokeWidth="3" strokeLinecap="round" />
              <line x1="-10" y1="-62" x2="-32" y2="-50" stroke="#F2EEE5" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
          <circle cx="-10" cy="-62" r="3.5" fill="#FF8500" />
          <polygon points="8,0 32,-6 38,8 14,14" fill="#28476B" stroke="#C2CAD3" strokeWidth="1" />
        </g>

        {/* 05 Civil — Cable-stayed bridge (rear center) */}
        <g transform="translate(320, 146)">
          <line x1="-58" y1="16" x2="58" y2="-4" stroke="#C3C4C0" strokeWidth="5" />
          <line x1="-26" y1="14" x2="-26" y2="-36" stroke="#C3C4C0" strokeWidth="4" />
          <line x1="26" y1="4" x2="26" y2="-46" stroke="#C3C4C0" strokeWidth="4" />
          <g stroke="#DCE3EE" strokeWidth="0.9" opacity="0.72">
            <line x1="-26" y1="-34" x2="-52" y2="14" />
            <line x1="-26" y1="-34" x2="-2" y2="6" />
            <line x1="26" y1="-44" x2="2" y2="4" />
            <line x1="26" y1="-44" x2="52" y2="-4" />
          </g>
          <circle
            cx="0"
            cy="4"
            r="3"
            fill="#FF8500"
            className="ia14-anim"
            style={{ animation: 'ia14Car 5.5s linear infinite' }}
          />
        </g>

        {/* 04 Electronics — Comms tower (rear right) */}
        <g transform="translate(466, 174)">
          <polygon points="-24,8 0,-4 24,8 0,20" fill="#2E5649" />
          <polygon points="-5,8 0,-56 5,8" fill="#8F99A5" />
          <circle cx="0" cy="-58" r="3.5" fill="#FF8500" />
          <circle
            cx="0"
            cy="-58"
            r="14"
            fill="none"
            stroke="#FF9A2E"
            strokeWidth="1.2"
            className="ia14-anim"
            style={{ animation: 'ia14Pulse 3s ease-out infinite' }}
          />
        </g>

        {/* 03 Mechanical — Engine gears (center left) */}
        <g transform="translate(192, 248)">
          <polygon points="-32,4 8,-14 40,2 0,20" fill="#262E3C" />
          <rect x="-24" y="-22" width="38" height="22" rx="2" fill="#3B4453" stroke="#8F99A5" strokeWidth="1" />
          <circle cx="-12" cy="-11" r="6" fill="#C2CAD3" />
          <circle cx="2" cy="-11" r="6" fill="#C2CAD3" />
          <circle
            cx="24"
            cy="-6"
            r="10"
            fill="none"
            stroke="#B77B48"
            strokeWidth="4"
            strokeDasharray="4 3"
            className="ia14-anim"
            style={{ animation: 'ia14Spin 2.5s linear infinite', transformOrigin: '24px -6px' }}
          />
        </g>

        {/* 01 Computing & AI — Central Processor Hub */}
        <g transform="translate(320, 224)">
          <polygon points="0,-32 62,0 0,32 -62,0" fill="#243550" stroke="#8F99A5" strokeWidth="1.2" />
          <polygon points="0,-18 32,0 0,18 -32,0" fill="#C2CAD3" />
          <polygon
            points="0,-8 14,0 0,8 -14,0"
            fill="#FF8500"
            className="ia14-anim"
            style={{ animation: 'ia14Pulse 2.8s ease-in-out infinite' }}
          />
        </g>

        {/* 02 Robotics — Articulated arm (center right) */}
        <g transform="translate(454, 242)">
          <polygon points="-28,6 0,-8 28,6 0,20" fill="#262E3C" />
          <line x1="-12" y1="2" x2="-4" y2="-34" stroke="#F2EEE5" strokeWidth="5" strokeLinecap="round" />
          <line x1="-4" y1="-34" x2="18" y2="-18" stroke="#8F99A5" strokeWidth="4" strokeLinecap="round" />
          <circle cx="-4" cy="-34" r="4" fill="#FF8500" />
          <rect x="14" y="-18" width="8" height="10" fill="#FF8500" rx="1" />
        </g>

        {/* 06 Biotechnology — DNA helix (front right) */}
        <g transform="translate(386, 286)">
          <ellipse cx="0" cy="8" rx="18" ry="8" fill="#262E3C" />
          <path d="M-8,-44 C10,-32 -10,-18 8,-6 C12,-2 6,4 -4,4" fill="none" stroke="#408B83" strokeWidth="3" />
          <path d="M8,-44 C-10,-32 10,-18 -8,-6 C-12,-2 -6,4 4,4" fill="none" stroke="#F2EEE5" strokeWidth="3" />
          <line x1="-6" y1="-34" x2="6" y2="-34" stroke="#5C82A8" strokeWidth="2" />
          <line x1="-6" y1="-22" x2="6" y2="-22" stroke="#CC7862" strokeWidth="2" />
          <line x1="-6" y1="-10" x2="6" y2="-10" stroke="#5C82A8" strokeWidth="2" />
        </g>
      </svg>

      {mode === 'loading' && (
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 font-sans text-[0.6875rem] uppercase tracking-[0.14em] text-[#CBD5E1]/85">
          Initializing interactive ecosystem…
        </span>
      )}

      {mode === 'static' && onSelectDiscipline && (
        <div className="absolute bottom-2.5 inset-x-3 flex flex-wrap justify-center gap-1.5">
          {OVERVIEW_DISCIPLINES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectDiscipline(d.id)}
              className="px-2 py-1 text-[0.625rem] font-sans font-semibold uppercase tracking-[0.06em] bg-[#101B35]/85 text-[#F7F4EC] border border-[#F7F4EC]/25 rounded-[2px] cursor-pointer hover:bg-[#FF8500] hover:text-[#101B35]"
            >
              {d.code} {d.shortName}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
