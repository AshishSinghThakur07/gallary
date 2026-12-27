import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface AnimatedStatProps {
  /** Micro editorial index (e.g., "01"). */
  index: string;
  /** Instrument type / category tag (e.g., "DIGITAL READOUT"). */
  instrumentTag: string;
  /** Metric name displayed below/alongside the visualization. */
  label: string;
  /** Supporting context line. */
  description?: string;
  /** Optional subtle accent dot indicator reflecting a genuine data state. */
  accentDot?: boolean;
  /** Visualization node rendered inside the frame. */
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Editorial instrument wrapper providing disciplined Swiss hierarchy,
 * micro-index framing, crisp hairlines, and balanced whitespace — no heavy
 * dashboard cards or drop shadows.
 */
export function AnimatedStat({
  index,
  instrumentTag,
  label,
  description,
  accentDot = false,
  children,
  className,
  bodyClassName,
}: AnimatedStatProps) {
  return (
    <article
      data-inst-cell
      className={cn(
        'flex flex-col justify-between gap-6 py-8 md:py-10 min-w-0',
        className,
      )}
    >
      {/* Top instrument header rail */}
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-ivory-rule">
        <div className="inline-flex items-center gap-2.5 min-w-0">
          <span className="type-label type-tabular text-red font-bold shrink-0">
            {index}
          </span>
          <span aria-hidden="true" className="h-px w-4 bg-navy/25 shrink-0" />
          <span className="type-label text-slate-ink truncate text-[0.6875rem]">
            {instrumentTag}
          </span>
        </div>

        {accentDot && (
          <span
            aria-hidden="true"
            className="inline-block w-2 h-2 rounded-full bg-orange shrink-0"
          />
        )}
      </div>

      {/* Main visualization slot */}
      <div className={cn('flex-1 flex items-center min-w-0', bodyClassName)}>
        {children}
      </div>

      {/* Bottom metric metadata */}
      <div className="flex flex-col gap-1.5 pt-2">
        <h3 className="m-0 font-display font-semibold text-navy text-[1.0625rem] md:text-[1.1875rem] leading-snug tracking-[-0.015em]">
          {label}
        </h3>
        {description && (
          <p className="text-[0.875rem] text-slate-ink leading-relaxed max-w-[44ch]">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}
