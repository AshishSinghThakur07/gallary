import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, MapPin } from 'lucide-react';
import { Container, PaperEdge } from '@/components';
import { EVENT } from '@/config/event';
import { ACCESS } from '@/config/visit';
import { FooterEngineeringIllustration } from './FooterEngineeringIllustration';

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
      className="group inline-flex items-center gap-1.5 font-sans text-[0.8125rem] lg:text-[0.875rem] font-normal leading-[1.35] text-[#CBD5E1] hover:text-[#F7F4EC] transition-all duration-200 ease-out hover:translate-x-[3px] no-underline min-h-10 lg:min-h-0 py-0.5 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
    >
      <span
        aria-hidden="true"
        className="w-0 h-[1.5px] bg-[#FF8500] transition-all duration-200 group-hover:w-2 group-focus-visible:w-2 shrink-0"
      />
      <span>{label}</span>
    </Link>
  );
}

/**
 * Sleek Institutional Footer for RRGI TECHEXPO.
 * Compact top navigation grid, seamless full-width 7-discipline blueprint strip,
 * and a monumental edge-to-edge RRGI TECHEXPO wordmark spanning the full page.
 */
export function Footer({ isHomepage }: FooterProps) {
  const email =
    ACCESS.contactEmail ??
    (EVENT.contact && /^[^\s@]+@[^\s@]+$/.test(EVENT.contact)
      ? EVENT.contact
      : undefined);

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer
      data-surface="navy"
      className="relative w-full text-[#F7F4EC] print:hidden overflow-x-clip"
      style={{
        background: 'linear-gradient(180deg, #0E1729 0%, #111D35 100%)',
      }}
    >
      <PaperEdge
        variant="perforated"
        fill="#0E1729"
        backFill={isHomepage ? 'var(--palette-ivory)' : 'var(--palette-ivory)'}
        position="top"
      />

      <Container className="relative z-[1] pt-8 pb-4 sm:pt-10 sm:pb-5">
        {/* COMPACT FOUR-COLUMN TOP GRID (Explore splits into 2 tight sub-columns on lg) */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.25fr_1.35fr_0.95fr_1.05fr] gap-y-6 gap-x-6 lg:gap-x-10 pb-6 border-b border-white/10">
          {/* COLUMN 01 — Identity */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-2 min-w-0">
            <Link
              to="/#home"
              className="inline-flex items-baseline gap-1.5 font-display font-bold text-[1.25rem] sm:text-[1.375rem] leading-none tracking-[-0.025em] text-[#F7F4EC] no-underline w-fit focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
            >
              <span>RRGI</span>
              <span className="text-[#FF8500]">TECHEXPO</span>
            </Link>

            <p className="m-0 font-sans text-[0.8125rem] leading-[1.5] text-[#9BA8BE] max-w-[30ch]">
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
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-2.5">
            <h2 className="m-0 font-mono font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-[#8D9BB2]">
              Find Us
            </h2>
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-2 text-[#E0E5EE]">
                <MapPin
                  size={15}
                  aria-hidden="true"
                  className="mt-0.5 text-[#FF8500] shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans font-medium text-[0.875rem] text-[#F7F4EC] leading-snug">
                    {EVENT.venue}
                  </span>
                  {ACCESS.helpDesk && (
                    <span className="text-[0.8125rem] text-ivory/75">{ACCESS.helpDesk}</span>
                  )}
                  <span className="font-sans text-[0.75rem] text-[#9BA8BE]">
                    Dates · {EVENT.date}
                  </span>
                </div>
              </div>

              <Link
                to="/visit"
                className="group mt-1 inline-flex items-center gap-2 min-h-10 sm:min-h-[38px] bg-[#FF8500] hover:bg-[#E67700] text-[#101B35] px-4 rounded-[2px] font-sans font-semibold text-[0.8125rem] tracking-[0.01em] no-underline w-fit transition-colors focus-visible:outline-2 focus-visible:outline-[#F7F4EC] focus-visible:outline-offset-2"
              >
                <span>Plan your visit</span>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* BOTTOM LEGAL & BACK-TO-TOP STRIP */}
        <div className="pt-4 pb-3 flex items-center justify-between gap-4">
          <p className="m-0 font-sans text-[0.75rem] text-[#8D9BB2]">
            © 2026 RRGI TECHEXPO. All rights reserved.
          </p>

          <div className="flex items-center gap-3 shrink-0">
            {email && (
              <a
                className="inline-flex items-center min-h-10 text-[#CBD5E1] hover:text-[#F7F4EC] underline text-[0.8125rem] shrink-0"
                href={'mailto:' + email}
              >
                Contact
              </a>
            )}

            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              title="Back to top"
              className="group inline-flex items-center justify-center w-9 h-9 rounded-[2px] border border-white/18 bg-transparent text-[#F7F4EC] hover:border-[#FF8500] hover:bg-[#FF8500]/12 hover:text-[#FF8500] transition-colors duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2"
            >
              <ArrowUp
                size={15}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-y-[2px]"
              />
            </button>
          </div>
        </div>
      </Container>

      {/* FULL-WIDTH SEAMLESS 7-DISCIPLINE ENGINEERING STRIP */}
      <div className="w-full border-t border-white/8">
        <FooterEngineeringIllustration />
      </div>

      {/* FULL-PAGE EDGE-TO-EDGE RRGI TECHEXPO WORDMARK */}
      <div aria-hidden="true" className="w-full px-3 sm:px-5 lg:px-6 pt-3 pb-3 sm:pb-4 overflow-hidden">
        <svg
          viewBox="0 0 1200 122"
          className="w-full h-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <text
            x="600"
            y="102"
            textAnchor="middle"
            textLength="1188"
            lengthAdjust="spacing"
            fontFamily="var(--font-display, sans-serif)"
            fontWeight="800"
            fontSize="124"
            letterSpacing="-2"
          >
            <tspan fill="#F7F4EC">RRGI </tspan>
            <tspan fill="#FF8500">TECHEXPO</tspan>
          </text>
        </svg>
      </div>
    </footer>
  );
}
