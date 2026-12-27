import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(ScrollTrigger);

export interface AnimatedDividerProps {
  orientation?: 'horizontal' | 'vertical';
  tone?: 'navy' | 'subtle' | 'orange';
  delay?: number;
  className?: string;
}

/**
 * Pure-transform editorial divider line that draws cleanly once upon viewport
 * entry without altering layout dimensions.
 */
export function AnimatedDivider({
  orientation = 'horizontal',
  tone = 'subtle',
  delay = 0,
  className,
}: AnimatedDividerProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        orientation === 'horizontal'
          ? { scaleX: 0, transformOrigin: 'left center' }
          : { scaleY: 0, transformOrigin: 'top center' },
        {
          ...(orientation === 'horizontal' ? { scaleX: 1 } : { scaleY: 1 }),
          duration: 0.72,
          delay,
          ease: GSAP_EASE.panel,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [orientation, delay, prefersReducedMotion]);

  const colorClass =
    tone === 'orange'
      ? 'bg-orange'
      : tone === 'navy'
        ? 'bg-navy/30'
        : 'bg-ivory-rule';

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'block shrink-0',
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px h-full min-h-16',
        colorClass,
        className,
      )}
    />
  );
}
