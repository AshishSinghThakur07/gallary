import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: ReactNode;
  label: string;
  variant?: 'outline' | 'ghost' | 'accent';
  tone?: 'dark' | 'light';
  size?: 'md' | 'lg';
}

/**
 * Accessible square icon button enforcing at least a 44×44px touch target.
 */
export function IconButton({
  icon,
  label,
  variant = 'outline',
  tone = 'dark',
  size = 'md',
  type = 'button',
  className,
  disabled,
  ...rest
}: IconButtonProps) {
  const isLight = tone === 'light';
  const sizeClass = size === 'lg' ? 'h-12 w-12' : 'h-11 w-11';

  const variantClass = disabled
    ? isLight
      ? 'border border-ivory/20 text-ivory/45 bg-ivory/5 cursor-not-allowed'
      : 'border border-navy/20 text-slate-ink bg-navy/[0.06] cursor-not-allowed'
    : variant === 'accent'
      ? 'bg-orange text-navy border border-orange hover:bg-orange-hover hover:border-navy'
      : variant === 'ghost'
        ? isLight
          ? 'text-ivory border border-transparent hover:border-ivory/35 hover:bg-ivory/10'
          : 'text-navy border border-transparent hover:border-navy/25 hover:bg-navy/5'
        : isLight
          ? 'text-ivory border border-ivory/45 hover:bg-ivory hover:text-navy hover:border-ivory'
          : 'text-navy border border-navy/35 hover:bg-navy hover:text-ivory hover:border-navy';

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-none shrink-0',
        'transition-[background-color,border-color,color,transform] duration-[var(--duration-button)] ease-[var(--ease-entrance)]',
        !disabled && 'cursor-pointer active:scale-[0.95] active:duration-[90ms]',
        sizeClass,
        variantClass,
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
