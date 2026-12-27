import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { PaperEdge, type PaperEdgeVariant } from './PaperEdge';
import { PaperTexture } from './PaperTexture';

export type PaperSurface = 'ivory' | 'white' | 'navy' | 'orange';

export interface PaperSectionProps {
  id?: string;
  surface: PaperSurface;
  /** Optional top paper silhouette overlapping the preceding band. */
  topEdge?: PaperEdgeVariant;
  /** Surface color of the preceding band shown behind the top edge cutout. */
  prevSurfaceColor?: string;
  /** Optional secondary offset paper layer color. */
  edgeLayerColor?: string;
  flipTopEdge?: boolean;
  /** Aria label or labelledby for semantic landmark accessibility. */
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
  children: ReactNode;
}

const SURFACE_HEX: Record<PaperSurface, string> = {
  ivory: 'var(--palette-ivory)',
  white: 'var(--palette-white)',
  navy: 'var(--palette-navy)',
  orange: 'var(--palette-orange)',
};

const SURFACE_CLASSES: Record<PaperSurface, string> = {
  ivory: 'bg-ivory text-navy',
  white: 'bg-white text-navy',
  navy: 'bg-navy text-ivory',
  orange: 'bg-orange text-navy',
};

/**
 * Semantic exhibition catalogue section band with integrated paper grain,
 * scroll-margin clearance for the fixed header, and optional organic SVG
 * top boundary connecting smoothly to the previous section.
 */
export function PaperSection({
  id,
  surface,
  topEdge,
  prevSurfaceColor,
  edgeLayerColor,
  flipTopEdge = false,
  ariaLabel,
  ariaLabelledBy,
  className,
  children,
}: PaperSectionProps) {
  const textureTone =
    surface === 'navy' ? 'dark' : surface === 'orange' ? 'accent' : 'light';

  return (
    <section
      id={id}
      data-surface={surface}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        'relative w-full overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]',
        SURFACE_CLASSES[surface],
        className,
      )}
    >
      {topEdge && (
        <div className="relative z-10 -mt-px">
          <PaperEdge
            variant={topEdge}
            fill={SURFACE_HEX[surface]}
            backFill={prevSurfaceColor ?? 'transparent'}
            layerFill={edgeLayerColor}
            position="top"
            flipX={flipTopEdge}
          />
        </div>
      )}

      <PaperTexture tone={textureTone} />

      <div className="relative z-[1]">{children}</div>
    </section>
  );
}
