import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { OrangeAsterisk } from '@/components/brand';
import { SITE_BRAND } from '@/config/navigation';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';

export interface LegacyBrandedEntranceProps {
  active: boolean;
  onComplete: () => void;
}

/**
 * Preserved legacy short branded entrance retained solely for one-flag
 * rollback safety (`ENTRANCE_POLICY.legacyFallback: true`). Never rendered
 * simultaneously with the cinematic exhibition entrance.
 */
export function LegacyBrandedEntrance({
  active,
  onComplete,
}: LegacyBrandedEntranceProps) {
  const prefersReducedMotion = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!active || !overlay) return;

    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      onComplete();
    };

    const fallbackTimer = window.setTimeout(finish, 1450);

    const ctx = gsap.context(() => {
      const symbol = overlay.querySelector<HTMLElement>('[data-ent-symbol]');
      const wordmark = overlay.querySelector<HTMLElement>('[data-ent-wordmark]');
      const content = overlay.querySelector<HTMLElement>('[data-ent-content]');
      const orangeEdge = overlay.querySelector<HTMLElement>('[data-ent-edge]');

      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(fallbackTimer);
          finish();
        },
      });

      tl.fromTo(
        symbol,
        { scale: 0.72, rotate: -36, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.24, ease: GSAP_EASE.entrance },
        0,
      )
        .fromTo(
          wordmark,
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.32, ease: GSAP_EASE.entrance },
          0.14,
        )
        .to(content, { opacity: 0, y: -16, duration: 0.18, ease: 'power2.in' }, 0.56)
        .fromTo(orangeEdge, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.56)
        .fromTo(
          overlay,
          { clipPath: 'inset(0% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.36, ease: GSAP_EASE.panel },
          0.58,
        );

      timelineRef.current = tl;
    }, overlay);

    return () => {
      window.clearTimeout(fallbackTimer);
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, [active, prefersReducedMotion, onComplete]);

  if (!active || prefersReducedMotion) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      data-surface="navy"
      className="fixed inset-0 z-[var(--z-entrance)] bg-navy text-ivory pointer-events-none select-none overflow-hidden"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div className="surface-paper h-[100dvh] w-full flex flex-col items-center justify-center px-6 text-center">
        <div data-ent-content className="flex flex-col items-center gap-6">
          <span data-ent-symbol className="inline-flex">
            <OrangeAsterisk size={36} strokeWidth={2.5} color="var(--color-accent-brand)" />
          </span>
          <div className="overflow-hidden">
            <span
              data-ent-wordmark
              className="inline-block font-display font-bold uppercase tracking-[-0.03em] leading-[1.02] text-ivory text-[clamp(2rem,1.25rem+3.8vw,4.5rem)]"
            >
              {SITE_BRAND.fullName}
            </span>
          </div>
        </div>
      </div>
      <div data-ent-edge className="absolute inset-x-0 bottom-0 h-[2px] bg-orange opacity-0" />
    </div>
  );
}
