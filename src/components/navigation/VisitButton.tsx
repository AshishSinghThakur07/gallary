import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import '@/components/material-cta/materialCta.css';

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
 * sharp edges, and restrained rAF magnetic arrow motion on fine-pointer desktop
 * devices with zero React re-renders (outer hit target remains fixed).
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
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const schedule = () => {
    if (rafRef.current !== null) return;
    const step = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      c.x += (t.x - c.x) * 0.24;
      c.y += (t.y - c.y) * 0.24;
      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0)`;
      }
      if (Math.abs(t.x - c.x) < 0.05 && Math.abs(t.y - c.y) < 0.05) {
        c.x = t.x;
        c.y = t.y;
        if (arrowRef.current) {
          arrowRef.current.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
        }
        rafRef.current = null;
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };
    rafRef.current = window.requestAnimationFrame(step);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion || event.pointerType === 'touch') return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    targetRef.current = {
      x: Math.max(-4, Math.min(4, relX * 4)),
      y: Math.max(-3, Math.min(3, relY * 3)),
    };
    schedule();
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    schedule();
  };

  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className={cn(
        'mcta-visit-tag group inline-flex items-center justify-center whitespace-nowrap no-underline shrink-0',
        'text-navy font-sans font-semibold tracking-[0.01em]',
        compact
          ? 'min-h-[44px] px-3.5 pt-[11px] pb-[7px] text-[0.8125rem] gap-1.5'
          : 'min-h-[44px] px-4 xl:px-[1.125rem] pt-[12px] pb-[8px] text-[0.875rem] gap-2',
        active && 'underline decoration-2 underline-offset-4',
        className,
      )}
    >
      <span aria-hidden="true" className="mcta-visit-eyelet" />
      <span>{label}</span>
      <span aria-hidden="true" className="mcta-visit-stub" />
      <span ref={arrowRef} aria-hidden="true" className="inline-flex">
        <ArrowUpRight
          size={compact ? 15 : 16}
          strokeWidth={2.1}
          className="transition-transform duration-[var(--duration-icon)] ease-[var(--ease-entrance)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </span>
    </Link>
  );
}
