import type { CSSProperties, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface EditorialGridProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  align?: 'start' | 'center' | 'end' | 'stretch';
  rowGap?: string;
}

const ALIGN_MAP: Record<NonNullable<EditorialGridProps['align']>, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

/**
 * Centralized 12 (desktop) / 8 (tablet) / 4 (mobile) column Swiss Editorial Grid.
 */
export function EditorialGrid({
  children,
  as: Component = 'div',
  className,
  align = 'stretch',
  rowGap,
}: EditorialGridProps) {
  return (
    <Component
      className={cn('editorial-grid', ALIGN_MAP[align], className)}
      style={rowGap ? ({ rowGap } as CSSProperties) : undefined}
    >
      {children}
    </Component>
  );
}

export interface GridItemProps {
  children: ReactNode;
  as?: ElementType;
  /** Mobile span (4-column grid, defaults to 4). */
  span?: number;
  /** Tablet span (8-column grid, defaults to mobile span clamped or 8). */
  mdSpan?: number;
  /** Desktop span (12-column grid, defaults to mdSpan or 12). */
  lgSpan?: number;
  /** Optional explicit grid-column start line per breakpoint. */
  start?: number;
  mdStart?: number;
  lgStart?: number;
  className?: string;
}

/**
 * Responsive grid placement primitive backed by CSS custom properties so any
 * asymmetric, bento, offset, or editorial composition stays cleanly typed.
 */
export function GridItem({
  children,
  as: Component = 'div',
  span = 4,
  mdSpan,
  lgSpan,
  start,
  mdStart,
  lgStart,
  className,
}: GridItemProps) {
  const effectiveMdSpan = mdSpan ?? (span === 4 ? 8 : Math.min(span * 2, 8));
  const effectiveLgSpan = lgSpan ?? (mdSpan === 8 || (!mdSpan && span === 4) ? 12 : Math.min(effectiveMdSpan, 12));

  const style = {
    '--gi-span': String(span),
    '--gi-md-span': String(effectiveMdSpan),
    '--gi-lg-span': String(effectiveLgSpan),
    ...(start ? { '--gi-start': String(start) } : {}),
    ...(mdStart ? { '--gi-md-start': String(mdStart) } : {}),
    ...(lgStart ? { '--gi-lg-start': String(lgStart) } : {}),
  } as CSSProperties;

  return (
    <Component
      className={cn(
        'min-w-0',
        start
          ? '[grid-column:var(--gi-start)/span_var(--gi-span)]'
          : '[grid-column:span_var(--gi-span)/span_var(--gi-span)]',
        mdStart
          ? 'md:[grid-column:var(--gi-md-start)/span_var(--gi-md-span)]'
          : 'md:[grid-column:span_var(--gi-md-span)/span_var(--gi-md-span)]',
        lgStart
          ? 'lg:[grid-column:var(--gi-lg-start)/span_var(--gi-lg-span)]'
          : 'lg:[grid-column:span_var(--gi-lg-span)/span_var(--gi-lg-span)]',
        className,
      )}
      style={style}
    >
      {children}
    </Component>
  );
}
