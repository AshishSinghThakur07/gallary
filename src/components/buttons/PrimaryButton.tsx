import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { DirectionalArrow } from '@/components/brand';

type Size = 'sm' | 'md' | 'lg';

interface SharedProps {
  children: ReactNode;
  size?: Size;
  showArrow?: boolean;
  arrowDirection?: 'right' | 'up-right';
  fullWidth?: boolean;
  className?: string;
}

type ButtonProps = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & {
    href?: never;
    to?: never;
  };

type AnchorProps = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'className'> & {
    href: string;
    to?: never;
    disabled?: boolean;
  };

type RouterLinkProps = SharedProps &
  Omit<LinkProps, 'children' | 'className'> & {
    to: LinkProps['to'];
    href?: never;
    disabled?: boolean;
  };

export type PrimaryButtonProps = ButtonProps | AnchorProps | RouterLinkProps;

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'min-h-[44px] lg:min-h-[40px] px-4 py-2 text-[0.875rem] gap-2.5',
  md: 'min-h-[48px] px-6 py-3 text-[0.9375rem] gap-3',
  lg: 'min-h-[56px] px-8 py-3.5 text-[1rem] gap-4',
};

function getPrimaryClasses(size: Size, fullWidth?: boolean, disabled?: boolean, className?: string) {
  return cn(
    'group motion-arrow-trigger inline-flex items-center justify-between whitespace-nowrap',
    'rounded-none font-sans font-semibold tracking-[0.01em] no-underline',
    'border transition-[background-color,border-color,color,transform] duration-[var(--duration-button)] ease-[var(--ease-entrance)]',
    SIZE_CLASSES[size],
    fullWidth && 'w-full',
    disabled
      ? 'bg-navy/[0.08] text-slate-ink border-navy/20 cursor-not-allowed pointer-events-none'
      : 'bg-orange text-navy border-orange hover:bg-orange-hover hover:border-navy active:bg-orange-active active:scale-[0.985] active:duration-[90ms] cursor-pointer',
    className,
  );
}

/**
 * Primary exhibition CTA: Signature Orange fill, Deep Navy text (7.00:1 AAA),
 * Manrope semibold, sharp rectangle, restrained directional arrow.
 */
export function PrimaryButton(props: PrimaryButtonProps) {
  const {
    children,
    size = 'md',
    showArrow = true,
    arrowDirection = 'right',
    fullWidth = false,
    className,
  } = props;

  const content = (
    <>
      <span>{children}</span>
      {showArrow && (
        <DirectionalArrow
          size={size === 'sm' ? 16 : 18}
          direction={arrowDirection}
          className={arrowDirection === 'up-right' ? 'motion-arrow-diagonal' : 'motion-arrow'}
        />
      )}
    </>
  );

  if ('to' in props && props.to !== undefined) {
    const {
      to,
      size: _s,
      showArrow: _sa,
      arrowDirection: _ad,
      fullWidth: _fw,
      className: _cn,
      children: _ch,
      disabled,
      ...linkRest
    } = props;
    void _s; void _sa; void _ad; void _fw; void _cn; void _ch;
    return (
      <Link
        to={to}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={getPrimaryClasses(size, fullWidth, disabled, className)}
        {...linkRest}
      >
        {content}
      </Link>
    );
  }

  if ('href' in props && props.href !== undefined) {
    const {
      href,
      size: _s,
      showArrow: _sa,
      arrowDirection: _ad,
      fullWidth: _fw,
      className: _cn,
      children: _ch,
      disabled,
      ...anchorRest
    } = props;
    void _s; void _sa; void _ad; void _fw; void _cn; void _ch;
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={getPrimaryClasses(size, fullWidth, disabled, className)}
        {...anchorRest}
      >
        {content}
      </a>
    );
  }

  const {
    type = 'button',
    disabled,
    size: _s,
    showArrow: _sa,
    arrowDirection: _ad,
    fullWidth: _fw,
    className: _cn,
    children: _ch,
    ...buttonRest
  } = props;
  void _s; void _sa; void _ad; void _fw; void _cn; void _ch;

  return (
    <button
      type={type}
      disabled={disabled}
      className={getPrimaryClasses(size, fullWidth, disabled, className)}
      {...buttonRest}
    >
      {content}
    </button>
  );
}
