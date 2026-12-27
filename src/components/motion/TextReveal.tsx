import { useEffect, useRef, type ElementType } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface TextRevealProps {
  /** Plain text string when using word or line mask splitting. */
  children: string;
  as?: ElementType;
  mode?: 'lines' | 'words';
  delay?: number;
  duration?: number;
  stagger?: number;
  /** Play gate — keeps final state visible when reduced motion is enabled. */
  play?: boolean;
  /** Change this value to replay the masked reveal. */
  replayKey?: number;
  className?: string;
}

/**
 * Reusable GSAP masked typography reveal primitive.
 * Keeps vertical padding inside each overflow clip so italic swells,
 * ascenders, and descenders never clip.
 * Preserves semantic screen-reader reading order cleanly.
 */
export function TextReveal({
  children,
  as: Component = 'span',
  mode = 'lines',
  delay = 0,
  duration = 0.68,
  stagger = 0.06,
  play = true,
  replayKey = 0,
  className,
}: TextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion || !play) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll<HTMLElement>('[data-reveal-unit]');
      gsap.fromTo(
        targets,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger: mode === 'words' ? stagger : 0,
          ease: GSAP_EASE.entrance,
          clearProps: 'transform,opacity',
        },
      );
    }, el);

    return () => ctx.revert();
  }, [play, prefersReducedMotion, delay, duration, stagger, mode, replayKey]);

  if (mode === 'words') {
    const words = children.split(' ');
    return (
      <Component
        ref={rootRef}
        aria-label={children}
        className={cn('inline-block', className)}
      >
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em] mr-[0.26em] last:mr-0"
          >
            <span data-reveal-unit className="inline-block">
              {word}
            </span>
          </span>
        ))}
      </Component>
    );
  }

  return (
    <Component
      ref={rootRef}
      className={cn(
        'block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]',
        className,
      )}
    >
      <span data-reveal-unit className="inline-block">
        {children}
      </span>
    </Component>
  );
}
