import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';

export interface ScrollProgressBarProps {
  className?: string;
}

/**
 * Minimal 2px Signature Orange scroll progress bar pinned to the header edge.
 * Automatically hides when the page has no meaningful vertical scroll length
 * and resets cleanly on route navigation.
 */
export function ScrollProgressBar({ className }: ScrollProgressBarProps) {
  const { pathname } = useLocation();
  const [progress, setProgress] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 48) {
        setIsScrollable(false);
        setProgress(0);
        return;
      }
      setIsScrollable(true);
      const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(next);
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

  if (!isScrollable) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] overflow-hidden',
        className,
      )}
    >
      <div
        className="h-full w-full origin-left bg-orange will-change-transform"
        style={{ transform: `scaleX(${progress.toFixed(4)})` }}
      />
    </div>
  );
}
