import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type SectionSurface = 'ivory' | 'white' | 'subtle' | 'navy' | 'orange';
export type SectionSpacing = 'none' | 'directory' | 'compact' | 'default' | 'spacious';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  surface?: SectionSurface;
  spacing?: SectionSpacing;
  paperTexture?: boolean;
  bordered?: boolean;
}

const SURFACE_CLASSES: Record<SectionSurface, string> = {
  ivory: 'bg-ivory text-navy',
  white: 'bg-white text-navy',
  subtle: 'bg-ivory-subtle text-navy',
  navy: 'bg-navy text-ivory',
  orange: 'bg-orange text-navy',
};

const SPACING_STYLE: Record<SectionSpacing, string | undefined> = {
  none: undefined,
  directory: 'var(--section-space-directory)',
  compact: 'var(--section-space-compact)',
  default: 'var(--section-space)',
  spacious: 'var(--section-space-spacious)',
};

/**
 * Semantic exhibition band controlling surface palette, static editorial paper
 * texture, bottom hairline border, and responsive section spacing rhythm.
 */
export function Section({
  children,
  surface = 'ivory',
  spacing = 'default',
  paperTexture = false,
  bordered = false,
  className,
  style,
  ...rest
}: SectionProps) {
  const paddingY = SPACING_STYLE[spacing];

  return (
    <section
      data-surface={surface}
      className={cn(
        'w-full motion-surface-transition',
        SURFACE_CLASSES[surface],
        paperTexture && 'surface-paper',
        bordered &&
          (surface === 'navy'
            ? 'border-b border-ivory/20'
            : surface === 'orange'
              ? 'border-b border-navy/25'
              : 'border-b border-ivory-rule'),
        className,
      )}
      style={{
        paddingBlock: paddingY,
        ...style,
      }}
      {...rest}
    >
      {children}
    </section>
  );
}
