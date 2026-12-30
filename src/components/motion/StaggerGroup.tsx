import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface StaggerGroupProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  stagger?: number;
  yOffset?: number;
  play?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Coordinates crisp sequential staggered entrances across direct children
 * (cards, links, metadata blocks, or statement rows).
 */
export function StaggerGroup({
  children,
  delay = 0,
  duration = 0.68,
  stagger = 0.08,
  yOffset = 22,
  play = true,
  replayKey = 0,
  className,
}: StaggerGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = groupRef.current;
    if (!el || prefersReducedMotion || !play) return;

    const ctx = gsap.context(() => {
      const items = Array.from(el.children) as HTMLElement[];
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { y: yOffset, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease: GSAP_EASE.entrance,
          clearProps: 'transform,opacity',
        },
      );
    }, el);

    return () => ctx.revert();
  }, [play, prefersReducedMotion, delay, duration, stagger, yOffset, replayKey]);

  return (
    <div ref={groupRef} className={cn(className)}>
      {children}
    </div>
  );
}
