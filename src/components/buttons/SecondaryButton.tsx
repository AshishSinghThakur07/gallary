import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { DirectionalArrow } from '@/components/brand';

type Size = 'sm' | 'md' | 'lg';
type Tone = 'dark' | 'light';

interface SharedProps {
  children: ReactNode;
  size?: Size;
  tone?: Tone;
  surface?: 'transparent' | 'ivory';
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

export type SecondaryButtonProps = ButtonProps | AnchorProps | RouterLinkProps;

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'min-h-[44px] lg:min-h-[40px] px-4 py-2 text-[0.875rem] gap-2.5',
  md: 'min-h-[48px] px-6 py-3 text-[0.9375rem] gap-3',
  lg: 'min-h-[56px] px-8 py-3.5 text-[1rem] gap-4',
};

function getSecondaryClasses(
  size: Size,
  tone: Tone,
  surface: 'transparent' | 'ivory',
  fullWidth?: boolean,
  disabled?: boolean,
  className?: string,
) {
  const isLight = tone === 'light';
  return cn(
    'group motion-arrow-trigger inline-flex items-center justify-between whitespace-nowrap',
    'rounded-none font-sans font-semibold tracking-[0.01em] no-underline',
    'border transition-[background-color,border-color,color,transform] duration-[var(--duration-button)] ease-[var(--ease-entrance)]',
    SIZE_CLASSES[size],
    fullWidth && 'w-full',
    disabled
      ? isLight
        ? 'bg-ivory/10 text-ivory/55 border-ivory/25 cursor-not-allowed pointer-events-none'
        : 'bg-navy/[0.07] text-slate-ink border-navy/20 cursor-not-allowed pointer-events-none'
      : isLight
        ? 'bg-transparent text-ivory border-ivory hover:bg-ivory hover:text-navy active:bg-ivory-subtle active:scale-[0.985] active:duration-[90ms] cursor-pointer'
        : cn(
            surface === 'ivory' ? 'bg-ivory' : 'bg-transparent',
            'text-navy border-navy hover:bg-navy hover:text-ivory active:bg-navy-elevated active:scale-[0.985] active:duration-[90ms] cursor-pointer',
          ),
    className,
  );
}

/**
 * Secondary button: transparent or ivory fill, crisp 1px navy outline
 * (inverted ivory outline when placed on dark navy surfaces).
 */
export function SecondaryButton(props: SecondaryButtonProps) {
  const {
    children,
    size = 'md',
    tone = 'dark',
    surface = 'transparent',
    showArrow = false,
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
      tone: _t,
      surface: _sf,
      showArrow: _sa,
      arrowDirection: _ad,
      fullWidth: _fw,
      className: _cn,
      children: _ch,
      disabled,
      ...linkRest
    } = props;
    void _s; void _t; void _sf; void _sa; void _ad; void _fw; void _cn; void _ch;
    return (
      <Link
        to={to}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={getSecondaryClasses(size, tone, surface, fullWidth, disabled, className)}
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
      tone: _t,
      surface: _sf,
      showArrow: _sa,
      arrowDirection: _ad,
      fullWidth: _fw,
      className: _cn,
      children: _ch,
      disabled,
      ...anchorRest
    } = props;
    void _s; void _t; void _sf; void _sa; void _ad; void _fw; void _cn; void _ch;
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={getSecondaryClasses(size, tone, surface, fullWidth, disabled, className)}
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
    tone: _t,
    surface: _sf,
    showArrow: _sa,
    arrowDirection: _ad,
    fullWidth: _fw,
    className: _cn,
    children: _ch,
    ...buttonRest
  } = props;
  void _s; void _t; void _sf; void _sa; void _ad; void _fw; void _cn; void _ch;

  return (
    <button
      type={type}
      disabled={disabled}
      className={getSecondaryClasses(size, tone, surface, fullWidth, disabled, className)}
      {...buttonRest}
    >
      {content}
    </button>
  );
}
