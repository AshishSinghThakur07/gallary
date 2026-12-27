import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ImageCaptionProps {
  figure?: string;
  children: ReactNode;
  credit?: string;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Consistent editorial plate caption pairing tabular figure index, description,
 * and photographer/student credit line.
 */
export function ImageCaption({
  figure,
  children,
  credit,
  tone = 'dark',
  className,
}: ImageCaptionProps) {
  const isLight = tone === 'light';

  return (
    <figcaption
      className={cn(
        'flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pt-3 border-t',
        isLight ? 'border-ivory/20 text-ivory/80' : 'border-ivory-rule text-slate-ink',
        className,
      )}
    >
      <div className="flex items-baseline gap-3 min-w-0">
        {figure && (
          <span
            className={cn(
              'type-label type-tabular shrink-0',
              isLight ? 'text-orange' : 'text-navy',
            )}
          >
            {figure}
          </span>
        )}
        <span className="text-[0.875rem] leading-snug">{children}</span>
      </div>
      {credit && (
        <span className="type-label shrink-0 opacity-90">
          {credit}
        </span>
      )}
    </figcaption>
  );
}
