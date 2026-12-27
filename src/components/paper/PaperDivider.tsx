import { cn } from '@/lib/cn';
import { OrangeAsterisk } from '../brand/GeometricMarks';

export interface PaperDividerProps {
  tone?: 'light' | 'dark' | 'accent';
  withMark?: boolean;
  className?: string;
}

/**
 * Fine editorial catalogue hairline rule with optional registration tick mark.
 */
export function PaperDivider({
  tone = 'light',
  withMark = false,
  className,
}: PaperDividerProps) {
  const lineColor =
    tone === 'dark'
      ? 'bg-ivory/18'
      : tone === 'accent'
        ? 'bg-navy/25'
        : 'bg-navy/18';

  return (
    <div aria-hidden="true" className={cn('flex items-center gap-3 w-full', className)}>
      <span className={cn('h-px flex-1', lineColor)} />
      {withMark && (
        <OrangeAsterisk
          size={11}
          strokeWidth={2.6}
          color={tone === 'accent' ? '#101B35' : 'var(--palette-orange)'}
        />
      )}
      <span className={cn('h-px', withMark ? 'w-10' : 'hidden', lineColor)} />
    </div>
  );
}
