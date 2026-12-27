import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container, InnovathonEmblem } from '@/components';
import {
  DESKTOP_NAV_LINKS,
  SITE_BRAND,
  VISIT_DESTINATION,
} from '@/config/navigation';
import { cn } from '@/lib/cn';
import { FullscreenMenu } from './FullscreenMenu';
import { MenuTrigger } from './MenuTrigger';
import { ScrollProgressBar } from './ScrollProgressBar';
import { VisitButton } from './VisitButton';

/**
 * Three-part Swiss editorial global header:
 * Left: Exhibition brand mark, wordmark & optional edition badge.
 * Centre: Manrope primary navigation links (lg+).
 * Right: Magnetic Visit Exhibition CTA + minimalist Menu trigger.
 *
 * Uses a fixed opaque bar + constant flow spacer so height transitions on scroll
 * cause zero document layout shift (0.00px CLS).
 */
export function GlobalHeader() {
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
        <Container className="h-full flex items-center justify-between gap-3 lg:gap-6">
          {/* LEFT — Brand Identity */}
          <div className="flex items-center min-w-0 shrink-0">
            <NavLink
              to="/"
              end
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
              <span className="hidden xl:inline-block type-label type-tabular text-slate-ink pl-2.5 border-l border-ivory-rule">
                {SITE_BRAND.edition}
              </span>
            </NavLink>
          </div>

          {/* CENTRE — Desktop Primary Links (Manrope 14-15px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-5 xl:gap-8 min-w-0"
          >
            {DESKTOP_NAV_LINKS.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'group nav-link-underline type-nav no-underline py-1 whitespace-nowrap',
                    'transition-colors duration-200 ease-[var(--ease-standard)]',
                    isActive
                      ? 'text-navy font-semibold'
                      : 'text-slate-ink hover:text-navy font-medium',
                  )
                }
              >
                <span>{item.label}</span>
                <ArrowUpRight
                  size={12}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="hidden xl:inline-block opacity-0 -translate-x-1 transition-[opacity,transform] duration-200 ease-[var(--ease-editorial)] group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
                />
              </NavLink>
            ))}
          </nav>

          {/* RIGHT — Visit Exhibition CTA & Menu Trigger */}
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
      />
    </>
  );
}
