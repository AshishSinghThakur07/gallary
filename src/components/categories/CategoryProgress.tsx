import { cn } from '@/lib/cn';

export interface CategoryProgressProps {
  currentIndex: number;
  total: number;
  activeTitle: string;
  className?: string;
}

/**
 * Subtle desktop progress marker tracking the active category panel inside
 * the sticky editorial stack without adding decorative clutter.
 */
export function CategoryProgress({
  currentIndex,
  total,
  activeTitle,
  className,
}: CategoryProgressProps) {
  const displayIndex = String(currentIndex + 1).padStart(2, '0');
  const displayTotal = String(total).padStart(2, '0');

  return (
    <div
      aria-live="polite"
      className={cn('hidden lg:flex items-center justify-between gap-6', className)}
    >
      <div className="inline-flex items-center gap-3 type-label type-tabular text-navy">
        <span className="text-orange">{displayIndex}</span>
        <span className="text-navy/30">/</span>
        <span className="text-slate-ink">{displayTotal}</span>
        <span aria-hidden="true" className="h-3 w-px bg-navy/20" />
        <span className="text-navy">{activeTitle}</span>
      </div>

      <div className="flex items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: total }).map((_, idx) => (
          <span
            key={idx}
            className={cn(
              'block h-[2px] transition-all duration-300 ease-[var(--ease-editorial)]',
              idx === currentIndex ? 'w-10 bg-orange' : idx < currentIndex ? 'w-5 bg-navy' : 'w-5 bg-navy/20',
            )}
          />
        ))}
      </div>
    </div>
  );
}
