import { EXHIBITION_PALETTE } from '../config/exhibitionSceneConfig';
import { EXHIBITION_THEMES } from '../config/exhibitionThemes';
import type { ExhibitionTheme } from '../types/exhibition.types';
import { cn } from '@/lib/cn';

export interface ExhibitionFallbackProps {
  activeTheme: ExhibitionTheme;
  mode?: 'loading' | 'static';
  message?: string;
  className?: string;
}

const FALLBACK_STALL_POSITIONS: Record<string, { x: number; y: number; w: number; h: number }> = {
  'computing-ai': { x: 162, y: 108, w: 86, h: 42 },
  'robotics-mechatronics': { x: 277, y: 108, w: 86, h: 42 },
  'mechanical-engineering': { x: 392, y: 108, w: 86, h: 42 },
  'energy-sustainability': { x: 112, y: 172, w: 56, h: 72 },
  'electronics-communication': { x: 472, y: 172, w: 56, h: 72 },
  'biotechnology-healthcare': { x: 168, y: 248, w: 86, h: 42 },
  'civil-engineering': { x: 386, y: 248, w: 86, h: 42 },
};

/**
 * Lightweight zero-WebGL architectural schematic fallback matching the exact
 * connected seven-stall U-plan exhibition layout. Displays truthful loading
 * status without fake percentages or decorative clutter.
 */
export function ExhibitionFallback({
  activeTheme,
  mode = 'static',
  message,
  className,
}: ExhibitionFallbackProps) {
  return (
    <div
      role="img"
      aria-label={`${activeTheme.signage.zoneLabel} — ${activeTheme.title}. ${
        mode === 'loading' ? 'Preparing exhibition' : 'Schematic exhibition hall preview'
      }`}
      className={cn(
        'relative w-full h-full flex items-center justify-center overflow-hidden select-none',
        className,
      )}
      style={{
        background: `radial-gradient(circle at 50% 42%, #2B394F 0%, ${EXHIBITION_PALETTE.slateNavy} 45%, ${EXHIBITION_PALETTE.deepNavy} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 640 400"
        className="w-full h-full max-w-[680px]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <pattern id="ie-fallback-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" stroke="rgba(240,236,226,0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="400" fill="url(#ie-fallback-grid)" />

        {/* Floorplan plinth */}
        <rect
          x="90"
          y="88"
          width="460"
          height="228"
          fill="#162135"
          stroke="rgba(240,236,226,0.22)"
          strokeWidth="1.5"
        />

        {/* Central T-walkway */}
        <rect x="282" y="156" width="76" height="160" fill="#202E46" />
        <rect x="176" y="182" width="288" height="48" fill="#202E46" />

        {/* Main Entrance Gate */}
        <rect x="272" y="308" width="96" height="12" fill={EXHIBITION_PALETTE.warmIvory} />
        <rect x="294" y="316" width="52" height="3" fill={EXHIBITION_PALETTE.signatureOrange} />

        {/* All seven stall schematic footprints */}
        {EXHIBITION_THEMES.map((theme) => {
          const box = FALLBACK_STALL_POSITIONS[theme.id];
          if (!box) return null;
          const isSelected = theme.id === activeTheme.id;
          return (
            <g key={theme.id}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                fill={isSelected ? EXHIBITION_PALETTE.warmIvory : '#23314A'}
                stroke={
                  isSelected
                    ? EXHIBITION_PALETTE.signatureOrange
                    : 'rgba(240,236,226,0.34)'
                }
                strokeWidth={isSelected ? 2 : 1}
              />
              <text
                x={box.x + box.w / 2}
                y={box.y + box.h / 2 + 4}
                textAnchor="middle"
                fill={
                  isSelected
                    ? EXHIBITION_PALETTE.brandNavy
                    : 'rgba(240,236,226,0.82)'
                }
                fontSize="11"
                fontWeight="700"
                fontFamily="Space Grotesk Variable, system-ui, sans-serif"
              >
                Z{theme.code}
              </text>
            </g>
          );
        })}

        {/* Branded caption */}
        <text
          x="320"
          y="352"
          textAnchor="middle"
          fill={EXHIBITION_PALETTE.warmIvory}
          fontSize="12"
          fontWeight="700"
          letterSpacing="2.8"
          fontFamily="Space Grotesk Variable, system-ui, sans-serif"
        >
          RRGI EXHIBITION 2026
        </text>
        <text
          x="320"
          y="371"
          textAnchor="middle"
          fill={EXHIBITION_PALETTE.signatureOrange}
          fontSize="10"
          fontWeight="600"
          letterSpacing="1.8"
          fontFamily="Manrope Variable, system-ui, sans-serif"
        >
          {message
            ? message.toUpperCase()
            : mode === 'loading'
              ? 'PREPARING EXHIBITION...'
              : `${activeTheme.signage.zoneLabel} · ${activeTheme.title.toUpperCase()}`}
        </text>
      </svg>
    </div>
  );
}
