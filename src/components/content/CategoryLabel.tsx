import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CategoryLabelProps {
  children: ReactNode;
  variant?: 'outline' | 'navy' | 'orange' | 'editorial' | 'subtle';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Compact sharp-cornered exhibition category indicator.
 * Enforces Deep Navy text on Signature Orange for 7.00:1 AAA contrast.
 */
export function CategoryLabel({
  children,
  variant = 'outline',
  tone = 'dark',
  className,
}: CategoryLabelProps) {
  const styles =
    variant === 'navy'
      ? 'bg-navy text-ivory border border-navy'
      : variant === 'orange'
        ? 'bg-orange text-navy border border-orange'
        : variant === 'editorial'
          ? 'bg-transparent text-red border border-red'
          : variant === 'subtle'
            ? tone === 'light'
              ? 'bg-ivory/10 text-ivory border border-ivory/25'
              : 'bg-ivory-subtle text-navy border border-ivory-rule'
            : tone === 'light'
              ? 'bg-transparent text-ivory border border-ivory/45'
              : 'bg-transparent text-navy border border-navy/35';

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-none type-label whitespace-nowrap',
        styles,
        className,
      )}
    >
      {children}
    </span>
  );
}
