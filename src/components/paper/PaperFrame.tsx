import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface PaperFrameProps {
  children: ReactNode;
  tone?: 'ivory' | 'white' | 'navy';
  /** Adds subtle offset backing sheet simulating stacked catalogue prints. */
  layered?: boolean;
  /** Subtle dog-ear visual corner accent. */
  foldedCorner?: boolean;
  className?: string;
}

/**
 * Tactile museum-catalogue print mount wrapping photographs, project plates,
 * and exhibition diagrams without generic rounded SaaS card chrome.
 */
export function PaperFrame({
  children,
  tone = 'white',
  layered = false,
  foldedCorner = false,
  className,
}: PaperFrameProps) {
  const surfaceClass =
    tone === 'navy'
      ? 'bg-navy-elevated border-ivory/20 text-ivory'
      : tone === 'ivory'
        ? 'bg-ivory border-navy/18 text-navy'
        : 'bg-white border-navy/16 text-navy';

  return (
    <div className={cn('relative', className)}>
      {layered && (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 translate-x-2 translate-y-2 border pointer-events-none',
            tone === 'navy'
              ? 'bg-navy border-ivory/12'
              : 'bg-ivory-subtle border-navy/12',
          )}
        />
      )}
      <div
        className={cn(
          'relative border p-2.5 sm:p-3.5 rounded-none',
          'shadow-[0_10px_28px_rgba(16,27,53,0.08)]',
          surfaceClass,
        )}
      >
        {children}
        {foldedCorner && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-7 h-7"
            style={{
              background:
                'linear-gradient(225deg, var(--palette-ivory-subtle) 50%, rgba(16,27,53,0.14) 50%, rgba(16,27,53,0.02) 72%)',
            }}
          />
        )}
      </div>
    </div>
  );
}
