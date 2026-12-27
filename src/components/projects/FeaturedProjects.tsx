import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Container,
  EditorialLabel,
  OrangeAsterisk,
  PrimaryButton,
} from '@/components';
import {
  FEATURED_PROJECTS,
  FEATURED_PROJECTS_INTRO,
} from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { EditorialProjectCard } from './EditorialProjectCard';
import { ProjectNavigation } from './ProjectNavigation';

gsap.registerPlugin(ScrollTrigger);

/**
 * Flagship Featured Projects horizontal editorial gallery.
 * Uses native CSS scroll-snap horizontal exploration (zero trapped wheel
 * scrolling, silky touch/trackpad swiping, complete keyboard accessibility),
 * paired with synchronized Previous/Next buttons and progress index.
 */
export function FeaturedProjects() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Subtle masked heading reveal on viewport entry
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const headingLines = section.querySelectorAll<HTMLElement>('[data-fp-heading]');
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

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Synchronize currentIndex with actual horizontal scroll position
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const syncIndex = () => {
      rafId = 0;
      const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-project-slide]'));
      if (slides.length === 0) return;

      const trackLeft = track.getBoundingClientRect().left;
      let nearestIdx = 0;
      let nearestDist = Infinity;
      slides.forEach((slide, idx) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestIdx = idx;
        }
      });
      setCurrentIndex(nearestIdx);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncIndex);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-project-slide]'));
      const clamped = Math.max(0, Math.min(slides.length - 1, index));
      const target = slides[clamped];
      if (!target) return;

      setCurrentIndex(clamped);
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion],
  );

  const { chapterIndex, chapterLabel, heading, description, closing } =
    FEATURED_PROJECTS_INTRO;

  return (
    <section
      ref={sectionRef}
      id="featured-projects"
      data-surface="ivory"
      aria-labelledby="featured-projects-heading"
      className="w-full bg-ivory text-navy surface-paper border-b border-ivory-rule overflow-x-clip"
      style={{ paddingBlock: 'var(--section-space)' }}
    >
      {/* SECTION INTRO */}
      <Container>
        <div className="editorial-grid items-end gap-y-6 pb-10 md:pb-12 border-b border-navy/20">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-5 min-w-0">
            <EditorialLabel variant="asterisk">
              {chapterIndex} / {chapterLabel}
            </EditorialLabel>

            <h2
              id="featured-projects-heading"
              className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.5vw,6rem)]"
            >
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                <span data-fp-heading className="inline-block">
                  {heading.line1}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                <span data-fp-heading className="inline-block">
                  {heading.line2Prefix}
                  <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                    {heading.line2Emphasis}
                  </span>
                </span>
              </span>
            </h2>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-3 lg:items-end lg:text-right">
            <p className="type-body text-slate-ink max-w-sm lg:ml-auto">
              {description}
            </p>
          </div>
        </div>

        {/* NAVIGATION & PROGRESS */}
        <div className="py-6 md:py-8">
          <ProjectNavigation
            currentIndex={currentIndex}
            total={FEATURED_PROJECTS.length}
            onPrev={() => scrollToSlide(currentIndex - 1)}
            onNext={() => scrollToSlide(currentIndex + 1)}
          />
        </div>
      </Container>

      {/* NATIVE HORIZONTAL SCROLL-SNAP GALLERY TRACK */}
      <div
        ref={trackRef}
        role="region"
        aria-label="Featured exhibition projects gallery"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            scrollToSlide(currentIndex + 1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollToSlide(currentIndex - 1);
          }
        }}
        className="flex gap-6 md:gap-10 lg:gap-14 overflow-x-auto snap-x snap-mandatory scroll-pl-[var(--grid-margin)] px-[var(--grid-margin)] pb-8 focus-visible:outline-2 focus-visible:outline-navy"
        style={{ scrollbarWidth: 'thin' }}
      >
        {FEATURED_PROJECTS.map((project) => (
          <div
            key={project.id}
            className="snap-start shrink-0 w-[88vw] sm:w-[82vw] lg:w-[76vw] max-w-[1160px]"
          >
            <EditorialProjectCard project={project} />
          </div>
        ))}
      </div>

      {/* CLOSING INVITATION — VIEW ALL PROJECTS */}
      <Container>
        <div className="mt-12 md:mt-16 pt-10 md:pt-14 border-t border-navy/25 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="flex flex-col gap-4 max-w-2xl">
            <div className="inline-flex items-center gap-3">
              <OrangeAsterisk size={16} strokeWidth={2.5} />
              <span className="type-label text-slate-ink">Complete Directory</span>
            </div>
            <h3 className="m-0 font-display font-semibold text-navy tracking-[-0.03em] leading-[1.04] text-[clamp(2rem,1.25rem+2.8vw,4rem)]">
              {closing.statement}
            </h3>
          </div>

          <PrimaryButton to={closing.ctaTo} size="lg">
            {closing.ctaLabel}
          </PrimaryButton>
        </div>
      </Container>
    </section>
  );
}
