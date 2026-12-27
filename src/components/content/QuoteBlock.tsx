import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface QuoteBlockProps {
  children: ReactNode;
  author: string;
  role?: string;
  variant?: 'italic' | 'roman';
  accent?: 'red' | 'orange' | 'navy';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Editorial quotation rendered in Fraunces serif for principal's messages,
 * curatorial notes, and expressive storytelling moments.
 */
export function QuoteBlock({
  children,
  author,
  role,
  variant = 'italic',
  accent = 'red',
  tone = 'dark',
  className,
}: QuoteBlockProps) {
  const isLight = tone === 'light';
  const borderClass =
    accent === 'orange'
      ? 'border-l-2 border-orange'
      : accent === 'red'
        ? 'border-l-2 border-red'
        : isLight
          ? 'border-l-2 border-ivory'
          : 'border-l-2 border-navy';

  return (
    <figure className={cn('m-0 pl-6 md:pl-8 flex flex-col gap-5', borderClass, className)}>
      <blockquote
        className={cn(
          'm-0 max-w-[30ch] font-editorial leading-[1.28] tracking-[-0.015em]',
          'text-[clamp(1.375rem,1.05rem+1.25vw,2.25rem)]',
          variant === 'italic' ? 'type-editorial-italic font-normal' : 'type-editorial font-normal',
          isLight ? 'text-ivory' : 'text-navy',
        )}
      >
        “{children}”
      </blockquote>
      <figcaption className="flex flex-col gap-0.5">
        <span
          className={cn(
            'font-sans font-semibold text-[0.9375rem]',
            isLight ? 'text-ivory' : 'text-navy',
          )}
        >
          {author}
        </span>
        {role && (
          <span
            className={cn(
              'type-label',
              isLight ? 'text-ivory/75' : 'text-slate-ink',
            )}
          >
            {role}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
