import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container } from '@/components/layout';
import { InnovathonEmblem } from '@/components/brand';
import { SECTION_LINKS, SITE_BRAND } from '@/config/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';
import { FullscreenMenu } from './FullscreenMenu';
import { MenuTrigger } from './MenuTrigger';
import { ScrollProgressBar } from './ScrollProgressBar';
import { VisitButton } from './VisitButton';

export function GlobalHeader() {
  const { pathname } = useLocation();
  const activeSection = useActiveSection();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-[var(--z-header)] bg-ivory border-b border-ivory-rule/70 md:border-ivory-rule">
      <Container className="flex items-center justify-between gap-2 max-md:px-[clamp(16px,4.5vw,20px)]">
        <Link to="/#home" className="inline-flex items-center gap-2 min-h-11 font-display text-[0.875rem] min-[390px]:text-[0.9375rem] md:text-base font-bold tracking-[-0.02em] md:tracking-tight whitespace-nowrap">
          <InnovathonEmblem size={24} className="size-6 md:size-[22px]" />
          {SITE_BRAND.fullName}
        </Link>
        <nav aria-label="Primary navigation" className="hidden lg:flex gap-6 xl:gap-9">
          {SECTION_LINKS.map(item => (
            <Link key={item.id} to={item.to} aria-current={activeSection === item.id ? 'location' : undefined}
              className="nav-link-underline type-nav inline-flex items-center min-h-11 border-b-2 border-transparent aria-[current=location]:border-orange">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 md:gap-3">
          <VisitButton to="/visit" active={pathname.replace(/\/$/, '') === '/visit'} label="Visit" compact className="max-md:px-3" />
          <MenuTrigger isOpen={open} aria-haspopup="dialog" onClick={() => setOpen(true)} />
        </div>
      </Container>
      <ScrollProgressBar />
      {open && <FullscreenMenu activeSection={activeSection} onClose={() => setOpen(false)} />}
    </header>
  );
}
