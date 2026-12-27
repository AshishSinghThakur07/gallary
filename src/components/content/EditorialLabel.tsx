import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { MinimalCircle, OrangeAsterisk } from '@/components/brand';

export interface EditorialLabelProps {
  children: ReactNode;
  variant?: 'plain' | 'dot' | 'asterisk' | 'ruled';
  tone?: 'dark' | 'light' | 'muted' | 'accent';
  className?: string;
}

/**
 * 11-13px uppercase tracked Manrope metadata label used for section eyebrows,
 * plate numbers, dates, and curatorial annotations.
 */
export function EditorialLabel({
  children,
  variant = 'plain',
  tone = 'dark',
  className,
}: EditorialLabelProps) {
  const toneClass =
    tone === 'light'
      ? 'text-ivory'
      : tone === 'muted'
        ? 'text-slate-ink'
        : tone === 'accent'
          ? 'text-red'
          : 'text-navy';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 type-label type-tabular',
        toneClass,
        className,
      )}
    >
      {variant === 'dot' && (
        <MinimalCircle
          size={6}
          color={tone === 'accent' ? 'var(--color-accent-editorial)' : 'var(--color-accent-brand)'}
        />
      )}
      {variant === 'asterisk' && (
        <OrangeAsterisk
          size={10}
          strokeWidth={3}
          color={tone === 'accent' ? 'var(--color-accent-editorial)' : 'var(--color-accent-brand)'}
        />
      )}
      {variant === 'ruled' && (
        <span
          aria-hidden="true"
          className={cn(
            'inline-block w-6 h-px',
            tone === 'light' ? 'bg-ivory/45' : 'bg-navy/45',
          )}
        />
      )}
      <span>{children}</span>
    </span>
  );
}
