import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, MapPin } from 'lucide-react';
import { Container, PaperEdge } from '@/components';
import { EVENT } from '@/config/event';
import { ACCESS } from '@/config/visit';
import { FooterEngineeringIllustration } from './FooterEngineeringIllustration';
import { FooterWordmark } from './FooterWordmark';
import './footer.css';

export interface FooterProps {
  isHomepage: boolean;
}

const EXPLORE_LINKS: ReadonlyArray<{ label: string; to: string }> = [
  { label: 'Home', to: '/#home' },
  { label: 'About', to: '/#about' },
  { label: 'Disciplines', to: '/#exhibition' },
  { label: 'Projects', to: '/#projects' },
  { label: 'Sponsors', to: '/#sponsors' },
  { label: 'Our Team', to: '/#team' },
  { label: 'Gallery', to: '/#gallery' },
];

const VISIT_LINKS: ReadonlyArray<{ label: string; to: string }> = [
  { label: 'Event Programme', to: '/#programme' },
  { label: 'Inaugural Impact', to: '/inaugural-impact' },
  { label: 'Plan Your Visit', to: '/visit' },
  { label: 'Project Directory', to: '/projects' },
  { label: 'Full Gallery', to: '/gallery' },
];

function FooterNavLink({ label, to }: { label: string; to: string }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1.5 font-sans text-[0.875rem] font-normal leading-[1.35] text-[#CBD5E1] hover:text-[#F7F4EC] transition-[color,transform] duration-[240ms] ease-[var(--ease-entrance)] hover:translate-x-[4px] no-underline min-h-[44px] lg:min-h-0 py-0.5 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
    >
      <span
        aria-hidden="true"
        className="w-0 h-[1.5px] bg-[#FF8500] transition-[width] duration-[240ms] ease-[var(--ease-entrance)] group-hover:w-2.5 group-focus-visible:w-2.5 shrink-0"
      />
      <span>{label}</span>
    </Link>
  );
}

/**
 * Dynamic Engineering Footer for RRGI TECHEXPO ("The Innovation Circuit").
 * Compact four-column navigation grid, living 7-discipline circuit strip,
 * and monumental edge-to-edge RRGI TECHEXPO wordmark.
 */
export function Footer({ isHomepage }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const launchTimerRef = useRef<number | null>(null);
  const [inView, setInView] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [launching, setLaunching] = useState(false);

  const email =
    ACCESS.contactEmail ??
    (EVENT.contact && /^[^\s@]+@[^\s@]+$/.test(EVENT.contact)
      ? EVENT.contact
      : undefined);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInView(visible);
        if (visible) setRevealed(true);
      },
      { threshold: 0.04, rootMargin: '140px 0px 80px 0px' },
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
      data-footer-inview={inView ? 'true' : 'false'}
      data-footer-revealed={revealed ? 'true' : 'false'}
      className="relative w-full text-[#F7F4EC] print:hidden overflow-x-clip"
      style={{
        background: 'linear-gradient(180deg, #0D1729 0%, #101C31 100%)',
      }}
    >
      <PaperEdge
        variant="perforated"
        fill="#0D1729"
        backFill={isHomepage ? 'var(--palette-ivory)' : 'var(--palette-ivory)'}
        position="top"
      />

      <Container className="relative z-[1] pt-8 pb-4 sm:pt-10 sm:pb-5 pl-[max(var(--grid-margin),env(safe-area-inset-left))] pr-[max(var(--grid-margin),env(safe-area-inset-right))] lg:px-[var(--grid-margin)]">
        {/* COMPACT FOUR-COLUMN TOP GRID (Explore splits into 2 tight sub-columns on lg) */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.25fr_1.35fr_0.95fr_1.05fr] gap-y-6 gap-x-6 lg:gap-x-10 pb-6">
          {/* COLUMN 01 — Identity */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-2 min-w-0">
            <Link
              to="/#home"
              className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 font-display font-bold text-[1.25rem] sm:text-[1.375rem] leading-none tracking-[-0.025em] text-[#F7F4EC] no-underline w-fit focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
            >
              <span>RRGI</span>
              <span className="text-[#FF8500]">TECHEXPO</span>
            </Link>

            <p className="m-0 font-sans text-[0.8125rem] leading-[1.5] text-[#A9B4C5] max-w-[30ch]">
              Student innovation, engineering excellence, and ideas shaping tomorrow.
            </p>
          </div>

          {/* COLUMN 02 — Explore (2 compact sub-columns on desktop to avoid tall void) */}
          <nav aria-label="Footer explore navigation" className="flex flex-col gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-[#8D9BB2]">
              Explore
            </h2>
            <ul className="m-0 p-0 list-none grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-0 lg:gap-y-1.5">
              {EXPLORE_LINKS.map((item) => (
                <li
                  key={item.to}
                  className={
                    ['/#projects', '/#gallery', '/#sponsors', '/#team'].includes(item.to)
                      ? 'hidden lg:block'
                      : undefined
                  }
                >
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 03 — Visit & Discover */}
          <nav aria-label="Footer visitor navigation" className="flex flex-col gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-[#8D9BB2]">
              Visit &amp; Discover
            </h2>
            <ul className="m-0 p-0 list-none grid grid-cols-1 gap-y-0 lg:gap-y-1.5">
              {VISIT_LINKS.map((item) => (
                <li key={item.label}>
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 04 — Verified Venue & Primary CTA */}
          <div className="ftr-findus col-span-2 lg:col-span-1 flex flex-col gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-[#8D9BB2]">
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
                  <span className="font-sans text-[0.75rem] text-[#A9B4C5]">
                    Dates · {EVENT.date}
                  </span>
                </div>
              </div>

              <Link
                to="/visit"
                className="group mt-1 inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] bg-[#FF8500] hover:bg-[#E67700] hover:-translate-y-[2px] active:scale-[0.98] active:duration-[90ms] text-[#101B35] px-4 rounded-[2px] font-sans font-semibold text-[0.8125rem] tracking-[0.01em] no-underline w-fit transition-[background-color,transform] duration-[220ms] ease-[var(--ease-entrance)] focus-visible:outline-2 focus-visible:outline-[#F7F4EC] focus-visible:outline-offset-2"
              >
                <span>Plan your visit</span>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform duration-[220ms] ease-[var(--ease-entrance)] group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Circuit-reveal horizontal divider */}
        <div aria-hidden="true" className="ftr-divider-track">
          <span className="ftr-divider-scan" />
        </div>

        {/* BOTTOM LEGAL & ROCKET BACK-TO-TOP STRIP */}
        <div className="pt-4 pb-3 flex items-center justify-between gap-4">
          <p className="m-0 font-sans text-[0.75rem] text-[#A9B4C5]">
            © 2026 RRGI TECHEXPO. All rights reserved.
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
              className="ftr-btt group relative overflow-hidden inline-flex items-center justify-center w-11 h-11 lg:w-9 lg:h-9 rounded-[2px] border border-white/18 bg-transparent text-[#F7F4EC] hover:border-[#FF8500] hover:bg-[#FF8500]/12 hover:text-[#FF8500] active:scale-[0.95] active:duration-[90ms] transition-[border-color,background-color,color,transform] duration-[220ms] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2"
            >
              <span aria-hidden="true" className="ftr-btt-trail" />
              <ArrowUp
                size={15}
                aria-hidden="true"
                className="ftr-btt-arrow relative z-[1] transition-transform duration-[220ms] ease-[var(--ease-entrance)] group-hover:-translate-y-[4px]"
              />
            </button>
          </div>
        </div>
      </Container>

      {/* LIVING 7-DISCIPLINE INNOVATION CIRCUIT */}
      <div className="w-full border-t border-white/8">
        <FooterEngineeringIllustration inView={inView} />
      </div>

      {/* MONUMENTAL EDGE-TO-EDGE RRGI TECHEXPO WORDMARK */}
      <FooterWordmark revealed={revealed} />
    </footer>
  );
}
