export interface FooterWordmarkProps {
  /** True once footer enters viewport so masked line reveal runs once. */
  revealed: boolean;
}

/**
 * Monumental concluding RRGI TECHEXPO wordmark.
 * - Real accessible DOM text (`RRGI TECHEXPO`)
 * - Two-line centered stacked composition on compact phones (<480px)
 * - Single-line full-width span on >=480px / desktop
 * - Subtle masked line entrance (760ms, 20px shift, 80ms stagger) — zero per-letter bounce
 */
export function FooterWordmark({ revealed }: FooterWordmarkProps) {
  return (
    <div
      data-footer-revealed={revealed ? 'true' : 'false'}
      className="ftr-wordmark-wrap w-full bg-white px-3 sm:px-5 lg:px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pt-6 sm:pb-6 select-none"
    >
      <div
        aria-label="RRGI TECHEXPO"
        role="img"
        className="w-full flex flex-col min-[480px]:flex-row min-[480px]:items-baseline min-[480px]:justify-center items-center gap-0 min-[480px]:gap-[0.22em] min-[480px]:text-[clamp(1.45rem,5.4vw,6.8rem)] leading-[0.88] font-brand font-extrabold uppercase tracking-[-0.04em]"
      >
        <span className="block overflow-hidden">
          <span
            aria-hidden="true"
            className="ftr-wordmark-line block whitespace-nowrap text-[clamp(2.55rem,15.5vw,4.1rem)] min-[480px]:text-[1em] text-brand-rrgi"
            style={{ transitionDelay: '0ms' }}
          >
            RRGI
          </span>
        </span>

        <span className="block overflow-hidden">
          <span
            aria-hidden="true"
            className="ftr-wordmark-line block whitespace-nowrap text-[clamp(1.65rem,9.6vw,2.85rem)] min-[480px]:text-[1em]"
            style={{ transitionDelay: '80ms' }}
          >
            <span className="text-brand-tech">TECH</span>
            <span className="text-brand-expo">EXPO</span>
          </span>
        </span>
      </div>
    </div>
  );
}
