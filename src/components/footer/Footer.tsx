import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, MapPin } from 'lucide-react';
import { BrandWordmark, InnovathonEmblem } from '@/components/brand';
import { Container } from '@/components/layout';
import { TriFoldMapIcon } from '@/components/material-cta/MaterialCtaIcons';
import { MORE_LINKS, SECTION_LINKS } from '@/config/navigation';
import { EVENT, SOCIAL_LINKS, type SocialPlatform } from '@/config/event';
import { ACCESS } from '@/config/visit';
import { FooterWordmark } from './FooterWordmark';
import { MobileFooterCircuit } from './MobileFooterCircuit';
import './footer.css';

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );
  }
}

function FooterNavLink({ label, to }: { label: string; to: string }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1.5 font-sans text-[0.9375rem] md:text-[0.9rem] font-medium leading-[1.35] text-navy/75 hover:text-[#2563EB] active:text-[#2563EB] transition-[color,transform] duration-[180ms] ease-[var(--ease-entrance)] hover:translate-x-[3px] no-underline min-h-[44px] lg:min-h-[30px] py-0.5 focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 rounded-[2px]"
    >
      {label}
    </Link>
  );
}

/**
 * Institutional Editorial Footer for RRGI TECHEXPO.
 * - Clean white 4-column architectural grid (zero floating pills, balanced 4/4 link rhythm)
 * - Mobile-only 7-discipline connected engineering circuit on navy
 * - Crisp white colophon utility row + monumental Syne brand wordmark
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
      data-surface="white"
      data-footer-revealed={revealed ? 'true' : 'false'}
      className="relative w-full bg-white text-navy border-t border-ivory-rule print:hidden overflow-x-clip min-w-0"
    >
      {/* 1. CLEAN ARCHITECTURAL GRID (Brand + Explore 4 + Discover 4 + Venue Card) */}
      <Container className="relative z-[1] max-md:px-[clamp(18px,5vw,22px)] py-9 sm:py-12 lg:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-[1.55fr_0.95fr_0.95fr_1.2fr] gap-y-8 gap-x-6 lg:gap-x-10 items-start">
          {/* COLUMN 01 — Brand Identity */}
          <div className="col-span-2 lg:col-span-1 flex flex-col gap-3 min-w-0">
            <Link
              to="/#home"
              className="inline-flex items-center gap-2.5 min-h-[44px] lg:min-h-0 font-brand font-extrabold text-[1.125rem] sm:text-[1.25rem] leading-none tracking-[-0.025em] no-underline w-fit focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 rounded-[4px]"
            >
              <InnovathonEmblem size={26} className="size-[26px] shrink-0" />
              <BrandWordmark />
            </Link>
            <p className="m-0 font-sans text-[0.875rem] leading-[1.55] text-slate-ink max-w-[30ch]">
              Student engineering showcase across seven disciplines.
            </p>
            <span className="font-orbitron text-[0.75rem] font-bold tracking-[0.22em] text-navy/65">
              2026
            </span>

            {/* Official social handles (auto-upgrades to live links when URLs are added in src/config/event.ts) */}
            <div className="pt-2 flex flex-col gap-2" aria-label="Official social media accounts">
              <div className="flex items-center gap-2.5 flex-wrap">
                {SOCIAL_LINKS.map((item) => {
                  const chipClass =
                    'inline-flex items-center justify-center w-10 h-10 lg:w-9 lg:h-9 rounded-[var(--radius-sm)] border border-white/80 bg-[#FAF8F4] shadow-[var(--neo-white-raised)] transition-[box-shadow,color,transform] duration-[200ms] shrink-0';
                  return item.url ? (
                    <a
                      key={item.platform}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={
                        item.handle
                          ? `${EVENT.name} on ${item.label} (${item.handle})`
                          : `${EVENT.name} on ${item.label}`
                      }
                      title={item.handle ? `${item.label} · ${item.handle}` : item.label}
                      className={`${chipClass} text-navy hover:text-[#2563EB] active:scale-[0.95] active:shadow-[var(--neo-ivory-inset)] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2`}
                    >
                      <SocialIcon platform={item.platform} />
                    </a>
                  ) : (
                    <span
                      key={item.platform}
                      role="img"
                      aria-label={`${item.label} handle coming soon`}
                      title={`${item.label} · Coming soon`}
                      className={`${chipClass} text-navy/45 cursor-default`}
                    >
                      <SocialIcon platform={item.platform} />
                    </span>
                  );
                })}
              </div>
              {SOCIAL_LINKS.every((s) => !s.url) && (
                <p className="m-0 font-sans text-[0.75rem] text-slate-ink">
                  Social handles announcing soon.
                </p>
              )}
            </div>
          </div>

          {/* COLUMN 02 — Explore (4 balanced rows) */}
          <nav aria-label="Footer explore navigation" className="flex flex-col gap-2">
            <h2 className="m-0 font-mono font-bold uppercase text-[0.6875rem] tracking-[0.14em] text-[#2563EB]">
              Explore
            </h2>
            <ul className="m-0 p-0 list-none flex flex-col gap-0 lg:gap-1">
              {SECTION_LINKS.map((item) => (
                <li key={item.id}>
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 03 — Discover (4 balanced rows) */}
          <nav aria-label="Footer visitor navigation" className="flex flex-col gap-2">
            <h2 className="m-0 font-mono font-bold uppercase text-[0.6875rem] tracking-[0.14em] text-[#F97316]">
              Discover
            </h2>
            <ul className="m-0 p-0 list-none flex flex-col gap-0 lg:gap-1">
              {MORE_LINKS.map((item) => (
                <li key={item.label}>
                  <FooterNavLink label={item.label} to={item.to} />
                </li>
              ))}
            </ul>
          </nav>

          {/* COLUMN 04 — Venue & Schedule Card */}
          <div className="col-span-2 lg:col-span-1 rounded-[var(--radius-md)] sm:rounded-[12px] bg-[#FAF8F4] border border-white/80 shadow-[var(--neo-white-raised)] p-4 sm:p-5 flex flex-col gap-3">
            <h2 className="m-0 font-mono font-bold uppercase text-[0.6875rem] tracking-[0.14em] text-navy/65">
              Venue &amp; Dates
            </h2>
            <div className="flex items-start gap-2.5">
              <MapPin
                size={17}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#F97316]"
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-display font-bold text-[0.9375rem] text-navy leading-snug break-words">
                  {EVENT.venue}
                </span>
                {ACCESS.directions && (
                  <span className="font-sans text-[0.8125rem] leading-snug text-slate-ink break-words">
                    {ACCESS.directions}
                  </span>
                )}
                {ACCESS.helpDesk && (
                  <span className="font-sans text-[0.8125rem] text-slate-ink">
                    {ACCESS.helpDesk}
                  </span>
                )}
                <span className="font-sans text-[0.8125rem] text-slate-ink">
                  {EVENT.date}
                </span>
              </div>
            </div>
            {ACCESS.mapUrl && (
              <a
                href={ACCESS.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mcta-chip mcta-chip--compact w-fit"
              >
                <TriFoldMapIcon />
                <span>Open campus map</span>
                <ArrowUpRight size={14} className="mcta-arrow" aria-hidden />
              </a>
            )}
            {email && (
              <a
                className="mt-1 inline-flex items-center min-h-[44px] lg:min-h-0 text-[0.8125rem] font-semibold text-[#2563EB] hover:underline w-fit break-words"
                href={'mailto:' + email}
              >
                {email}
              </a>
            )}
          </div>
        </div>
      </Container>

      {/* 2. MOBILE-ONLY SEVEN-DISCIPLINE CONNECTED CIRCUIT */}
      <MobileFooterCircuit inView={inView} />

      {/* 3. UTILITY ROW (COPYRIGHT + PHRASE + BACK TO TOP) & MONUMENTAL COLOPHON */}
      <div className="w-full bg-white text-navy border-t border-ivory-rule">
        <Container className="max-md:px-[clamp(18px,5vw,22px)] py-3.5 border-b border-ivory-rule grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-x-4 gap-y-2">
          <p className="m-0 font-sans text-[0.75rem] font-medium text-slate-ink">
            © 2026 RRGI TECHEXPO
          </p>

          <p className="m-0 col-span-2 md:col-span-1 order-3 md:order-2 md:justify-self-center font-display font-semibold text-[0.875rem] sm:text-[0.9375rem] leading-snug tracking-[-0.02em] text-navy text-left md:text-center">
            Built by <span className="text-[#2563EB]">Students</span>. Engineered for Tomorrow.
          </p>

          <span className="order-2 md:order-3 justify-self-end ftr-btt-well">
            <button
              type="button"
              data-launching={launching ? 'true' : 'false'}
              onClick={handleBackToTop}
              aria-label="Back to top"
              title="Back to top"
              className="ftr-btt ftr-btt-cap group relative overflow-hidden inline-flex items-center justify-center w-10 h-10 lg:w-9 lg:h-9 rounded-[7px] text-navy hover:text-[#2563EB] active:duration-[90ms] transition-[box-shadow,color,transform] duration-[180ms] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
            >
              <span aria-hidden="true" className="ftr-btt-trail" />
              <ArrowUp
                size={16}
                strokeWidth={2.2}
                aria-hidden="true"
                className="ftr-btt-arrow relative z-[1] transition-transform duration-[200ms] ease-[var(--ease-entrance)] group-hover:-translate-y-[3px]"
              />
            </button>
          </span>
        </Container>

        <FooterWordmark revealed={revealed} />
      </div>
    </footer>
  );
}
