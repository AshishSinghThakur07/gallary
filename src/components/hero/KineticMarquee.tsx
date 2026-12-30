import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Container, OrangeAsterisk } from '@/components';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

export interface KineticMarqueeProps {
  items: readonly string[];
  /** 'ribbon' renders a printed Warm Ivory exhibition strip; 'navy' keeps high-contrast dark band. */
  variant?: 'navy' | 'ribbon';
  className?: string;
}

/**
 * Restrained continuous kinetic typography strip integrated inside Section 01.
 * Features OrangeAsterisk dividers, hover pause, accessible Play/Pause toggle,
 * and static rendering under prefers-reduced-motion.
 */
export function KineticMarquee({
  items,
  variant = 'navy',
  className,
}: KineticMarqueeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  );
  const wrapRef = useRef<HTMLDivElement>(null);
  const isRibbon = variant === 'ribbon';

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const sync = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const effectivelyPaused = isPaused || !inView || !tabVisible;

  const renderGroup = (keyPrefix: string) => (
    <div className="flex items-center shrink-0">
      {items.map((word) => (
        <div
          key={`${keyPrefix}-${word}`}
          className="inline-flex items-center gap-7 md:gap-10 pr-7 md:pr-10 shrink-0"
        >
          <span
            className={cn(
              'font-display font-semibold uppercase tracking-[0.08em] text-[clamp(0.95rem,0.8rem+0.7vw,1.3rem)] leading-none whitespace-nowrap',
              isRibbon ? 'text-navy' : 'text-ivory',
            )}
          >
            {word}
          </span>
          <OrangeAsterisk size={13} strokeWidth={2.6} />
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={wrapRef}
      data-surface={isRibbon ? 'ivory' : 'navy'}
      aria-label="Exhibition programme"
      className={cn(
        'marquee-wrapper relative w-full border-y',
        isRibbon
          ? 'bg-ivory-subtle text-navy border-navy/18'
          : 'bg-navy text-ivory border-ivory/15',
        className,
      )}
    >
      {prefersReducedMotion ? (
        <Container className="py-4 flex items-center justify-center gap-3 text-xs sm:text-base font-semibold">
          Day 1 · Online <OrangeAsterisk size={12} /> Day 2 · On campus
        </Container>
      ) : (
        <div className="relative flex items-center py-3.5 md:py-4">
          <div className="flex-1 overflow-hidden min-w-0">
            <div
              className="marquee-track"
              data-paused={effectivelyPaused ? 'true' : 'false'}
            >
              {renderGroup('primary')}
              <div aria-hidden="true" className="flex items-center shrink-0">
                {renderGroup('dup-1')}
                {renderGroup('dup-2')}
                {renderGroup('dup-3')}
              </div>
            </div>
          </div>

          <div
            className={cn(
              'shrink-0 pl-3 pr-4 sm:pr-6 md:pr-10 border-l flex items-center',
              isRibbon
                ? 'bg-ivory-subtle border-navy/15'
                : 'bg-navy border-ivory/15',
            )}
          >
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={isPaused ? 'Resume programme ticker' : 'Pause programme ticker'}
              className={cn(
                'inline-flex items-center justify-center h-11 w-11 rounded-none border transition-colors duration-200 cursor-pointer',
                isRibbon
                  ? 'border-navy/25 text-navy hover:border-orange hover:text-orange'
                  : 'border-ivory/30 text-ivory hover:border-orange hover:text-orange',
              )}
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
