import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Layers, Sparkles, Users } from 'lucide-react';
import {
  Container,
  EditorialLabel,
  OrangeAsterisk,
  PrimaryButton,
  SecondaryButton,
} from '@/components';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

interface HighlightPillar {
  index: string;
  title: string;
  description: string;
  tag: string;
  Icon: typeof Sparkles;
}

const HIGHLIGHTS: HighlightPillar[] = [
  {
    index: '01',
    title: 'Live Interactive Demos',
    description:
      'Test working solar tracking rigs, rearrange obstacles on live robotics tracks, and see real science happen in front of you.',
    tag: 'Hands-On Floor',
    Icon: Sparkles,
  },
  {
    index: '02',
    title: 'Meet the Creators',
    description:
      'Step right up to every plinth to talk directly with the student engineers, researchers, and artists who designed each build.',
    tag: 'Student Led',
    Icon: Users,
  },
  {
    index: '03',
    title: 'Six Curated Zones',
    description:
      'Journey effortlessly from Science and Technology through Architecture, Creative Arts, Environment, and Culture & Heritage.',
    tag: 'Main Atrium',
    Icon: Layers,
  },
  {
    index: '04',
    title: 'Open Campus Welcome',
    description:
      'Designed for families, alumni, educators, and curious visitors of every age to spend an inspiring day exploring together.',
    tag: 'All Ages',
    Icon: Compass,
  },
];

/**
 * Promotional "Why Visit" highlights band for RRGI Exhibition 2026.
 * Pure White editorial band giving sharp contrast before the Programme timeline.
 */
export function EventHighlights() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const heading = section.querySelectorAll<HTMLElement>('[data-hl-heading]');
      const items = section.querySelectorAll<HTMLElement>('[data-hl-item]');

      gsap.fromTo(
        heading,
        { yPercent: 106, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.08,
          ease: GSAP_EASE.entrance,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        },
      );

      gsap.fromTo(
        items,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.56,
          stagger: 0.075,
          ease: GSAP_EASE.content,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            once: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="highlights"
      data-surface="white"
      aria-labelledby="highlights-heading"
      className="w-full bg-white text-navy border-b border-navy/15 overflow-x-clip"
      style={{ paddingBlock: 'var(--section-space)' }}
    >
      <Container>
        {/* INTRO */}
        <div className="editorial-grid items-end gap-y-6 pb-10 md:pb-14 border-b border-navy/20">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-5 min-w-0">
            <EditorialLabel variant="asterisk">06 / Why Attend</EditorialLabel>
            <h2
              id="highlights-heading"
              className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.3vw,5.5rem)]"
            >
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                <span data-hl-heading className="inline-block">
                  What Awaits
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                <span data-hl-heading className="inline-block">
                  on{' '}
                  <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                    Exhibition Day.
                  </span>
                </span>
              </span>
            </h2>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-3 lg:items-end lg:text-right">
            <p className="type-body text-slate-ink max-w-sm lg:ml-auto">
              Four reasons to gather family and friends and experience RRGI
              Exhibition 2026 in person.
            </p>
          </div>
        </div>

        {/* 2×2 SWISS EDITORIAL HIGHLIGHT GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-b border-navy/20">
          {HIGHLIGHTS.map(({ index, title, description, tag, Icon }, idx) => (
            <article
              key={index}
              data-hl-item
              className={[
                'group flex flex-col justify-between gap-8 py-9 md:py-12 min-w-0',
                idx % 2 === 0 ? 'md:pr-10 lg:pr-14 md:border-r md:border-ivory-rule' : 'md:pl-10 lg:pl-14',
                idx >= 2 ? 'border-t border-ivory-rule' : idx === 1 ? 'border-t md:border-t-0 border-ivory-rule' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="inline-flex items-center gap-3">
                  <span className="type-label type-tabular text-red font-bold">
                    {index}
                  </span>
                  <span className="h-px w-6 bg-navy/25" aria-hidden="true" />
                  <span className="type-label text-slate-ink">{tag}</span>
                </div>

                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-11 h-11 bg-navy text-orange rounded-none transition-colors duration-200 group-hover:bg-orange group-hover:text-navy shrink-0"
                >
                  <Icon size={20} strokeWidth={1.9} />
                </span>
              </div>

              <div className="flex flex-col gap-3 max-w-md">
                <h3 className="m-0 font-display font-semibold text-navy text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-[1.1] tracking-[-0.025em]">
                  {title}
                </h3>
                <p className="type-body text-slate-ink leading-[1.68]">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* PROMOTIONAL CALLOUT STRIP */}
        <div
          data-hl-item
          className="pt-9 md:pt-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="flex items-start sm:items-center gap-3">
            <OrangeAsterisk size={16} strokeWidth={2.6} className="mt-1 sm:mt-0 shrink-0" />
            <p className="font-display font-medium text-navy text-[1.125rem] md:text-[1.25rem] leading-snug tracking-[-0.015em]">
              Open Campus Showcase —{' '}
              <span className="text-slate-ink font-normal">
                Main Campus Atrium · Dates Announcing Soon
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PrimaryButton to="/visit">Plan Your Visit</PrimaryButton>
            <SecondaryButton to="/exhibition" surface="ivory">
              Explore All Zones
            </SecondaryButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
