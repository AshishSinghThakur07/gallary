import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Container, OrangeAsterisk } from '@/components';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

export interface KineticMarqueeProps {
  items: readonly string[];
  className?: string;
}

/**
 * Restrained continuous kinetic typography strip placed beneath the hero.
 * Features Deep Navy / Warm Ivory contrast, OrangeAsterisk dividers, hover
 * pause, an accessible Play/Pause toggle, and static rendering under
 * prefers-reduced-motion.
 */
export function KineticMarquee({ items, className }: KineticMarqueeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const renderGroup = (keyPrefix: string) => (
    <div className="flex items-center shrink-0">
      {items.map((word) => (
        <div
          key={`${keyPrefix}-${word}`}
          className="inline-flex items-center gap-7 md:gap-10 pr-7 md:pr-10 shrink-0"
        >
          <span className="font-display font-semibold uppercase tracking-[0.06em] text-[clamp(1.125rem,0.9rem+0.9vw,1.625rem)] leading-none text-ivory whitespace-nowrap">
            {word}
          </span>
          <OrangeAsterisk size={14} strokeWidth={2.6} />
        </div>
      ))}
    </div>
  );

  return (
    <div
      data-surface="navy"
      aria-label="Exhibition themes"
      className={cn(
        'marquee-wrapper relative w-full bg-navy text-ivory border-y border-ivory/15',
        className,
      )}
    >
      {prefersReducedMotion ? (
        <Container className="py-4 md:py-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {items.map((word) => (
            <div key={word} className="inline-flex items-center gap-3">
              <OrangeAsterisk size={12} strokeWidth={2.6} />
              <span className="font-display font-semibold uppercase tracking-[0.08em] text-[1rem] md:text-[1.125rem] text-ivory">
                {word}
              </span>
            </div>
          ))}
        </Container>
      ) : (
        <div className="relative flex items-center py-4 md:py-5">
          <div className="flex-1 overflow-hidden min-w-0">
            <div
              className="marquee-track"
              data-paused={isPaused ? 'true' : 'false'}
            >
              {renderGroup('primary')}
              <div aria-hidden="true" className="flex items-center shrink-0">
                {renderGroup('dup-1')}
                {renderGroup('dup-2')}
                {renderGroup('dup-3')}
              </div>
            </div>
          </div>

          <div className="shrink-0 pl-3 pr-4 sm:pr-6 md:pr-10 bg-navy border-l border-ivory/15 flex items-center">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={isPaused ? 'Resume theme ticker' : 'Pause theme ticker'}
              className="inline-flex items-center justify-center h-9 w-9 rounded-none border border-ivory/30 text-ivory hover:border-orange hover:text-orange transition-colors duration-200 cursor-pointer"
            >
              {isPaused ? (
                <Play size={14} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Pause size={14} strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
