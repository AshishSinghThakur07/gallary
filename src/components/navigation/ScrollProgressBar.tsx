import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';

export interface ScrollProgressBarProps {
  className?: string;
}

/**
 * Minimal 2px Signature Orange scroll progress bar pinned to the header edge.
 * Updates transform directly via DOM ref inside rAF (zero per-frame React state
 * re-renders while scrolling) and hides automatically when non-scrollable.
 */
export function ScrollProgressBar({ className }: ScrollProgressBarProps) {
  const { pathname } = useLocation();
  const barRef = useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const canScroll = maxScroll > 48;
      setIsScrollable((prev) => (prev === canScroll ? prev : canScroll));
      if (canScroll && barRef.current) {
        const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        barRef.current.style.transform = `scaleX(${next.toFixed(4)})`;
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null;
    resizeObserver?.observe(document.documentElement);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden',
        !isScrollable && 'opacity-0',
        className,
      )}
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-orange"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
