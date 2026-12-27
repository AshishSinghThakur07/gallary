import { CircularOutline, OrangeAsterisk } from '@/components/brand';
import type { ExhibitionMetric } from '@/config/statistics';
import { cn } from '@/lib/cn';
import { AnimatedCounter } from './AnimatedCounter';

export interface FeaturedStatProps {
  metric: ExhibitionMetric;
  className?: string;
}

/**
 * Dominant editorial exhibition statistic anchored by extra-large Space Grotesk
 * numerical typography and a restrained geometric accent.
 */
export function FeaturedStat({ metric, className }: FeaturedStatProps) {
  return (
    <div
      data-stat-reveal
      className={cn('relative flex flex-col justify-between gap-6 min-w-0', className)}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2.5">
          <span className="type-label type-tabular text-red">{metric.index}</span>
          <span className="type-label text-slate-ink">Flagship Scale</span>
        </div>

        {/* Restrained geometric identity accent */}
        <div
          aria-hidden="true"
          className="hidden sm:inline-flex items-center justify-center relative shrink-0"
        >
          <CircularOutline
            size={60}
            color="rgba(16, 27, 53, 0.16)"
            strokeWidth={1.25}
          />
          <OrangeAsterisk size={22} strokeWidth={2.5} className="absolute" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <dd className="m-0 font-display font-bold text-navy tracking-[-0.045em] leading-[0.92] text-[clamp(3.75rem,2.1rem+6.8vw,10rem)]">
          <AnimatedCounter
            value={metric.value}
            prefix={metric.prefix}
            suffix={metric.suffix}
            locale={metric.locale}
            duration={1.25}
          />
        </dd>

        <div className="flex flex-col gap-1.5 max-w-md pt-2">
          <dt className="font-sans font-semibold text-navy text-[1.0625rem] md:text-[1.125rem] leading-snug">
            {metric.label}
          </dt>
          {metric.description && (
            <p className="text-[0.9375rem] text-slate-ink leading-relaxed">
              {metric.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
