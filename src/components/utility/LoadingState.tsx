import { cn } from '@/lib/cn';
import { OrangeAsterisk } from '@/components/brand';

export interface LoadingStateProps {
  label?: string;
  detail?: string;
  variant?: 'inline' | 'block';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Restrained Swiss geometric loading state with accessible live status region.
 * Motion pauses cleanly under prefers-reduced-motion.
 */
export function LoadingState({
  label = 'Loading exhibition content',
  detail,
  variant = 'block',
  tone = 'dark',
  className,
}: LoadingStateProps) {
  const isLight = tone === 'light';

  if (variant === 'inline') {
    return (
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'inline-flex items-center gap-2.5 type-label',
          isLight ? 'text-ivory' : 'text-navy',
          className,
        )}
      >
        <OrangeAsterisk size={14} className="motion-spin-slow" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col gap-5 py-12 px-6 md:px-10 border',
        isLight
          ? 'bg-navy-elevated border-ivory/20 text-ivory'
          : 'bg-ivory border-ivory-rule text-navy',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <OrangeAsterisk size={20} className="motion-spin-slow" />
        <span className="type-label">{label}</span>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'relative h-px w-full max-w-md overflow-hidden',
          isLight ? 'bg-ivory/20' : 'bg-navy/15',
        )}
      >
        <div className="h-full w-2/5 bg-orange motion-progress-bar" />
      </div>
      {detail && (
        <p className={cn('text-[0.875rem]', isLight ? 'text-ivory/75' : 'text-slate-ink')}>
          {detail}
        </p>
      )}
    </div>
  );
}
