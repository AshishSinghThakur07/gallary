import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ChapterMarker } from '@/components/brand';

export interface PageHeadingProps {
  title: ReactNode;
  eyebrow?: string;
  chapter?: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  variant?: 'editorial' | 'directory';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Top-of-page editorial masthead with oversized Space Grotesk display scale,
 * optional Fraunces italic accent, meta column & ruled bottom edge.
 */
export function PageHeading({
  title,
  eyebrow,
  chapter,
  subtitle,
  meta,
  actions,
  variant = 'editorial',
  tone = 'dark',
  className,
}: PageHeadingProps) {
  const directory = variant === 'directory';
  const isLight = tone === 'light';

  return (
    <header
      className={cn(
        'flex flex-col border-b',
        directory ? 'gap-4 pb-5 md:pb-6' : 'gap-8 pb-10 md:pb-14',
        isLight ? 'border-ivory/25' : 'border-navy',
        className,
      )}
    >
      {(chapter || eyebrow) && (
        <ChapterMarker
          index={chapter ?? '00'}
          label={eyebrow}
          tone={isLight ? 'light' : 'dark'}
        />
      )}

      <div className="editorial-grid items-end">
        <div className="col-span-4 md:col-span-8 lg:col-span-9 min-w-0">
          <h1
            className={cn(
              directory ? 'type-directory' : 'type-hero max-w-[14ch]',
              isLight ? 'text-ivory' : 'text-navy',
            )}
          >
            {title}
          </h1>
        </div>
        {meta && (
          <div
            className={cn(
              'col-span-4 md:col-span-8 lg:col-span-3 lg:border-l lg:pl-6',
              directory ? 'pt-3 lg:pt-0' : 'pt-4 lg:pt-0',
              isLight ? 'border-ivory/20 text-ivory/80' : 'border-ivory-rule text-slate-ink',
            )}
          >
            {meta}
          </div>
        )}
      </div>

      {(subtitle || actions) && (
        <div className="editorial-grid items-end pt-2">
          <div className="col-span-4 md:col-span-8 lg:col-span-7 min-w-0">
            {subtitle && (
              <p
                className={cn(
                  directory ? 'type-body max-w-2xl' : 'type-lead max-w-2xl',
                  isLight ? 'text-ivory/80' : 'text-slate-ink',
                )}
              >
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div className="col-span-4 md:col-span-8 lg:col-span-5 flex flex-wrap gap-3 lg:justify-end pt-4 lg:pt-0">
              {actions}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
