import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ChapterMarker } from '@/components/brand';

export interface SectionHeadingProps {
  title: ReactNode;
  chapter?: string;
  label?: string;
  description?: ReactNode;
  actions?: ReactNode;
  level?: 'h2' | 'h3';
  scale?: 'section' | 'subsection';
  tone?: 'dark' | 'light';
  align?: 'left' | 'split';
  className?: string;
}

/**
 * Unified editorial section header supporting Space Grotesk headlines,
 * inline Fraunces italic emphasis, tabular chapter markers & lead copy.
 */
export function SectionHeading({
  title,
  chapter,
  label,
  description,
  actions,
  level: HeadingTag = 'h2',
  scale = 'section',
  tone = 'dark',
  align = 'left',
  className,
}: SectionHeadingProps) {
  const isLight = tone === 'light';

  if (align === 'split') {
    return (
      <div
        className={cn(
          'editorial-grid items-end pb-8 md:pb-10 border-b',
          isLight ? 'border-ivory/20' : 'border-ivory-rule',
          className,
        )}
      >
        <div className="col-span-4 md:col-span-5 lg:col-span-7 flex flex-col gap-4">
          {(chapter || label) && (
            <ChapterMarker
              index={chapter ?? '—'}
              label={label}
              tone={isLight ? 'light' : 'dark'}
            />
          )}
          <HeadingTag
            className={cn(
              scale === 'section' ? 'type-section' : 'type-subsection',
              isLight ? 'text-ivory' : 'text-navy',
            )}
          >
            {title}
          </HeadingTag>
        </div>
        {(description || actions) && (
          <div className="col-span-4 md:col-span-3 lg:col-span-5 flex flex-col gap-5 lg:items-end lg:text-right">
            {description && (
              <p
                className={cn(
                  'type-body max-w-md lg:ml-auto',
                  isLight ? 'text-ivory/78' : 'text-slate-ink',
                )}
              >
                {description}
              </p>
            )}
            {actions && <div className="flex flex-wrap gap-3 lg:justify-end">{actions}</div>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-4 md:gap-5 max-w-4xl', className)}>
      {(chapter || label) && (
        <ChapterMarker
          index={chapter ?? '—'}
          label={label}
          tone={isLight ? 'light' : 'dark'}
        />
      )}
      <HeadingTag
        className={cn(
          scale === 'section' ? 'type-section' : 'type-subsection',
          isLight ? 'text-ivory' : 'text-navy',
        )}
      >
        {title}
      </HeadingTag>
      {description && (
        <p
          className={cn(
            'type-lead max-w-2xl',
            isLight ? 'text-ivory/78' : 'text-slate-ink',
          )}
        >
          {description}
        </p>
      )}
      {actions && <div className="flex flex-wrap gap-3 pt-2">{actions}</div>}
    </div>
  );
}
