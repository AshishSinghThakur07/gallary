import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { BrandWordmark } from '@/components/brand';
import { Container } from '@/components/layout';
import { MORE_LINKS, SECTION_LINKS } from '@/config/navigation';
import type { HomepageSectionId } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { MenuTrigger } from './MenuTrigger';

export interface FullscreenMenuProps {
  onClose: () => void;
  activeSection: HomepageSectionId | null;
}

export function FullscreenMenu({ onClose, activeSection }: FullscreenMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const { replayEntrance } = useRouteTransition();
  const navigate = useNavigate();
  const location = useLocation();
  const initialKey = useRef(location.key);

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);

  useLayoutEffect(() => {
    if (location.key !== initialKey.current) onClose();
  }, [location.key, onClose]);

  return (
    <dialog ref={dialog} aria-label="Exhibition navigation menu" onCancel={onClose}
      className="site-menu fixed inset-0 m-0 w-full h-dvh max-w-none max-h-none bg-navy text-ivory p-0 border-0 overflow-y-auto overscroll-contain">
      <Container className="flex items-center justify-between gap-2">
        <Link to="/#home" onClick={onClose} className="inline-flex items-center min-h-11 font-brand font-bold">
          <BrandWordmark onDark />
        </Link>
        <MenuTrigger isOpen tone="light" onClick={onClose} />
      </Container>
      <Container className="grid gap-5 sm:grid-cols-[3fr_2fr] sm:gap-16 py-6 sm:py-[8svh]">
        <nav aria-label="Exhibition sections" className="flex flex-col">
          {SECTION_LINKS.map(item => (
            <Link key={item.id} to={item.to} onClick={onClose}
              aria-current={item.id === activeSection ? 'location' : undefined}
              className="flex items-center min-h-12 py-2 border-b border-ivory/20 font-display font-semibold tracking-tight text-[clamp(1.6rem,5.2vw,4.5rem)] leading-tight hover:text-orange aria-[current=location]:text-orange">
              {item.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="More pages" className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 self-center">
          {MORE_LINKS.map(item => (
            <Link key={item.to} to={item.to} onClick={onClose}
              className="inline-flex items-center min-h-11 py-1 text-sm sm:text-xl font-semibold hover:text-orange">
              {item.label}
            </Link>
          ))}
          {!reduced && (
            <button type="button" className="section-link cursor-pointer text-orange" onClick={() => {
              onClose();
              navigate('/');
              replayEntrance();
            }}>
              <RotateCcw size={16} aria-hidden /> Replay intro
            </button>
          )}
        </nav>
      </Container>
    </dialog>
  );
}
