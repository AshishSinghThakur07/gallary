import { cn } from '@/lib/cn';

export type PaperEdgeVariant =
  | 'torn'
  | 'deckled'
  | 'folded'
  | 'layered'
  | 'straight'
  | 'perforated';

export interface PaperEdgeProps {
  /** Edge silhouette connecting two adjacent catalogue bands. */
  variant: PaperEdgeVariant;
  /** Fill color of the incoming surface that this edge belongs to (e.g. 'var(--palette-ivory)'). */
  fill: string;
  /** Background color visible *behind* the cutout (optional — defaults transparent to let parent show). */
  backFill?: string;
  /** Optional secondary offset paper layer behind the main edge for tactile depth. */
  layerFill?: string;
  /** Placement: 'top' sits at the top boundary of a section facing upward; 'bottom' faces downward. */
  position?: 'top' | 'bottom';
  /** Mirror horizontally for visual variety across adjacent sections. */
  flipX?: boolean;
  /** Subtle physical elevation shadow separating sheets. */
  shadow?: boolean;
  className?: string;
}

/**
 * Hand-crafted organic asymmetric SVG paths (zero repetitive triangular zigzags).
 * ViewBox: 1440 x 56.
 */
const EDGE_PATHS: Record<Exclude<PaperEdgeVariant, 'straight' | 'perforated' | 'folded'>, string> = {
  // Natural irregular torn-paper ridge across full viewport width
  torn: 'M0,26 C42,24 68,36 112,33 C158,30 184,14 236,18 C288,22 318,38 372,34 C418,31 452,16 508,21 C564,26 594,40 648,32 C704,24 736,10 792,16 C848,22 882,39 940,35 C994,31 1028,15 1084,19 C1138,23 1172,38 1226,31 C1282,24 1326,12 1384,20 C1412,24 1428,28 1440,25 L1440,56 L0,56 Z',
  // Softer deckled handmade cotton-rag edge
  deckled: 'M0,30 C86,27 148,35 244,31 C336,27 408,20 512,26 C618,32 694,37 796,29 C898,21 982,25 1088,33 C1194,41 1278,24 1372,27 C1408,28 1426,31 1440,29 L1440,56 L0,56 Z',
  // Layered offset catalogue sheet with gentle step
  layered: 'M0,22 C190,19 360,29 560,24 C760,19 930,30 1140,25 C1280,22 1370,18 1440,21 L1440,56 L0,56 Z',
};

const LAYER_OFFSET_PATHS: Partial<Record<PaperEdgeVariant, string>> = {
  torn: 'M0,18 C64,28 120,12 190,16 C272,20 330,32 424,22 C516,12 588,28 692,20 C796,12 872,30 968,20 C1064,10 1146,28 1244,19 C1334,11 1392,24 1440,17 L1440,56 L0,56 Z',
  deckled: 'M0,21 C120,26 240,16 380,22 C520,28 660,18 820,22 C980,26 1120,16 1260,21 C1350,24 1405,22 1440,20 L1440,56 L0,56 Z',
  layered: 'M0,12 C220,16 440,9 680,14 C920,19 1160,11 1440,14 L1440,56 L0,56 Z',
};

/**
 * Reusable organic SVG paper border connecting adjacent exhibition catalogue bands.
 * Supports torn, deckled, folded, layered, straight printed, and perforated ticket edges.
 */
export function PaperEdge({
  variant,
  fill,
  backFill = 'transparent',
  layerFill,
  position = 'top',
  flipX = false,
  shadow = true,
  className,
}: PaperEdgeProps) {
  if (variant === 'straight') {
    return (
      <div
        aria-hidden="true"
        className={cn('relative w-full overflow-hidden leading-[0] select-none pointer-events-none', className)}
        style={{ backgroundColor: backFill }}
      >
        <div
          className="h-[3px] w-full"
          style={{
            backgroundColor: fill,
            borderTop: '1px solid rgba(16, 27, 53, 0.22)',
            boxShadow: shadow ? '0 -1px 3px rgba(16, 27, 53, 0.06)' : undefined,
          }}
        />
      </div>
    );
  }

  if (variant === 'perforated') {
    // Admission-ticket circular scallop perforation along edge
    const notches = 36;
    const step = 1440 / notches;
    const r = 9;
    let d = 'M0,24 ';
    for (let i = 0; i < notches; i += 1) {
      const xStart = i * step + (step / 2 - r);
      const xEnd = i * step + (step / 2 + r);
      d += `L${xStart.toFixed(1)},24 A${r},${r} 0 0,0 ${xEnd.toFixed(1)},24 `;
    }
    d += 'L1440,24 L1440,48 L0,48 Z';

    return (
      <div
        aria-hidden="true"
        className={cn('relative w-full overflow-hidden leading-[0] select-none pointer-events-none', className)}
        style={{
          backgroundColor: backFill,
          transform: position === 'bottom' ? 'scaleY(-1)' : undefined,
        }}
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="block w-full h-[22px] sm:h-[28px] md:h-[34px]"
          style={{
            filter: shadow ? 'drop-shadow(0 -2px 4px rgba(16, 27, 53, 0.14))' : undefined,
          }}
        >
          <path d={d} fill={fill} />
          {/* Subtle printed dash perforation guide line inside ticket edge */}
          <line
            x1="0"
            y1="38"
            x2="1440"
            y2="38"
            stroke="rgba(16, 27, 53, 0.22)"
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'folded') {
    return (
      <div
        aria-hidden="true"
        className={cn('relative w-full overflow-hidden leading-[0] select-none pointer-events-none', className)}
        style={{
          backgroundColor: backFill,
          transform: [
            position === 'bottom' ? 'scaleY(-1)' : '',
            flipX ? 'scaleX(-1)' : '',
          ]
            .filter(Boolean)
            .join(' ') || undefined,
        }}
      >
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="block w-full h-[30px] sm:h-[40px] md:h-[48px]"
        >
          {/* Main folded sheet edge */}
          <path
            d="M0,26 L1330,26 L1440,60 L0,60 Z"
            fill={fill}
            style={{
              filter: shadow ? 'drop-shadow(0 -3px 6px rgba(16, 27, 53, 0.12))' : undefined,
            }}
          />
          {/* Turned dog-ear flap triangle in right margin */}
          <path d="M1330,26 L1382,6 L1440,60 Z" fill="rgba(16, 27, 53, 0.14)" />
          <path d="M1330,26 L1378,10 L1412,50 Z" fill={layerFill ?? '#E6E0D3'} />
          <line
            x1="0"
            y1="26"
            x2="1330"
            y2="26"
            stroke="rgba(16, 27, 53, 0.16)"
            strokeWidth="1"
          />
        </svg>
      </div>
    );
  }

  const mainPath = EDGE_PATHS[variant];
  const offsetPath = LAYER_OFFSET_PATHS[variant];

  return (
    <div
      aria-hidden="true"
      className={cn('relative w-full overflow-hidden leading-[0] select-none pointer-events-none', className)}
      style={{
        backgroundColor: backFill,
        transform:
          [
            position === 'bottom' ? 'scaleY(-1)' : '',
            flipX ? 'scaleX(-1)' : '',
          ]
            .filter(Boolean)
            .join(' ') || undefined,
      }}
    >
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className={cn(
          'block w-full',
          variant === 'torn'
            ? 'h-[26px] sm:h-[36px] md:h-[44px]'
            : variant === 'deckled'
              ? 'h-[22px] sm:h-[30px] md:h-[36px]'
              : 'h-[24px] sm:h-[32px] md:h-[38px]',
        )}
      >
        {offsetPath && layerFill && (
          <path d={offsetPath} fill={layerFill} opacity="0.95" />
        )}
        <path
          d={mainPath}
          fill={fill}
          style={{
            filter: shadow ? 'drop-shadow(0 -2px 5px rgba(16, 27, 53, 0.12))' : undefined,
          }}
        />
      </svg>
    </div>
  );
}
