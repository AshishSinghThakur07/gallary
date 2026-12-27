import { cn } from '@/lib/cn';

export interface StatisticBlockProps {
  value: string;
  suffix?: string;
  label: string;
  detail?: string;
  accent?: 'orange' | 'red' | 'none';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Oversized Space Grotesk numerical statistic block with tabular figures
 * and restrained top hairline marker.
 */
export function StatisticBlock({
  value,
  suffix,
  label,
  detail,
  accent = 'orange',
  tone = 'dark',
  className,
}: StatisticBlockProps) {
  const isLight = tone === 'light';
  const topBorder =
    accent === 'orange'
      ? 'border-t-2 border-orange'
      : accent === 'red'
        ? 'border-t-2 border-red'
        : isLight
          ? 'border-t border-ivory/25'
          : 'border-t border-navy';

  return (
    <div className={cn('flex flex-col gap-3 pt-5', topBorder, className)}>
      <div
        className={cn(
          'font-display font-bold type-tabular leading-none tracking-[-0.04em]',
          'text-[clamp(2.75rem,1.8rem+3.4vw,5.25rem)]',
          isLight ? 'text-ivory' : 'text-navy',
        )}
      >
        <span>{value}</span>
        {suffix && (
          <span
            className={cn(
              'ml-0.5 font-medium',
              accent === 'red' ? 'text-red' : isLight ? 'text-orange' : 'text-navy',
            )}
          >
            {suffix}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <span
          className={cn(
            'type-label',
            isLight ? 'text-ivory' : 'text-navy',
          )}
        >
          {label}
        </span>
        {detail && (
          <p
            className={cn(
              'text-[0.875rem] leading-snug',
              isLight ? 'text-ivory/75' : 'text-slate-ink',
            )}
          >
            {detail}
          </p>
        )}
      </div>
    </div>
  );
}
