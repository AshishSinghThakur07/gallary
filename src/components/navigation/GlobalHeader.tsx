import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Container, InnovathonEmblem } from '@/components';
import {
  DESKTOP_NAV_LINKS,
  SITE_BRAND,
  VISIT_DESTINATION,
} from '@/config/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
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
  const navigate = useNavigate();
  const activeSection = useActiveSection();
  const prefersReducedMotion = useReducedMotion();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClose = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const handleAnchorClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, to: string) => {
      const hashIdx = to.indexOf('#');
      if (hashIdx === -1) return;
      const id = to.slice(hashIdx + 1);
      if (pathname === '/') {
        const target = document.getElementById(id);
        if (target) {
          event.preventDefault();
          window.history.pushState(null, '', `/#${id}`);
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
          return;
        }
      }
      // On supporting routes (/projects, /visit, etc.), navigate smoothly to /#id
      event.preventDefault();
      navigate(to);
    },
    [pathname, navigate, prefersReducedMotion],
  );

  return (
    <>
      <header
        data-surface="ivory"
        className={cn(
          'fixed inset-x-0 top-0 z-[var(--z-header)] w-full bg-ivory border-b',
          'transition-[height,border-color,background-color] duration-300 ease-[var(--ease-editorial)]',
          isScrolled ? 'border-navy/20' : 'border-ivory-rule',
          isScrolled
            ? 'h-[var(--header-height-mobile-scrolled)] lg:h-[var(--header-height-desktop-scrolled)]'
            : 'h-[var(--header-height-mobile)] lg:h-[var(--header-height-desktop)]',
        )}
      >
        <Container className="h-full flex items-center justify-between gap-3 lg:gap-5">
          {/* LEFT — Institutional Brand Identity */}
          <div className="flex items-center min-w-0 shrink-0">
            <Link
              to="/#home"
              onClick={(e) => handleAnchorClick(e, '/#home')}
              className="inline-flex items-center gap-2 sm:gap-2.5 no-underline text-navy group"
            >
              <InnovathonEmblem
                size={22}
                className="transition-transform duration-300 ease-[var(--ease-editorial)] group-hover:scale-[1.06]"
              />
              <span className="font-display font-bold text-[0.875rem] sm:text-[0.9375rem] xl:text-[1rem] tracking-[-0.025em] whitespace-nowrap">
                <span className="sm:hidden">{SITE_BRAND.shortName}</span>
                <span className="hidden sm:inline">{SITE_BRAND.fullName}</span>
              </span>
              <span className="hidden 2xl:inline-block type-label type-tabular text-slate-ink pl-2.5 border-l border-ivory-rule">
                {SITE_BRAND.edition}
              </span>
            </Link>
          </div>

          {/* CENTRE — Seven SPA Section Anchors */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-4 xl:gap-6 min-w-0"
          >
            {DESKTOP_NAV_LINKS.map((item) => {
              const isActive = pathname === '/' && activeSection === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => handleAnchorClick(e, item.to)}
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
          </nav>

          {/* RIGHT — Visit CTA & Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:block lg:hidden">
              <VisitButton to={VISIT_DESTINATION.to} label="Visit" compact />
            </div>
            <div className="hidden lg:block">
              <VisitButton to={VISIT_DESTINATION.to} label="Visit Exhibition" />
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
        className="w-full shrink-0 h-[var(--header-height-mobile)] lg:h-[var(--header-height-desktop)]"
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
