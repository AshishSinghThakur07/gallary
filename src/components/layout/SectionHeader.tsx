import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark' | 'orange';
  compact?: boolean;
  headingId?: string;
  headingAs?: 'h2' | 'h3';
  className?: string;
}

/**
 * Uniform section header using the shared `type-section-arch` token
 * (Space Grotesk bold, 32px mobile -> 40px tablet -> 56px desktop) with
 * restrained technical eyebrows, concise descriptions, and clean left-aligned
 * institutional hierarchy.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  tone = 'light',
  compact = false,
  headingId,
  headingAs = 'h2',
  className,
}: SectionHeaderProps) {
  const HeadingTag = headingAs;
  const isCentered = align === 'center';

  const eyebrowColor =
    tone === 'dark'
      ? 'text-orange'
      : tone === 'orange'
        ? 'text-navy/85'
        : 'text-red';
  const headingColor = tone === 'dark' ? 'text-ivory' : 'text-navy';
  const descColor =
    tone === 'dark'
      ? 'text-ivory/78'
      : tone === 'orange'
        ? 'text-navy/88'
        : 'text-slate-ink';
  const borderColor =
    tone === 'dark'
      ? 'border-ivory/15'
      : tone === 'orange'
        ? 'border-navy/20'
        : 'border-navy/18';

  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        compact ? 'pb-4 sm:pb-5' : 'pb-6 sm:pb-7 border-b',
        !compact && borderColor,
        isCentered && 'items-center text-center',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-2 w-full',
          !isCentered &&
            Boolean(action) &&
            'sm:flex-row sm:items-end sm:justify-between sm:gap-6',
        )}
      >
        <div className={cn('flex flex-col gap-2 min-w-0', isCentered && 'items-center')}>
          {eyebrow && (
            <span
              className={cn(
                'font-sans font-semibold uppercase text-[0.6875rem] sm:text-[0.75rem] tracking-[0.12em] leading-[1.4]',
                eyebrowColor,
              )}
            >
              {eyebrow}
            </span>
          )}
          <HeadingTag
            id={headingId}
            className={cn(
              'm-0 type-section-arch normal-case not-italic',
              headingColor,
            )}
          >
            {title}
          </HeadingTag>
          {description && (
            <p
              className={cn(
                'm-0 font-sans font-normal text-[0.875rem] sm:text-[0.9375rem] lg:text-[1rem] leading-[1.6] max-w-[64ch]',
                descColor,
              )}
            >
              {description}
            </p>
          )}
        </div>

        {action && !isCentered && (
          <div className="shrink-0 self-start sm:self-end pt-1 sm:pt-0">{action}</div>
        )}
      </div>

      {action && isCentered && <div className="pt-1">{action}</div>}
    </div>
  );
}
