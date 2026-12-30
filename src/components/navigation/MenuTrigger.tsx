import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface MenuTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  isOpen: boolean;
  tone?: 'dark' | 'light';
  showLabel?: boolean;
}

/**
 * Minimalist custom editorial menu trigger with two crisp horizontal strokes
 * morphing smoothly via CSS transforms into an X close icon.
 */
export const MenuTrigger = forwardRef<HTMLButtonElement, MenuTriggerProps>(function MenuTrigger(
  { isOpen, tone = 'dark', showLabel = false, className, type = 'button', ...rest },
  ref,
) {
  const isLight = tone === 'light';

  return (
    <button
      ref={ref}
      type={type}
      aria-expanded={isOpen}
      aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
      className={cn(
        'group inline-flex items-center justify-center gap-2.5 min-h-[44px] min-w-[44px] px-2 md:px-3',
        'rounded-[var(--radius-sm)] bg-transparent cursor-pointer shrink-0',
        'transition-[background-color,border-color,color] duration-200 ease-[var(--ease-standard)]',
        isLight
          ? 'text-ivory border-ivory/30 hover:border-orange hover:text-orange'
          : 'text-navy border-navy/25 hover:border-navy hover:bg-navy/[0.04]',
        className,
      )}
      {...rest}
    >
      {showLabel && (
        <span className="hidden sm:inline type-label select-none">
          {isOpen ? 'Close' : 'Menu'}
        </span>
      )}
      <span
        aria-hidden="true"
        className="relative inline-flex flex-col justify-center items-center w-[18px] md:w-5 h-4"
      >
        <span
          className={cn(
            'menu-trigger-line absolute block h-[1.75px] md:h-[1.5px] w-full',
            isLight ? 'bg-current' : 'bg-navy',
            isOpen ? 'translate-y-0 rotate-45' : '-translate-y-[4px]',
          )}
        />
        <span
          className={cn(
            'menu-trigger-line absolute block h-[1.75px] md:h-[1.5px] w-full',
            isLight ? 'bg-current' : 'bg-navy',
            isOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[4px]',
          )}
        />
      </span>
    </button>
  );
});
