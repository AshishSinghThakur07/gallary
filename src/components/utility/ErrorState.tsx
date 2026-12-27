import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ErrorStateProps {
  title: string;
  description: string;
  code?: string;
  action?: ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Editorial error state using Editorial Red selectively for high-clarity
 * signaling while maintaining WCAG AA contrast and crisp rectilinear geometry.
 */
export function ErrorState({
  title,
  description,
  code,
  action,
  tone = 'dark',
  className,
}: ErrorStateProps) {
  const isLight = tone === 'light';

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-5 py-10 px-6 md:px-10 border border-l-[3px]',
        isLight
          ? 'bg-navy-elevated border-ivory/20 border-l-orange text-ivory'
          : 'bg-white border-ivory-rule border-l-red text-navy',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <AlertTriangle
          size={18}
          strokeWidth={1.75}
          className={isLight ? 'text-orange' : 'text-red'}
          aria-hidden="true"
        />
        <span
          className={cn(
            'type-label type-tabular',
            isLight ? 'text-orange' : 'text-red',
          )}
        >
          {code ? `Error ${code}` : 'Unable to Load'}
        </span>
      </div>
      <div className="flex flex-col gap-2 max-w-lg">
        <h3 className={cn('type-subheading font-semibold', isLight ? 'text-ivory' : 'text-navy')}>
          {title}
        </h3>
        <p className={cn('text-[0.9375rem] leading-relaxed', isLight ? 'text-ivory/80' : 'text-slate-ink')}>
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
