import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import {
  GlobalHeader,
  RouteTransitionProvider,
  SkipLink,
} from '@/components';
import { Footer } from '@/components/footer/Footer';

/**
 * Global application shell for the seven-section RRGI Exhibition 2026 SPA.
 * Features a perforated ticket-edge entrance into the Grand Deep Navy Footer
 * with oversized exhibition wordmark, all seven anchors, and utility routes.
 */
export function RootLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        const timer = window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
        return () => window.cancelAnimationFrame(timer);
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  const isHomepage = pathname === '/';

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

        {/* GR-03 Compact Institutional Footer */}
        <Footer isHomepage={isHomepage} />
      </div>
    </RouteTransitionProvider>
  );
}
