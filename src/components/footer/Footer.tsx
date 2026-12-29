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
  { label: 'Engineering Disciplines', to: '/#exhibition' },
  { label: 'Projects', to: '/#projects' },
  { label: 'Sponsors & Partners', to: '/#sponsors' },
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
      className="group inline-flex items-center gap-1.5 font-sans text-[0.875rem] lg:text-[0.9375rem] font-normal leading-[1.45] text-[#E0E5EE] hover:text-[#F7F4EC] transition-all duration-200 ease-out hover:translate-x-[3px] no-underline min-h-11 lg:min-h-0 py-0.5 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
    >
      <span
        aria-hidden="true"
        className="w-0 h-[1.5px] bg-[#FF8500] transition-all duration-200 group-hover:w-2.5 group-focus-visible:w-2.5 shrink-0"
      />
      <span>{label}</span>
    </Link>
  );
}

/**
 * Compact Institutional Footer for RRGI TECHEXPO.
 * Features the official RRGI TECHEXPO heading with the compact 7-discipline
 * engineering strip anchored cleanly on the right side directly beneath it.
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
        background: 'linear-gradient(180deg, #101A2D 0%, #142139 100%)',
      }}
    >
      <PaperEdge
        variant="perforated"
        fill="#101A2D"
        backFill={isHomepage ? 'var(--palette-ivory)' : 'var(--palette-ivory)'}
        position="top"
      />

      <Container className="relative z-[1] pt-9 pb-6 sm:pt-11 sm:pb-7">
        {/* MAIN FOUR-COLUMN DESKTOP GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.5fr_0.85fr_0.95fr_1.1fr] gap-y-6 gap-x-4 lg:gap-x-10 pb-8 border-b border-white/12">
          {/* COLUMN 01 — Identity */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-3 min-w-0">
            <Link
              to="/#home"
              className="inline-flex items-baseline gap-2 font-display font-bold text-[1.625rem] sm:text-[1.75rem] lg:text-[1.875rem] leading-[1.08] tracking-[-0.025em] text-[#F7F4EC] no-underline w-fit focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 rounded-[2px]"
            >
              <span>RRGI</span>
              <span className="text-[#FF8500]">TECHEXPO</span>
            </Link>

            <p className="m-0 font-sans text-[0.875rem] leading-[1.55] text-[#AAB5C8] max-w-[34ch]">
              A celebration of student innovation, engineering excellence and ideas
              shaping tomorrow.
            </p>
          </div>

          {/* COLUMN 02 — Explore */}
          <nav aria-label="Footer explore navigation" className="flex flex-col gap-4">
            <h2 className="m-0 font-sans font-semibold text-[0.9375rem] tracking-[0.01em] text-[#F7F4EC]">
              Explore
            </h2>
            <ul className="m-0 p-0 list-none grid grid-cols-1 gap-0 lg:gap-2.5">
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
          <nav aria-label="Footer visitor navigation" className="flex flex-col gap-4">
            <h2 className="m-0 font-sans font-semibold text-[0.9375rem] tracking-[0.01em] text-[#F7F4EC]">
              Visit &amp; Discover
            </h2>
            <ul className="m-0 p-0 list-none grid grid-cols-1 gap-0 lg:gap-2.5">
              {VISIT_LINKS.map((item) => (
                <li key={item.label}>
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 04 — Verified Venue & Visitor Information */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-4">
            <h2 className="m-0 font-sans font-semibold text-[0.9375rem] tracking-[0.01em] text-[#F7F4EC]">
              Find Us
            </h2>
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start gap-2.5 text-[#E0E5EE]">
                <MapPin
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 text-[#FF8500] shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans font-medium text-[0.875rem] lg:text-[0.9375rem] text-[#F7F4EC]">
                    {EVENT.venue}
                  </span>
                  {ACCESS.helpDesk && (
                    <span className="text-sm text-ivory/80">{ACCESS.helpDesk}</span>
                  )}
                </div>
              </div>

              <p className="m-0 font-sans text-[0.875rem] text-[#AAB5C8] leading-[1.5] pl-[26px]">
                Dates · {EVENT.date}
              </p>

              <Link
                to="/visit"
                className="group inline-flex items-center gap-2 min-h-11 bg-orange text-navy px-4 font-semibold no-underline w-fit"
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

        {/* RRGI TECHEXPO HEADING + COMPACT RIGHT-ALIGNED ENGINEERING ELEMENT */}
        <div className="pt-6 pb-5 flex flex-col gap-3">
          <p
            aria-hidden="true"
            className="m-0 text-right font-display font-bold leading-none tracking-[-.045em] text-ivory text-[clamp(1.75rem,5.4vw,4.5rem)]"
          >
            RRGI TECHEXPO<span className="text-orange">.</span>
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <p className="m-0 font-sans text-[0.75rem] sm:text-[0.8125rem] text-[#AAB5C8]">
              © 2026 RRGI TECHEXPO. All rights reserved.
            </p>

            <div className="flex items-center gap-3 self-end sm:self-auto w-full sm:w-auto justify-end">
              <FooterEngineeringIllustration />

              {email && (
                <a
                  className="inline-flex items-center min-h-11 text-ivory underline shrink-0 text-sm"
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
                className="group inline-flex items-center justify-center w-11 h-11 rounded-[2px] border border-white/20 bg-transparent text-[#F7F4EC] hover:border-[#FF8500] hover:bg-[#FF8500]/12 hover:text-[#FF8500] transition-colors duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2"
              >
                <ArrowUp
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-y-[3px]"
                />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
