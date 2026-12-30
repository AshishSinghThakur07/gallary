import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

const WORD_1 = 'RRGI'.split('');
const WORD_2 = 'TECHEXPO'.split('');

export interface FooterWordmarkProps {
  /** True once footer enters viewport so bottom-up mask reveal runs once. */
  revealed: boolean;
}

/**
 * Monumental edge-to-edge RRGI TECHEXPO footer wordmark.
 * - Real accessible DOM text (`RRGI TECHEXPO`)
 * - Bottom-up masked letter stagger (`cubic-bezier(0.16, 1, 0.3, 1)`)
 * - Balanced two-line layout on compact phones (<480px) for full legibility
 * - Single-line monumental full-width span on >=480px / desktop
 * - Subtle 15s metallic sheen sweep + gentle pointer-proximity lift (max 3px)
 */
export function FooterWordmark({ revealed }: FooterWordmarkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const isFineRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      isFineRef.current = mq.matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const handlePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const wrap = wrapRef.current;
    if (!isFineRef.current || e.pointerType === 'touch' || !wrap) return;
    wrap.setAttribute('data-wm-hover', 'true');
    const px = e.clientX;
    wrap.querySelectorAll<HTMLElement>('[data-wm-letter]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0) return;
      const cx = r.left + r.width / 2;
      const dist = Math.abs(px - cx);
      const t = Math.max(0, 1 - dist / 180);
      const lift = -t * t * 3.2;
      el.style.setProperty('--wm-lift', `${lift.toFixed(2)}px`);
      el.style.filter = t > 0.08 ? `brightness(${(1 + t * 0.22).toFixed(2)})` : '';
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    wrap.removeAttribute('data-wm-hover');
    wrap.querySelectorAll<HTMLElement>('[data-wm-letter]').forEach((el) => {
      el.style.setProperty('--wm-lift', '0px');
      el.style.filter = '';
    });
  }, []);

  let runningIdx = 0;

  return (
    <div
      ref={wrapRef}
      data-footer-revealed={revealed ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className="ftr-wordmark-wrap w-full px-3 sm:px-5 lg:px-6 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:pb-4 select-none"
    >
      <div
        aria-label="RRGI TECHEXPO"
        role="text"
        className="w-full flex flex-col min-[480px]:flex-row min-[480px]:items-baseline min-[480px]:justify-center items-center gap-0 min-[480px]:gap-[0.24em] min-[480px]:text-[clamp(2.4rem,10.8vw,13rem)] leading-[0.88] font-display font-extrabold uppercase tracking-[-0.035em] overflow-hidden"
      >
        <span className="inline-flex items-baseline whitespace-nowrap text-[clamp(3.9rem,22vw,5.4rem)] min-[480px]:text-[1em] text-[#F7F4EC]">
          {WORD_1.map((ch, i) => {
            const idx = runningIdx++;
            return (
              <span
                key={`w1-${i}`}
                data-wm-letter=""
                aria-hidden="true"
                className="ftr-wordmark-letter"
                style={{ '--wm-delay': `${idx * 28}ms` } as React.CSSProperties}
              >
                {ch}
              </span>
            );
          })}
        </span>

        <span className="inline-flex items-baseline whitespace-nowrap text-[clamp(3rem,17.2vw,4.5rem)] min-[480px]:text-[1em] text-[#FF8500]">
          {WORD_2.map((ch, i) => {
            const idx = runningIdx++;
            return (
              <span
                key={`w2-${i}`}
                data-wm-letter=""
                aria-hidden="true"
                className="ftr-wordmark-letter"
                style={{ '--wm-delay': `${idx * 28}ms` } as React.CSSProperties}
              >
                {ch}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
}
