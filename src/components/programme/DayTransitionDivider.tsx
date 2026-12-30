import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface DayTransitionDividerProps {
  /** Target element ID to scroll smoothly to when clicking the center arrow. */
  targetId?: string;
}

/**
 * Minimal horizontal animated separator bridging Day 1 into Day 2.
 * - Solid navy left dot (#101B35) -> animated orange line (#FF8500)
 * - Ivory-filled circular button with clockwise emerald outline (#278665) & downward chevron
 * - Animated orange line (#FF8500) -> solid orange right dot (#FF8500)
 * Line terminates strictly at the outer edge of the center circle (never draws through).
 */
export function DayTransitionDivider({ targetId = 'phase-03' }: DayTransitionDividerProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(() => typeof IntersectionObserver === 'undefined');
  const isEntered = reducedMotion || entered;

  useEffect(() => {
    if (reducedMotion || entered) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion, entered]);

  const handleContinue = () => {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div
      ref={rootRef}
      data-day-divider=""
      data-entered={isEntered ? 'true' : 'false'}
      className="day-divider my-6 md:my-9 lg:my-11 w-[92%] md:w-[90%] lg:w-[82%] max-w-[1100px] mx-auto"
    >
      {/* Left segment: navy dot + neutral track + animated orange stroke terminating at circle edge */}
      <div className="day-divider-rail" aria-hidden="true">
        <span className="day-divider-dot day-divider-dot-start" />
        <span className="day-divider-track">
          <span className="day-divider-fill day-divider-fill-left" />
        </span>
      </div>

      {/* Centered interactive circular button with clockwise green outline & chevron */}
      <button
        type="button"
        onClick={handleContinue}
        aria-label="Continue to Day 2"
        className="day-divider-btn group relative flex items-center justify-center shrink-0 size-[46px] md:size-[50px] lg:size-[56px] rounded-full bg-ivory border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 active:scale-95 transition-transform duration-200"
      >
        <svg
          viewBox="0 0 56 56"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Quiet inactive circular outline */}
          <circle
            cx="28"
            cy="28"
            r="26"
            fill="none"
            stroke="rgba(16, 27, 53, 0.10)"
            strokeWidth="1.5"
          />
          {/* Animated emerald progress outline drawing clockwise from 12 o'clock */}
          <circle
            cx="28"
            cy="28"
            r="26"
            fill="none"
            stroke="#278665"
            strokeWidth="1.75"
            strokeLinecap="round"
            pathLength={100}
            transform="rotate(-90 28 28)"
            className="day-divider-ring"
          />
        </svg>

        <svg
          viewBox="0 0 24 24"
          className="day-divider-chevron relative z-[1] size-[17px] md:size-[19px] lg:size-[21px] text-[#278665] transition-transform duration-[240ms] ease-[var(--ease-entrance)] group-hover:translate-y-[3px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Right segment: animated orange stroke + neutral track + orange dot */}
      <div className="day-divider-rail" aria-hidden="true">
        <span className="day-divider-track">
          <span className="day-divider-fill day-divider-fill-right" />
        </span>
        <span className="day-divider-dot day-divider-dot-end" />
      </div>
    </div>
  );
}
