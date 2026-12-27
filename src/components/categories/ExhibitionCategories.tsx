import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Container, EditorialLabel } from '@/components';
import {
  CATEGORIES_INTRO,
  EXHIBITION_CATEGORIES,
} from '@/config/categories';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { CategoryProgress } from './CategoryProgress';
import { EditorialCategoryPanel } from './EditorialCategoryPanel';

gsap.registerPlugin(ScrollTrigger);

/**
 * "Explore the Exhibition" chapter pairing an oversized editorial introduction
 * with visually diverse sticky-stacking category panels (desktop) and natural
 * vertical flow (mobile / reduced motion).
 */
export function ExhibitionCategories() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const headingLines = section.querySelectorAll<HTMLElement>('[data-cat-heading]');
      gsap.fromTo(
        headingLines,
        { yPercent: 106, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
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
    }, section);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const panels = Array.from(
        section.querySelectorAll<HTMLElement>('[data-category-panel]'),
      );

      panels.forEach((panel, idx) => {
        ScrollTrigger.create({
          trigger: panel,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });

        // Subtle previous-panel depth scale as next panel approaches (no excessive distortion)
        const nextPanel = panels[idx + 1];
        if (nextPanel) {
          gsap.to(panel, {
            scale: 0.975,
            ease: 'none',
            scrollTrigger: {
              trigger: nextPanel,
              start: 'top 95%',
              end: 'top 25%',
              scrub: true,
            },
          });
        }
      });
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const activeCategory = EXHIBITION_CATEGORIES[activeIndex] ?? EXHIBITION_CATEGORIES[0];

  return (
    <section
      ref={sectionRef}
      id="explore-exhibition"
      data-surface="white"
      aria-labelledby="explore-exhibition-heading"
      className="w-full bg-white text-navy border-b border-ivory-rule"
      style={{ paddingBlock: 'var(--section-space)' }}
    >
      <Container>
        {/* SECTION INTRO */}
        <div className="editorial-grid items-end gap-y-6 pb-10 md:pb-14 border-b border-navy/20">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-5 min-w-0">
            <EditorialLabel variant="asterisk">
              {CATEGORIES_INTRO.chapterIndex} / {CATEGORIES_INTRO.chapterLabel}
            </EditorialLabel>

            <h2
              id="explore-exhibition-heading"
              className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.5vw,6rem)]"
            >
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                <span data-cat-heading className="inline-block">
                  {CATEGORIES_INTRO.heading.line1}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                <span data-cat-heading className="inline-block">
                  <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                    {CATEGORIES_INTRO.heading.line2Emphasis}
                  </span>
                  {CATEGORIES_INTRO.heading.line2Rest}
                </span>
              </span>
            </h2>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-6 lg:items-end lg:text-right">
            <p className="type-body text-slate-ink max-w-sm lg:ml-auto">
              {CATEGORIES_INTRO.description}
            </p>
          </div>
        </div>

        {/* Sticky Minimal Progress Bar (Desktop only) */}
        {!prefersReducedMotion && (
          <div className="hidden lg:block sticky top-[var(--header-height-desktop-scrolled)] z-30 bg-white py-3.5 border-b border-ivory-rule">
            <CategoryProgress
              currentIndex={activeIndex}
              total={EXHIBITION_CATEGORIES.length}
              activeTitle={activeCategory.title}
            />
          </div>
        )}

        {/* STACKING EDITORIAL PANELS (Desktop sticky / Mobile normal flow) */}
        <div className="pt-10 md:pt-14 flex flex-col gap-8 lg:gap-12">
          {EXHIBITION_CATEGORIES.map((category, index) => (
            <EditorialCategoryPanel
              key={category.id}
              category={category}
              panelIndex={index}
              totalPanels={EXHIBITION_CATEGORIES.length}
              stackable={!prefersReducedMotion}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
