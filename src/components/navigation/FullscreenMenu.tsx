import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { RotateCcw } from 'lucide-react';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import {
  AbstractGeometricPattern,
  Container,
  DirectionalArrow,
  InnovathonEmblem,
} from '@/components';
import {
  FULLSCREEN_MENU_LINKS,
  MENU_EDITORIAL_META,
  SITE_BRAND,
  UTILITY_NAV_LINKS,
} from '@/config/navigation';
import type { HomepageSectionId } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { MenuTrigger } from './MenuTrigger';
import { VisitButton } from './VisitButton';

export interface FullscreenMenuProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  activeSection?: HomepageSectionId | null;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Fullscreen asymmetric editorial navigation overlay powered by GSAP timelines.
 * Features masked oversized Space Grotesk links, Fraunces italic statement,
 * keyboard focus trapping, safe-area scroll handling, and race-safe rapid toggling.
 */
export function FullscreenMenu({
  isOpen,
  onClose,
  triggerRef,
  activeSection = null,
}: FullscreenMenuProps) {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const dialogId = useId();

  const { replayEntrance } = useRouteTransition();
  const replayPending = useRef(false);
  const [isRendered, setIsRendered] = useState(isOpen);
  if (isOpen && !isRendered) {
    setIsRendered(true);
  }

  const overlayRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const wasOpenRef = useRef(false);
  const prevPathnameRef = useRef(location.pathname);

  // Close automatically on browser back/forward or route changes
  useEffect(() => {
    if (prevPathnameRef.current !== location.pathname) {
      prevPathnameRef.current = location.pathname;
      if (isOpen) {
        onClose();
      }
    }
  }, [location.pathname, isOpen, onClose]);

  // Manage body scroll lock safely across rapid open/close & unmount
  useEffect(() => {
    if (!isRendered) return;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [isRendered]);

  // Wait for the menu to release focus and scroll lock before starting the intro.
  useEffect(() => {
    if (isRendered || !replayPending.current) return;
    if (location.pathname !== '/' || location.hash || location.search) {
      navigate('/');
      return;
    }
    replayPending.current = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    replayEntrance();
  }, [isRendered, location, navigate, replayEntrance]);

  // Orchestrate GSAP opening & closing sequence cleanly
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!isRendered || !overlay) return;

    timelineRef.current?.kill();
    let fallbackTimer: number | undefined;

    const ctx = gsap.context(() => {
      const linkRows = overlay.querySelectorAll<HTMLElement>('[data-menu-row]');
      const dividers = overlay.querySelectorAll<HTMLElement>('[data-menu-divider]');
      const secondaryItems = overlay.querySelectorAll<HTMLElement>('[data-menu-secondary]');
      const artwork = overlay.querySelector<HTMLElement>('[data-menu-artwork]');
      const headerBar = overlay.querySelector<HTMLElement>('[data-menu-header]');

      if (prefersReducedMotion) {
        if (isOpen) {
          gsap.set(overlay, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
          gsap.set([headerBar, linkRows, secondaryItems, artwork], {
            clearProps: 'transform,opacity',
          });
          gsap.set(dividers, { scaleX: 1 });
        } else {
          window.requestAnimationFrame(() => setIsRendered(false));
        }
        return;
      }

      if (isOpen) {
        // Animate per row (6 rows x 40ms stagger -> all links readable in <420ms)
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo(
          overlay,
          { clipPath: 'inset(0% 0% 100% 0%)', opacity: 1 },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.36, ease: 'power3.inOut' },
        )
          .fromTo(
            headerBar,
            { opacity: 0, y: -8 },
            { opacity: 1, y: 0, duration: 0.22 },
            0.08,
          )
          .fromTo(
            linkRows,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.28, stagger: 0.04, clearProps: 'transform,opacity' },
            0.1,
          )
          .fromTo(
            dividers,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.28, stagger: 0.03 },
            0.14,
          )
          .fromTo(
            secondaryItems,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.28, stagger: 0.04, clearProps: 'transform,opacity' },
            0.2,
          )
          .fromTo(
            artwork,
            { opacity: 0, scale: 0.94, rotate: -4 },
            { opacity: 1, scale: 1, rotate: 0, duration: 0.38, ease: 'power3.out' },
            0.22,
          );
        timelineRef.current = tl;
      } else {
        let closed = false;
        const finishClose = () => {
          if (closed) return;
          closed = true;
          setIsRendered(false);
        };
        fallbackTimer = window.setTimeout(finishClose, 380);
        const tl = gsap.timeline({
          onComplete: () => {
            if (fallbackTimer !== undefined) {
              window.clearTimeout(fallbackTimer);
              fallbackTimer = undefined;
            }
            finishClose();
          },
        });
        tl.to(secondaryItems, {
          opacity: 0,
          y: -6,
          duration: 0.12,
          stagger: 0.01,
          ease: 'power2.in',
        })
          .to(
            linkRows,
            {
              y: -8,
              opacity: 0,
              duration: 0.14,
              stagger: 0.012,
              ease: 'power2.in',
            },
            0,
          )
          .to(
            overlay,
            {
              clipPath: 'inset(0% 0% 100% 0%)',
              duration: 0.24,
              ease: 'power3.inOut',
            },
            0.05,
          );
        timelineRef.current = tl;
      }
    }, overlay);

    return () => {
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, [isOpen, isRendered, prefersReducedMotion]);

  // Focus management: focus Close trigger on open, restore to header trigger on close
  useEffect(() => {
    if (isOpen && isRendered) {
      wasOpenRef.current = true;
      const frame = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
    }

    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen, isRendered, triggerRef]);

  // Keyboard Escape close + Tab focus trap
  useEffect(() => {
    if (!isOpen || !isRendered) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !overlayRef.current) return;

      const focusables = Array.from(
        overlayRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !overlayRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !overlayRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRendered, onClose]);

  if (!isRendered) return null;

  return (
    <div
      ref={overlayRef}
      id={dialogId}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen || undefined}
      aria-label="Exhibition navigation menu"
      data-surface="navy"
      className={cn(
        'fixed inset-0 z-[var(--z-menu)] bg-navy text-ivory overflow-y-auto overflow-x-hidden overscroll-contain',
        !isOpen && 'pointer-events-none',
      )}
      style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
    >
      <div className="surface-paper min-h-[100svh] [min-height:100dvh] flex flex-col" data-surface="navy">
        {/* Top Overlay Header Bar */}
        <div
          data-menu-header
          className="border-b border-ivory/15 shrink-0 h-[var(--header-height-mobile)] lg:h-[var(--header-height-desktop)] pt-[env(safe-area-inset-top)]"
        >
          <Container className="h-full flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 min-w-0">
              <InnovathonEmblem size={22} tone="light" />
              <span className="font-display font-bold text-[0.875rem] sm:text-[1rem] tracking-[-0.02em] text-ivory whitespace-nowrap">
                {SITE_BRAND.fullName}
              </span>
              <span className="hidden sm:inline-block type-label text-orange pl-2.5 border-l border-ivory/25">
                {SITE_BRAND.edition}
              </span>
            </div>

            <MenuTrigger
              ref={closeButtonRef}
              isOpen={true}
              tone="light"
              onClick={onClose}
              aria-controls={dialogId}
            />
          </Container>
        </div>

        {/* Main Asymmetric Editorial Spread */}
        <div className="flex-1 flex flex-col justify-between py-6 md:py-9 lg:py-8">
          <Container>
            <div className="editorial-grid items-start gap-y-10">
              {/* Left Column — Oversized Space Grotesk Links */}
              <nav
                aria-label="Expanded exhibition navigation"
                className="col-span-4 md:col-span-8 lg:col-span-7 min-w-0"
              >
                <ul className="m-0 p-0 list-none flex flex-col">
                  {FULLSCREEN_MENU_LINKS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <li key={item.id} data-menu-row className="relative">
                        <Link
                          to={item.to}
                          aria-current={isActive ? 'true' : undefined}
                          onClick={onClose}
                          className={cn(
                            'fs-menu-link group flex items-baseline justify-between gap-4 py-2.5 sm:py-3 lg:py-2 min-h-[48px] no-underline active:scale-[0.99] transition-transform duration-100',
                            isActive ? 'text-orange' : 'text-ivory',
                          )}
                        >
                          <span className="flex items-baseline gap-2 sm:gap-6 min-w-0 overflow-hidden pb-0.5">
                            <span
                              className="type-label type-tabular text-orange/90 shrink-0 w-7 sm:w-8"
                            >
                              {item.index}
                            </span>
                            <span
                              className={cn(
                                'fs-menu-link-label font-display font-semibold tracking-[-0.03em] leading-[1.03] inline-block',
                                'text-[clamp(1.55rem,0.95rem+3.7vw,4.5rem)]',
                                isActive && 'text-orange',
                              )}
                            >
                              {item.label}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'shrink-0 self-center transition-transform duration-200 ease-[var(--ease-editorial)]',
                              isActive
                                ? 'text-orange'
                                : 'text-ivory/45 group-hover:text-orange group-hover:translate-x-1',
                            )}
                          >
                            <DirectionalArrow size={22} direction="up-right" />
                          </span>
                        </Link>
                        <span
                          data-menu-divider
                          aria-hidden="true"
                          className="block h-px w-full bg-ivory/15 origin-left"
                        />
                      </li>
                    );
                  })}
                </ul>

                <div data-menu-secondary className="grid grid-cols-2 gap-2 pt-5">
                  {UTILITY_NAV_LINKS.filter((item) => item.to !== '/visit').map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={onClose}
                      className={cn(
                        'flex items-center justify-between gap-1 px-3 min-h-11 text-sm font-semibold border border-ivory/35 text-ivory hover:border-orange hover:text-orange aria-[current=page]:text-orange',
                        link.to === '/inaugural-impact' && 'col-span-2 border-orange/55 text-orange',
                      )}
                    >
                      {link.label}
                      <DirectionalArrow size={14} direction="up-right" />
                    </NavLink>
                  ))}
                  <VisitButton
                    to="/visit"
                    active={location.pathname.replace(/\/$/, '') === '/visit'}
                    label="Visit Exhibition"
                    onClick={onClose}
                    className={prefersReducedMotion ? 'col-span-2' : 'max-sm:px-2 max-sm:text-xs'}
                  />
                  {!prefersReducedMotion && (
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 min-h-11 border border-ivory/35 text-sm font-semibold hover:border-orange hover:text-orange cursor-pointer"
                      onClick={() => {
                        replayPending.current = true;
                        onClose();
                      }}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      Replay intro
                    </button>
                  )}
                </div>
              </nav>

              {/* Right Column — Editorial Statement, Geometric Art & Visitor Details */}
              <aside className="col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9 flex flex-col gap-7 lg:gap-6 pt-6 lg:pt-0 min-w-0">
                <div data-menu-artwork className="hidden lg:flex flex-col items-start gap-2.5">
                  <div className="p-5 border border-ivory/20 bg-navy-elevated inline-flex">
                    <AbstractGeometricPattern size={132} tone="light" />
                  </div>
                  <span className="type-label text-ivory/60">
                    RRGI TECHEXPO — Official Identity
                  </span>
                </div>

                <div data-menu-secondary className="flex flex-col gap-3">
                  <span className="type-label text-orange">
                    {MENU_EDITORIAL_META.statementCaption}
                  </span>
                  <p className="type-editorial-italic text-[clamp(1.625rem,1.2rem+1.4vw,2.375rem)] leading-[1.2] text-ivory">
                    “{MENU_EDITORIAL_META.statement}”
                  </p>
                </div>

                <dl
                  data-menu-secondary
                  className="m-0 border-t border-ivory/20 divide-y divide-ivory/15"
                >
                  {MENU_EDITORIAL_META.details.map((entry) => (
                    <div key={entry.label} className="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                      <dt className="type-label text-ivory/65">{entry.label}</dt>
                      <dd className="m-0 text-left sm:text-right">
                        <span className="block font-display font-medium text-[1rem] text-ivory">
                          {entry.value}
                        </span>
                        <span className="block text-[0.75rem] text-ivory/60">{entry.note}</span>
                      </dd>
                    </div>
                  ))}
                </dl>

                <div data-menu-secondary className="flex flex-col gap-1.5 pt-1">
                  <span className="type-label text-ivory/65">
                    {MENU_EDITORIAL_META.hostLabel}
                  </span>
                  <span className="font-display font-semibold text-[1rem] text-ivory">
                    {MENU_EDITORIAL_META.hostName}
                  </span>
                  <span className="text-[0.8125rem] text-ivory/65">
                    {MENU_EDITORIAL_META.hostNote}
                  </span>
                </div>
              </aside>
            </div>
          </Container>

          {/* Menu Footer Strip */}
          <div
            data-menu-secondary
            className="mt-6 lg:mt-8 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] border-t border-ivory/15"
          >
            <Container className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <span className="type-label text-ivory/75">{SITE_BRAND.editionNote}</span>
              <span className="hidden sm:inline type-label text-ivory/70">
                Press <kbd className="font-mono text-ivory/80">ESC</kbd> to close
              </span>
            </Container>
          </div>
        </div>
      </div>
    </div>
  );
}
