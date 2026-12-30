import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, MapPin } from 'lucide-react';
import { Container } from '@/components/layout';
import { MORE_LINKS, SECTION_LINKS } from '@/config/navigation';
import { EVENT } from '@/config/event';
import { ACCESS } from '@/config/visit';
import { FooterWordmark } from './FooterWordmark';
import { MobileFooterCircuit } from './MobileFooterCircuit';
import './footer.css';

function FooterNavLink({ label, to }: { label: string; to: string }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1.5 font-sans text-[0.9375rem] md:text-[0.875rem] font-normal leading-[1.35] text-[#CBD5E1] hover:text-[#FF8500] md:hover:text-[#F7F4EC] active:text-[#FF8500] transition-[color,transform] duration-[200ms] ease-[var(--ease-entrance)] hover:translate-x-[3px] no-underline min-h-[44px] lg:min-h-0 py-0.5 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
    >
      {label}
    </Link>
  );
}

/**
 * Institutional Footer for RRGI TECHEXPO.
 * Mobile sequence: Wordmark → 2-col Nav → 7-discipline Circuit → Inaugural Tile → Copyright/BTT → Monumental Wordmark.
 * Desktop layout preserved cleanly across >= 768px.
 */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const launchTimerRef = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [inView, setInView] = useState(false);
  const [launching, setLaunching] = useState(false);

  const email =
    ACCESS.contactEmail ??
    (EVENT.contact && /^[^\s@]+@[^\s@]+$/.test(EVENT.contact)
      ? EVENT.contact
      : undefined);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInView(visible);
        if (visible) setRevealed(true);
      },
      { threshold: 0.02, rootMargin: '120px 0px 80px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current !== null) window.clearTimeout(launchTimerRef.current);
    };
  }, []);

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      setLaunching(true);
      if (launchTimerRef.current !== null) window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = window.setTimeout(() => {
        setLaunching(false);
        launchTimerRef.current = null;
      }, 600);
    }
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      data-surface="navy"
      data-footer-revealed={revealed ? 'true' : 'false'}
      className="relative w-full bg-[#101B35] text-[#F7F4EC] print:hidden overflow-x-clip min-w-0"
    >
      {/* 1 & 2. INSTITUTIONAL WORDMARK + COMPACT NAVIGATION */}
      <Container className="relative z-[1] max-md:px-[clamp(18px,5vw,22px)] pt-7 pb-5 sm:pt-10 sm:pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-[1.25fr_1.35fr_0.95fr_1.05fr] gap-y-5 gap-x-6 lg:gap-x-10">
          {/* COLUMN 01 — Institutional Wordmark */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-2 min-w-0">
            <Link
              to="/#home"
              className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 font-display font-bold text-[1.25rem] sm:text-[1.375rem] leading-none tracking-[-0.025em] text-[#F7F4EC] no-underline w-fit focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
            >
              <span>RRGI</span>
              <span className="text-[#FF8500]">TECHEXPO</span>
            </Link>
          </div>

          {/* COLUMN 02 — Explore */}
          <nav aria-label="Footer explore navigation" className="flex flex-col gap-1.5 md:gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.65625rem] md:text-[0.6875rem] tracking-[0.12em] text-[#CBD5E1]/75">
              Explore
            </h2>
            <ul className="m-0 p-0 list-none grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-0 lg:gap-y-1.5">
              {SECTION_LINKS.map((item) => (
                <li key={item.id}>
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 03 — Discover / Visit & Discover */}
          <nav aria-label="Footer visitor navigation" className="flex flex-col gap-1.5 md:gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.65625rem] md:text-[0.6875rem] tracking-[0.12em] text-[#CBD5E1]/75">
              <span className="md:hidden">Discover</span>
              <span className="hidden md:inline">Visit &amp; Discover</span>
            </h2>
            <ul className="m-0 p-0 list-none grid grid-cols-1 gap-y-0 lg:gap-y-1.5">
              {MORE_LINKS.map((item) => (
                <li key={item.label}>
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 04 — Verified Venue (desktop/tablet only) */}
          <div className="ftr-findus col-span-2 lg:col-span-1 hidden md:flex flex-col gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-[#CBD5E1]/75">
              Find Us
            </h2>
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-2.5 text-[#E0E5EE]">
                <span className="relative mt-0.5 inline-flex items-center justify-center w-4 h-4 shrink-0">
                  <span aria-hidden="true" className="ftr-pin-ring" />
                  <MapPin
                    size={15}
                    aria-hidden="true"
                    className="relative z-[1] text-[#FF8500]"
                  />
                </span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-sans font-medium text-[0.875rem] text-[#F7F4EC] leading-snug break-words">
                    {EVENT.venue}
                  </span>
                  {ACCESS.helpDesk && (
                    <span className="text-[0.8125rem] text-ivory/75">{ACCESS.helpDesk}</span>
                  )}
                  <span className="font-sans text-[0.75rem] text-[#CBD5E1]/75">
                    Dates · {EVENT.date}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* 3. MOBILE-ONLY SEVEN-DISCIPLINE CONNECTED CIRCUIT */}
      <MobileFooterCircuit inView={inView} />

      {/* 4. FULL-WIDTH LIGHT INAUGURAL EDITION STRIP (placed between circuit & copyright on mobile) */}
      <div className="flex flex-col">
        <div
          data-surface="ivory"
          className="order-1 md:order-2 w-full bg-ivory text-navy border-y border-ivory-rule"
        >
          <Link
            to="/inaugural-impact"
            className="group block w-full no-underline transition-colors duration-[200ms] ease-[var(--ease-entrance)] hover:bg-[#FFFCF6] active:bg-[#FFFCF6] focus-visible:outline-2 focus-visible:outline-navy focus-visible:outline-offset-[-4px]"
          >
            <Container className="max-md:px-[clamp(18px,5vw,22px)] min-h-[80px] sm:min-h-[96px] py-6 sm:py-9 flex items-center justify-between gap-4">
              <span className="relative inline-block font-display font-bold text-[clamp(1.625rem,1.2rem+2.2vw,3.5rem)] leading-[1.04] tracking-[-0.03em] text-navy">
                Inaugural <span className="heading-accent">edition</span>
                <span
                  aria-hidden="true"
                  className="block h-[2px] w-full bg-[#FF8500] origin-left scale-x-0 transition-transform duration-[220ms] ease-[var(--ease-entrance)] group-hover:scale-x-100 group-focus-visible:scale-x-100 mt-1"
                />
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-8 sm:size-12 text-[#FF8500] shrink-0 transition-transform duration-[200ms] ease-[var(--ease-entrance)] group-hover:-translate-y-1 group-hover:translate-x-1 group-active:-translate-y-1 group-active:translate-x-1"
              />
            </Container>
          </Link>
        </div>

        {/* 5. COPYRIGHT & BACK-TO-TOP UTILITY ROW */}
        <div className="order-2 md:order-1">
          <Container className="max-md:px-[clamp(18px,5vw,22px)] pt-3 pb-3 md:pt-0 md:pb-3">
            <div aria-hidden="true" className="ftr-divider-track hidden md:block mb-4">
              <span className="ftr-divider-scan" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="m-0 font-sans text-[0.75rem] text-[#CBD5E1]/80">
                © 2026 RRGI TECHEXPO
              </p>

              <div className="flex items-center gap-3 shrink-0">
                {email && (
                  <a
                    className="inline-flex items-center min-h-[44px] lg:min-h-10 text-[#CBD5E1] hover:text-[#F7F4EC] underline text-[0.8125rem] break-words shrink-0"
                    href={'mailto:' + email}
                  >
                    Contact
                  </a>
                )}

                <button
                  type="button"
                  data-launching={launching ? 'true' : 'false'}
                  onClick={handleBackToTop}
                  aria-label="Back to top"
                  title="Back to top"
                  className="ftr-btt group relative overflow-hidden inline-flex items-center justify-center w-11 h-11 lg:w-9 lg:h-9 rounded-none border border-white/20 bg-transparent text-[#F7F4EC] hover:border-[#FF8500] hover:text-[#FF8500] active:scale-[0.95] active:duration-[90ms] transition-[border-color,color,transform] duration-[200ms] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2"
                >
                  <span aria-hidden="true" className="ftr-btt-trail" />
                  <ArrowUp
                    size={16}
                    aria-hidden="true"
                    className="ftr-btt-arrow relative z-[1] transition-transform duration-[200ms] ease-[var(--ease-entrance)] group-hover:-translate-y-[3px]"
                  />
                </button>
              </div>
            </div>
          </Container>
        </div>
      </div>

      {/* 6. MONUMENTAL CONCLUDING WORDMARK */}
      <FooterWordmark revealed={revealed} />
    </footer>
  );
}
