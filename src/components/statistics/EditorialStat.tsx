import type { ExhibitionMetric } from '@/config/statistics';
import { cn } from '@/lib/cn';
import { AnimatedCounter } from './AnimatedCounter';

export interface EditorialStatProps {
  metric: ExhibitionMetric;
  size?: 'secondary' | 'supporting';
  delay?: number;
  className?: string;
}

/**
 * Clean borderless editorial metric pairing oversized Space Grotesk numerals
 * with crisp Manrope labels — no dashboard cards or enclosing boxes.
 */
export function EditorialStat({
  metric,
  size = 'supporting',
  delay = 0,
  className,
}: EditorialStatProps) {
  const isSecondary = size === 'secondary';

  return (
    <div
      data-stat-reveal
      className={cn('flex flex-col justify-between gap-4 min-w-0', className)}
    >
      <div className="inline-flex items-center gap-2">
        <span className="type-label type-tabular text-red">{metric.index}</span>
      </div>

      <div className="flex flex-col gap-3">
        <dd
          className={cn(
            'm-0 font-display font-bold text-navy tracking-[-0.04em] leading-[0.95]',
            isSecondary
              ? 'text-[clamp(3.5rem,2rem+4.8vw,7.25rem)]'
              : 'text-[clamp(3rem,2rem+2.9vw,5.25rem)]',
          )}
        >
          <AnimatedCounter
            value={metric.value}
            prefix={metric.prefix}
            suffix={metric.suffix}
            locale={metric.locale}
            duration={isSecondary ? 1.1 : 0.95}
            delay={delay}
          />
        </dd>

        <div className="flex flex-col gap-1 max-w-xs">
          <dt className="font-sans font-semibold text-navy text-[0.9375rem] md:text-[1.0625rem] leading-snug">
            {metric.label}
          </dt>
          {metric.description && (
            <p className="text-[0.875rem] text-slate-ink leading-relaxed">
              {metric.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
