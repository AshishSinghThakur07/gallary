import { cn } from '@/lib/cn';

export interface EventMetaItem {
  label: string;
  value: string;
  note?: string;
}

export interface EventMetaProps {
  items: EventMetaItem[];
  layout?: 'row' | 'grid' | 'stacked';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Structured exhibition metadata block for dates, timings, venues & admission.
 */
export function EventMeta({
  items,
  layout = 'row',
  tone = 'dark',
  className,
}: EventMetaProps) {
  const isLight = tone === 'light';
  const divider = isLight ? 'border-ivory/20' : 'border-ivory-rule';

  return (
    <dl
      className={cn(
        'm-0 border-t border-b',
        divider,
        layout === 'row' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0',
        layout === 'grid' && 'grid grid-cols-1 sm:grid-cols-2',
        layout === 'stacked' && 'flex flex-col divide-y',
        layout === 'stacked' && divider,
        className,
      )}
    >
      {items.map((item, idx) => (
        <div
          key={item.label}
          className={cn(
            'flex flex-col gap-1.5 py-4 md:py-5',
            layout === 'row' && 'sm:px-5 sm:first:pl-0 sm:last:pr-0',
            layout === 'row' && idx > 0 && 'lg:border-l',
            layout === 'row' && idx % 2 === 1 && 'sm:border-l',
            layout === 'row' && idx >= 2 && 'sm:border-t lg:border-t-0',
            layout === 'row' && divider,
            layout === 'grid' && idx > 0 && 'border-t sm:border-t-0',
            layout === 'grid' && idx >= 2 && 'sm:border-t',
            layout === 'grid' && idx % 2 === 1 && 'sm:border-l sm:pl-5',
            layout === 'grid' && idx % 2 === 0 && 'sm:pr-5',
            layout === 'grid' && divider,
          )}
        >
          <dt
            className={cn(
              'type-label',
              isLight ? 'text-orange' : 'text-slate-ink',
            )}
          >
            {item.label}
          </dt>
          <dd
            className={cn(
              'm-0 font-display font-medium text-[1.125rem] md:text-[1.25rem] leading-tight type-tabular',
              isLight ? 'text-ivory' : 'text-navy',
            )}
          >
            {item.value}
          </dd>
          {item.note && (
            <dd
              className={cn(
                'm-0 text-[0.8125rem] leading-snug',
                isLight ? 'text-ivory/72' : 'text-slate-ink',
              )}
            >
              {item.note}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
