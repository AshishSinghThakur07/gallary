import { useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface VisitButtonProps {
  to: string;
  label?: string;
  compact?: boolean;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Primary navigation CTA: Signature Orange fill, Deep Navy text (7.00:1 AAA),
 * sharp edges, and restrained magnetic motion applied strictly to the internal
 * arrow layer on fine-pointer desktop devices (outer hit target remains fixed).
 */
export function VisitButton({
  to,
  label = 'Visit Exhibition',
  compact = false,
  active = false,
  onClick,
  className,
}: VisitButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const arrowRef = useRef<HTMLSpanElement>(null);
  const [arrowOffset, setArrowOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setArrowOffset({
      x: Math.max(-4, Math.min(4, relX * 4)),
      y: Math.max(-3, Math.min(3, relY * 3)),
    });
  };

  const handleMouseLeave = () => {
    setArrowOffset({ x: 0, y: 0 });
  };

  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group inline-flex items-center justify-center whitespace-nowrap no-underline shrink-0',
        'rounded-none bg-orange text-navy border border-orange',
        'font-sans font-semibold tracking-[0.01em]',
        'transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-standard)]',
        'hover:bg-orange-hover hover:border-navy active:bg-orange-active active:translate-y-px',
        compact
          ? 'min-h-[44px] px-3.5 py-2 text-[0.8125rem] gap-1.5'
          : 'min-h-[44px] px-4 xl:px-5 py-2.5 text-[0.875rem] gap-2',
        active && 'underline decoration-2 underline-offset-4',
        className,
      )}
    >
      <span>{label}</span>
      <span
        ref={arrowRef}
        aria-hidden="true"
        className="inline-flex transition-transform duration-200 ease-[var(--ease-editorial)]"
        style={{
          transform: prefersReducedMotion
            ? undefined
            : `translate3d(${arrowOffset.x}px, ${arrowOffset.y}px, 0)`,
        }}
      >
        <ArrowUpRight
          size={compact ? 15 : 16}
          strokeWidth={2}
          className="transition-transform duration-200 ease-[var(--ease-editorial)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </span>
    </Link>
  );
}
