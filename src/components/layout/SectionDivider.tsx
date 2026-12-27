import { cn } from '@/lib/cn';
import { OrangeAsterisk } from '@/components/brand';

export interface SectionDividerProps {
  variant?: 'hairline' | 'strong' | 'dotted' | 'accent';
  label?: string;
  chapter?: string;
  withMark?: boolean;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Editorial structural divider providing crisp chapter pacing without cards.
 */
export function SectionDivider({
  variant = 'hairline',
  label,
  chapter,
  withMark = false,
  tone = 'dark',
  className,
}: SectionDividerProps) {
  const isLight = tone === 'light';
  const borderClass =
    variant === 'strong'
      ? isLight
        ? 'border-t-2 border-ivory'
        : 'border-t-2 border-navy'
      : variant === 'dotted'
        ? isLight
          ? 'border-t border-dotted border-ivory/40'
          : 'border-t border-dotted border-navy/40'
        : variant === 'accent'
          ? 'border-t border-orange'
          : isLight
            ? 'border-t border-ivory/20'
            : 'border-t border-ivory-rule';

  if (!label && !chapter && !withMark) {
    return <hr className={cn('w-full border-0', borderClass, className)} />;
  }

  return (
    <div
      role="separator"
      className={cn('flex items-center gap-4 w-full', className)}
    >
      {withMark && <OrangeAsterisk size={14} />}
      {chapter && (
        <span
          className={cn(
            'type-label type-tabular shrink-0',
            isLight ? 'text-ivory' : 'text-navy',
          )}
        >
          {chapter}
        </span>
      )}
      <span aria-hidden="true" className={cn('flex-1', borderClass)} />
      {label && (
        <span
          className={cn(
            'type-label shrink-0',
            isLight ? 'text-ivory/75' : 'text-slate-ink',
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
}
