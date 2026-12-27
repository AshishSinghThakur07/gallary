import { useEffect, useState } from 'react';
import { OrangeAsterisk } from '@/components/brand';
import { SITE_BRAND } from '@/config/navigation';
import { cn } from '@/lib/cn';

export interface LoadingScreenProps {
  /** Whether essential application resources are still loading. */
  isLoading: boolean;
  label?: string;
  tone?: 'navy' | 'ivory';
  /** Safety ceiling (ms) guaranteeing a failed asset never traps the user. */
  safetyTimeoutMs?: number;
  className?: string;
}

/**
 * Functional branded loading screen shown only while essential content is
 * genuinely waiting. Uses an honest indeterminate hairline bar (no arbitrary
 * percentages) and reveals content automatically if the safety timeout expires.
 */
export function LoadingScreen({
  isLoading,
  label = 'Preparing exhibition',
  tone = 'ivory',
  safetyTimeoutMs = 2500,
  className,
}: LoadingScreenProps) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = window.setTimeout(() => {
      setTimedOut(true);
    }, safetyTimeoutMs);
    return () => window.clearTimeout(timer);
  }, [isLoading, safetyTimeoutMs]);

  if (!isLoading || timedOut) return null;

  const isNavy = tone === 'navy';

  return (
    <div
      role="status"
      aria-live="polite"
      data-surface={isNavy ? 'navy' : 'ivory'}
      className={cn(
        'fixed inset-0 z-[var(--z-entrance)] flex flex-col items-center justify-center p-6',
        isNavy ? 'bg-navy text-ivory' : 'bg-ivory text-navy',
        className,
      )}
    >
      <div className="flex flex-col items-center gap-6 w-full max-w-xs text-center">
        <OrangeAsterisk size={28} strokeWidth={2.5} className="motion-spin-slow" />
        <span className="font-display font-bold text-[1.0625rem] tracking-[-0.02em]">
          {SITE_BRAND.fullName}
        </span>
        <div
          aria-hidden="true"
          className={cn(
            'relative h-[2px] w-full overflow-hidden',
            isNavy ? 'bg-ivory/15' : 'bg-navy/12',
          )}
        >
          <div className="h-full w-2/5 bg-orange motion-progress-bar" />
        </div>
        <span className={cn('type-label', isNavy ? 'text-ivory/75' : 'text-slate-ink')}>
          {label}
        </span>
      </div>
    </div>
  );
}
