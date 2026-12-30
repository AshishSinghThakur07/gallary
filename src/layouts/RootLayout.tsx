import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { PageLoadBoundary } from '@/components/utility/PageLoadBoundary';
import { usePageMetadata } from '@/hooks/usePageMetadata';
import { useUniformHeadingReveals } from '@/hooks/useUniformHeadingReveals';
import { GlobalHeader } from '@/components/navigation/GlobalHeader';
import { RouteTransitionProvider } from '@/components/motion/RouteTransitionProvider';
import { SkipLink } from '@/components/utility/SkipLink';
import { Footer } from '@/components/footer/Footer';

export function RootLayout() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const anchorKey = hash ? key : null;
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);
  usePageMetadata(pathname);
  useUniformHeadingReveals(pathname);

  useLayoutEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: changed || navigationType === 'POP' ? 'instant' : 'auto' });
    } else if (navigationType !== 'POP' && changed) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (!changed) return;
    main.current?.focus({ preventScroll: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Keep the incoming route readable throughout. Let React retain the old route while loading.
    const animation = main.current?.animate(
      [{ opacity: .78 }, { opacity: 1 }],
      { duration: 400, easing: 'cubic-bezier(.16, 1, .3, 1)' },
    );
    return () => animation?.cancel();
  }, [pathname, hash, anchorKey, navigationType]);

  return (
    <RouteTransitionProvider>
      <div data-surface="ivory" className="min-h-[100svh] flex flex-col bg-ivory text-navy">
        <SkipLink />
        <GlobalHeader />
        <main ref={main} id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <PageLoadBoundary key={pathname}><Outlet /></PageLoadBoundary>
        </main>
        <Footer />
      </div>
    </RouteTransitionProvider>
  );
}
