import { cn } from '@/lib/cn';
import { INTERNAL_SCENE_TOKENS } from './exhibitionVisualTokens';

export interface StaticSceneFallbackProps {
  title: string;
  subtitle?: string;
  variant?: 'pavilion' | 'miniature' | 'stall' | 'booklet';
  className?: string;
}

/**
 * Lightweight zero-WebGL architectural isometric fallback shown immediately
 * while lazy 3D scenes initialize, on prefers-reduced-motion, or when WebGL is
 * unavailable. Matches the finalized preloader's drafting aesthetic.
 */
export function StaticSceneFallback({
  title,
  subtitle = 'RRGI EXHIBITION 2026',
  variant = 'pavilion',
  className,
}: StaticSceneFallbackProps) {
  const { deepNavy, warmIvory, signatureOrange, navyPlate } =
    INTERNAL_SCENE_TOKENS.palette;

  return (
    <div
      role="img"
      aria-label={`${title} — ${subtitle}`}
      className={cn(
        'relative w-full h-full flex items-center justify-center overflow-hidden select-none',
        className,
      )}
      style={{ backgroundColor: deepNavy }}
    >
      <svg
        viewBox="0 0 640 380"
        className="w-full h-full max-w-[640px]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${variant}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" stroke="rgba(247,244,236,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="380" fill={`url(#grid-${variant})`} />

        {/* Isometric architectural plinth */}
        <polygon points="320,96 520,196 320,296 120,196" fill={navyPlate} stroke="rgba(247,244,236,0.22)" />
        <polygon points="120,196 320,296 320,318 120,218" fill="#0B1328" />
        <polygon points="320,296 520,196 520,218 320,318" fill="#15223D" />

        {variant === 'booklet' ? (
          <>
            <polygon points="210,168 320,122 320,248 210,218" fill={warmIvory} stroke={deepNavy} />
            <polygon points="320,122 432,168 432,218 320,248" fill="#EFEAE0" stroke={deepNavy} />
            <line x1="238" y1="176" x2="298" y2="150" stroke={signatureOrange} strokeWidth="3" />
            <line x1="344" y1="152" x2="404" y2="178" stroke={deepNavy} strokeOpacity="0.4" strokeWidth="2" />
            <line x1="344" y1="174" x2="404" y2="200" stroke={deepNavy} strokeOpacity="0.4" strokeWidth="2" />
          </>
        ) : (
          <>
            {/* Minimal architectural pavilion frames */}
            <rect x="218" y="138" width="64" height="58" fill={warmIvory} fillOpacity="0.92" />
            <rect x="288" y="114" width="64" height="82" fill={warmIvory} />
            <rect x="358" y="146" width="64" height="50" fill="#EFEAE0" />
            <rect x="218" y="132" width="204" height="8" fill={signatureOrange} />
            <line x1="164" y1="226" x2="476" y2="226" stroke="rgba(247,244,236,0.22)" strokeDasharray="6 6" />
          </>
        )}

        <text
          x="320"
          y="344"
          textAnchor="middle"
          fill={warmIvory}
          fontFamily="Space Grotesk Variable, system-ui, sans-serif"
          fontSize="13"
          fontWeight="700"
          letterSpacing="3"
        >
          {title.toUpperCase()}
        </text>
        <text
          x="320"
          y="362"
          textAnchor="middle"
          fill={signatureOrange}
          fontFamily="Manrope Variable, system-ui, sans-serif"
          fontSize="10"
          fontWeight="600"
          letterSpacing="2.4"
        >
          {subtitle.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
