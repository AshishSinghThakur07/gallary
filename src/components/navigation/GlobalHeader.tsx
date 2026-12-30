import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, InnovathonEmblem } from '@/components';
import {
  DESKTOP_NAV_LINKS,
  SITE_BRAND,
  VISIT_DESTINATION,
} from '@/config/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';
import { cn } from '@/lib/cn';
import { FullscreenMenu } from './FullscreenMenu';
import { MenuTrigger } from './MenuTrigger';
import { ScrollProgressBar } from './ScrollProgressBar';
import { VisitButton } from './VisitButton';

/**
 * Minimal Swiss editorial global header for the seven-section SPA.
 * Uses smooth anchor navigation with active-section tracking on `/` and
 * seamlessly routes back to `/#<section>` from supporting detail pages.
 */
export function GlobalHeader() {
  const { pathname } = useLocation();
  const activeSection = useActiveSection();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const y = window.scrollY;
      // Hysteresis band (20px..44px) prevents sticky-height oscillation
      setIsScrolled((prev) => (prev ? y > 20 : y > 44));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClose = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  return (
    <>
      <header
        data-surface="ivory"
        className={cn(
          'fixed inset-x-0 top-0 z-[var(--z-header)] w-full bg-ivory border-b pt-[env(safe-area-inset-top)]',
          'transition-[height,border-color,background-color] duration-300 ease-[var(--ease-editorial)]',
          isScrolled ? 'border-navy/20' : 'border-ivory-rule',
          isScrolled
            ? 'h-[calc(var(--header-height-mobile-scrolled)+env(safe-area-inset-top))] lg:h-[var(--header-height-desktop-scrolled)]'
            : 'h-[calc(var(--header-height-mobile)+env(safe-area-inset-top))] lg:h-[var(--header-height-desktop)]',
        )}
      >
        <Container className="h-full flex items-center justify-between gap-2 sm:gap-4 pl-[max(var(--grid-margin),env(safe-area-inset-left))] pr-[max(var(--grid-margin),env(safe-area-inset-right))] lg:px-[var(--grid-margin)]">
          {/* LEFT — Institutional Brand Identity */}
          <div className="flex items-center min-w-0 shrink-0">
            <Link
              to="/#home"
              className="inline-flex items-center min-h-[44px] lg:min-h-0 gap-2 sm:gap-2.5 no-underline text-navy group"
            >
              <InnovathonEmblem
                size={22}
                className="transition-transform duration-300 ease-[var(--ease-editorial)] group-hover:scale-[1.06]"
              />
              <span className="font-display font-bold text-[0.875rem] sm:text-[0.9375rem] xl:text-[1rem] tracking-[-0.025em] whitespace-nowrap">
                <span className="hidden min-[22rem]:inline sm:hidden">{SITE_BRAND.shortName}</span>
                <span className="min-[22rem]:hidden">RRGI</span>
                <span className="hidden sm:inline">{SITE_BRAND.fullName}</span>
              </span>
              <span className="hidden min-[106rem]:inline-block type-label type-tabular text-slate-ink pl-2.5 border-l border-ivory-rule">
                {SITE_BRAND.edition}
              </span>
            </Link>
          </div>

          {/* CENTRE — Seven SPA Section Anchors */}
          <nav
            aria-label="Primary navigation"
            className="hidden min-[69rem]:flex items-center justify-center gap-3.5 xl:gap-[1.125rem]"
          >
            {DESKTOP_NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'nav-link-underline type-nav no-underline py-1 whitespace-nowrap',
                    'transition-colors duration-200 ease-[var(--ease-standard)]',
                    isActive
                      ? 'text-navy font-semibold border-b-2 border-orange'
                      : 'text-slate-ink hover:text-navy font-medium border-b-2 border-transparent',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <span aria-hidden="true" className="hidden min-[82rem]:block h-4 w-px bg-navy/18" />
            {[
              { id: 'sponsors', label: 'Sponsors', to: '/#sponsors' },
              { id: 'team', label: 'Team', to: '/#team' },
              { id: 'legacy', label: 'Inaugural Impact', to: '/inaugural-impact' },
            ].map((extra) => {
              const isActive =
                extra.id === 'legacy'
                  ? pathname.replace(/\/$/, '') === '/inaugural-impact'
                  : activeSection === extra.id;
              return (
                <Link
                  key={extra.id}
                  to={extra.to}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'hidden min-[82rem]:inline-block nav-link-underline type-nav no-underline py-1 whitespace-nowrap',
                    'transition-colors duration-200 ease-[var(--ease-standard)]',
                    isActive
                      ? 'text-navy font-semibold border-b-2 border-orange'
                      : 'text-slate-ink hover:text-navy font-medium border-b-2 border-transparent',
                  )}
                >
                  {extra.label}
                </Link>
              );
            })}
          </nav>

          {/* RIGHT — Visit CTA & Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="min-[69rem]:hidden">
              <VisitButton to={VISIT_DESTINATION.to} active={pathname.replace(/\/$/, '') === '/visit'} label="Visit" compact />
            </div>
            <div className="hidden min-[69rem]:block">
              <VisitButton to={VISIT_DESTINATION.to} active={pathname.replace(/\/$/, '') === '/visit'} label="Visit Exhibition" />
            </div>
            <MenuTrigger
              ref={triggerRef}
              isOpen={isMenuOpen}
              tone="dark"
              onClick={handleToggle}
            />
          </div>
        </Container>

        <ScrollProgressBar />
      </header>

      {/* Constant layout spacer prevents CLS when sticky header shrinks on scroll */}
      <div
        aria-hidden="true"
        className="w-full shrink-0 h-[calc(var(--header-height-mobile)+env(safe-area-inset-top))] lg:h-[var(--header-height-desktop)]"
      />

      <FullscreenMenu
        isOpen={isMenuOpen}
        onClose={handleClose}
        triggerRef={triggerRef}
        activeSection={activeSection}
      />
    </>
  );
}
