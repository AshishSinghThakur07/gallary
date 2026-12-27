import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { DirectionalArrow } from '@/components/brand';

interface SharedProps {
  children: ReactNode;
  tone?: 'dark' | 'light' | 'accent';
  showArrow?: boolean;
  persistentUnderline?: boolean;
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

export type TextLinkProps = AnchorVariant | RouterVariant;

/**
 * Clean inline editorial link featuring an animated underline and subtle arrow.
 */
export function TextLink(props: TextLinkProps) {
  const {
    children,
    tone = 'dark',
    showArrow = false,
    persistentUnderline = true,
    className,
  } = props;

  const toneClass =
    tone === 'light'
      ? 'text-ivory hover:text-orange'
      : tone === 'accent'
        ? 'text-red hover:text-red-hover'
        : 'text-navy hover:text-red';

  const classes = cn(
    'group motion-arrow-trigger inline-flex items-center gap-2 font-sans font-medium no-underline',
    'transition-colors duration-200 ease-[var(--ease-standard)]',
    toneClass,
    className,
  );

  const inner = (
    <>
      <span className={persistentUnderline ? 'motion-underline-persistent' : 'motion-underline'}>
        {children}
      </span>
      {showArrow && <DirectionalArrow size={15} className="motion-arrow" />}
    </>
  );

  if ('to' in props && props.to !== undefined) {
    const {
      to,
      tone: _t,
      showArrow: _sa,
      persistentUnderline: _pu,
      className: _cn,
      children: _ch,
      ...rest
    } = props;
    void _t; void _sa; void _pu; void _cn; void _ch;
    return (
      <Link to={to} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  const {
    href,
    tone: _t,
    showArrow: _sa,
    persistentUnderline: _pu,
    className: _cn,
    children: _ch,
    ...rest
  } = props;
  void _t; void _sa; void _pu; void _cn; void _ch;
  return (
    <a href={href} className={classes} {...rest}>
      {inner}
    </a>
  );
}
