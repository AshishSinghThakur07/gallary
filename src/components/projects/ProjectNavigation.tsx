import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ProjectNavigationProps {
  currentIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}

/**
 * Minimal editorial gallery navigation pairing Space Grotesk numerical index,
 * thin Signature Orange progress fill, and accessible Previous/Next controls.
 */
export function ProjectNavigation({
  currentIndex,
  total,
  onPrev,
  onNext,
  className,
}: ProjectNavigationProps) {
  const displayIndex = String(currentIndex + 1).padStart(2, '0');
  const displayTotal = String(total).padStart(2, '0');
  const progressPct = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-6', className)}>
      {/* Index + Progress Track */}
      <div className="flex items-center gap-4 flex-1 min-w-[115px] max-w-md">
        <div
          aria-live="polite"
          className="inline-flex items-baseline gap-1.5 font-display type-tabular shrink-0"
        >
          <span className="text-[1.25rem] md:text-[1.5rem] font-bold text-navy leading-none">
            {displayIndex}
          </span>
          <span className="text-[0.875rem] text-slate-ink">/ {displayTotal}</span>
        </div>

        <div
          aria-hidden="true"
          className="relative h-[2px] flex-1 bg-navy/15 overflow-hidden"
        >
          <div
            className="h-full bg-orange transition-[width] duration-300 ease-[var(--ease-editorial)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Previous / Next Controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onPrev}
          disabled={currentIndex <= 0}
          aria-label="Previous featured project"
          className={cn(
            'inline-flex items-center justify-center h-11 w-11 rounded-none border',
            'transition-[background-color,border-color,color] duration-200 ease-[var(--ease-standard)]',
            currentIndex <= 0
              ? 'border-navy/15 text-slate-ink/50 cursor-not-allowed'
              : 'border-navy text-navy hover:bg-orange hover:border-navy cursor-pointer',
          )}
        >
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={currentIndex >= total - 1}
          aria-label="Next featured project"
          className={cn(
            'inline-flex items-center justify-center h-11 w-11 rounded-none border',
            'transition-[background-color,border-color,color] duration-200 ease-[var(--ease-standard)]',
            currentIndex >= total - 1
              ? 'border-navy/15 text-slate-ink/50 cursor-not-allowed'
              : 'border-navy text-navy hover:bg-orange hover:border-navy cursor-pointer',
          )}
        >
          <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
