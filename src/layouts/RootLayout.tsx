import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import {
  Container,
  GlobalHeader,
  OrangeAsterisk,
  RouteTransitionProvider,
  SkipLink,
  TextLink,
} from '@/components';
import { DESKTOP_NAV_LINKS, MENU_EDITORIAL_META, VISIT_DESTINATION } from '@/config/navigation';

/**
 * Global application shell for RRGI Exhibition 2026 integrating SkipLink,
 * RouteTransitionProvider, three-part sticky GlobalHeader + FullscreenMenu,
 * main content, and promotional closing Footer.
 */
export function RootLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <RouteTransitionProvider>
      <div
        data-surface="ivory"
        className="min-h-[100svh] flex flex-col bg-ivory text-navy"
      >
        <SkipLink href="#main-content" />

        <GlobalHeader />

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <Outlet />
        </main>

        {/* GRAND EDITORIAL FOOTER (Prompt 17) */}
        <footer
          data-surface="navy"
          className="w-full bg-navy text-ivory border-t border-ivory/15 print:hidden overflow-x-clip"
        >
          <Container className="pt-14 pb-10 md:pt-20 md:pb-12">
            {/* TOP AREA */}
            <div className="editorial-grid items-end gap-y-8 pb-12 border-b border-ivory/15">
              <div className="col-span-4 md:col-span-5 lg:col-span-7 flex flex-col gap-3">
                <div className="inline-flex items-center gap-2.5">
                  <OrangeAsterisk size={15} strokeWidth={2.6} />
                  <span className="type-label text-orange">RRGI Exhibition 2026</span>
                </div>
                <p className="font-display font-semibold text-[clamp(1.5rem,1.1rem+1.6vw,2.5rem)] leading-[1.1] tracking-[-0.025em] max-w-[20ch] text-ivory">
                  Where bold ideas{' '}
                  <span className="type-editorial-italic text-orange font-normal">
                    come alive
                  </span>{' '}
                  on campus.
                </p>
              </div>

              <div className="col-span-4 md:col-span-3 lg:col-span-5 flex lg:justify-end">
                <button
                  type="button"
                  onClick={handleBackToTop}
                  aria-label="Back to top"
                  className="inline-flex items-center gap-2.5 h-11 px-4 rounded-none border border-ivory/30 text-ivory hover:border-orange hover:text-orange transition-colors cursor-pointer bg-transparent type-label"
                >
                  <span>Back to Top</span>
                  <ArrowUp size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* MIDDLE AREA — Columns */}
            <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 border-b border-ivory/15">
              <nav aria-label="Footer explore links" className="lg:col-span-4 flex flex-col gap-4">
                <span className="type-label text-orange">Explore</span>
                <ul className="m-0 p-0 list-none grid grid-cols-2 gap-y-3 gap-x-6">
                  {DESKTOP_NAV_LINKS.map((item) => (
                    <li key={item.id}>
                      <TextLink to={item.to} tone="light" persistentUnderline={false}>
                        {item.label}
                      </TextLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav aria-label="Footer exhibition info" className="lg:col-span-4 flex flex-col gap-4">
                <span className="type-label text-orange">Exhibition Info</span>
                <ul className="m-0 p-0 list-none flex flex-col gap-3">
                  <li>
                    <TextLink to={VISIT_DESTINATION.to} tone="light" persistentUnderline={false}>
                      Plan Your Visit
                    </TextLink>
                  </li>
                  <li>
                    <TextLink to="/programme" tone="light" persistentUnderline={false}>
                      Programme
                    </TextLink>
                  </li>
                  <li>
                    <TextLink to="/#highlights" tone="light" persistentUnderline={false}>
                      Why Attend
                    </TextLink>
                  </li>
                </ul>
              </nav>

              <div className="lg:col-span-4 flex flex-col gap-3">
                <span className="type-label text-orange">Venue &amp; Welcome</span>
                <span className="font-display font-semibold text-[1.125rem] text-ivory">
                  {MENU_EDITORIAL_META.details[1].value}
                </span>
                <p className="text-[0.875rem] text-ivory/70 leading-relaxed max-w-xs">
                  {MENU_EDITORIAL_META.hostNote} Dates announcing soon — watch
                  campus updates for the official reveal.
                </p>
              </div>
            </div>

            {/* OVERSIZED CLOSING WORDMARK */}
            <div className="py-10 md:py-14 border-b border-ivory/15">
              <p
                aria-hidden="true"
                className="m-0 font-display font-bold uppercase text-ivory tracking-[-0.045em] leading-[0.88] text-[clamp(2.35rem,0.9rem+6.8vw,8.75rem)] break-words"
              >
                RRGI{' '}
                <span className="text-orange">Exhibition</span>{' '}
                <span className="type-outline-light">2026</span>
              </p>
            </div>

            {/* BOTTOM COPYRIGHT / CREDIT */}
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 type-label text-ivory/65">
              <span>© RRGI Exhibition 2026 — All Rights Reserved</span>
              <span>Annual Campus Showcase · Main Campus Atrium</span>
            </div>
          </Container>
        </footer>
      </div>
    </RouteTransitionProvider>
  );
}
