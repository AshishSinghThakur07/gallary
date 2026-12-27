import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { CircularOutline, OrangeAsterisk } from '@/components/brand';

export interface EmptyStateProps {
  title: string;
  description: string;
  label?: string;
  action?: ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Editorial empty state using minimal geometric mark, Space Grotesk title,
 * and clear next-step guidance.
 */
export function EmptyState({
  title,
  description,
  label = 'No Records Available',
  action,
  tone = 'dark',
  className,
}: EmptyStateProps) {
  const isLight = tone === 'light';

  return (
    <div
      className={cn(
        'flex flex-col items-start gap-6 py-12 px-6 md:px-10 border',
        isLight
          ? 'bg-navy-elevated border-ivory/20 text-ivory'
          : 'bg-ivory border-ivory-rule text-navy',
        className,
      )}
    >
      <div className="relative inline-flex items-center justify-center">
        <CircularOutline
          size={52}
          color={isLight ? 'rgba(247,244,236,0.3)' : 'rgba(16,27,53,0.22)'}
        />
        <OrangeAsterisk size={18} className="absolute" />
      </div>
      <div className="flex flex-col gap-2 max-w-lg">
        <span className={cn('type-label', isLight ? 'text-orange' : 'text-slate-ink')}>
          {label}
        </span>
        <h3 className={cn('type-subheading font-semibold', isLight ? 'text-ivory' : 'text-navy')}>
          {title}
        </h3>
        <p className={cn('text-[0.9375rem] leading-relaxed', isLight ? 'text-ivory/78' : 'text-slate-ink')}>
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
