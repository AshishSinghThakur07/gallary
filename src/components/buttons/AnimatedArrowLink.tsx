import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { DirectionalArrow } from '@/components/brand';

interface SharedProps {
  children: ReactNode;
  sublabel?: string;
  tone?: 'dark' | 'light';
  bordered?: boolean;
  className?: string;
}

type AnchorVariant = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'className'> & {
    href: string;
    to?: never;
  };

type RouterVariant = SharedProps &
  Omit<LinkProps, 'children' | 'className'> & {
    to: LinkProps['to'];
    href?: never;
  };

export type AnimatedArrowLinkProps = AnchorVariant | RouterVariant;

/**
 * Editorial directory/CTA link pairing a hairline row rule with a dual-arrow
 * masked horizontal slide micro-interaction (pure CSS, zero JS animation overhead).
 */
export function AnimatedArrowLink(props: AnimatedArrowLinkProps) {
  const {
    children,
    sublabel,
    tone = 'dark',
    bordered = true,
    className,
  } = props;

  const isLight = tone === 'light';

  const classes = cn(
    'group inline-flex items-center justify-between gap-6 w-full py-4 no-underline',
    'transition-colors duration-200 ease-[var(--ease-standard)]',
    bordered && (isLight ? 'border-b border-ivory/20 hover:border-orange' : 'border-b border-navy/20 hover:border-navy'),
    isLight ? 'text-ivory hover:text-orange' : 'text-navy hover:text-navy',
    className,
  );

  const inner = (
    <>
      <span className="flex flex-col gap-1 min-w-0">
        {sublabel && (
          <span
            className={cn(
              'type-label',
              isLight ? 'text-ivory/65' : 'text-slate-ink',
            )}
          >
            {sublabel}
          </span>
        )}
        <span className="font-display text-[1.125rem] md:text-[1.25rem] font-medium tracking-[-0.015em] motion-underline">
          {children}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex items-center justify-center w-10 h-10 shrink-0 overflow-hidden border',
          'transition-colors duration-200 ease-[var(--ease-standard)]',
          isLight
            ? 'border-ivory/35 group-hover:bg-orange group-hover:border-orange group-hover:text-navy'
            : 'border-navy/25 group-hover:bg-orange group-hover:border-navy group-hover:text-navy',
        )}
      >
        <span className="inline-flex transition-transform duration-300 ease-[var(--ease-editorial)] group-hover:translate-x-[150%]">
          <DirectionalArrow size={17} />
        </span>
        <span className="absolute inset-0 inline-flex items-center justify-center -translate-x-[150%] transition-transform duration-300 ease-[var(--ease-editorial)] group-hover:translate-x-0">
          <DirectionalArrow size={17} />
        </span>
      </span>
    </>
  );

  if ('to' in props && props.to !== undefined) {
    const {
      to,
      sublabel: _sl,
      tone: _t,
      bordered: _b,
      className: _cn,
      children: _ch,
      ...rest
    } = props;
    void _sl; void _t; void _b; void _cn; void _ch;
    return (
      <Link to={to} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  const {
    href,
    sublabel: _sl,
    tone: _t,
    bordered: _b,
    className: _cn,
    children: _ch,
    ...rest
  } = props;
  void _sl; void _t; void _b; void _cn; void _ch;
  return (
    <a href={href} className={classes} {...rest}>
      {inner}
    </a>
  );
}
