import { cn } from '@/lib/cn';

export interface SkipLinkProps {
  href?: string;
  label?: string;
  className?: string;
}

/**
 * Keyboard-accessible skip link revealed on focus, jumping past chrome directly
 * to the main exhibition content.
 */
export function SkipLink({
  href = '#main-content',
  label = 'Skip to main content',
  className,
}: SkipLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        'sr-only focus:not-sr-only',
        'focus:fixed focus:top-4 focus:left-4 focus:z-[var(--z-skip-link)]',
        'focus:inline-flex focus:items-center focus:px-5 focus:py-3',
        'focus:bg-orange focus:text-navy focus:border-2 focus:border-navy',
        'focus:font-sans focus:font-semibold focus:text-[0.9375rem] focus:no-underline',
        className,
      )}
    >
      {label}
    </a>
  );
}
