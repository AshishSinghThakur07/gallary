import { EVENT } from '@/config/event';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';
import {
  Container,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  PrimaryButton,
  SectionHeader,
} from '@/components';
import {
  ALL_PROJECTS,
  FEATURED_PROJECTS,
  FEATURED_PROJECTS_INTRO,
  type ExhibitionProject,
} from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EditorialProjectCard } from './EditorialProjectCard';
import { ProjectNavigation } from './ProjectNavigation';

import { ProjectPodiumModal } from '@/components/internal-exhibition/scenes/ProjectPodiumModal';

/**
 * Section 04 (`#projects`) — Innovation on Display.
 * Museum-style horizontal exhibit gallery with native CSS scroll-snap,
 * tactile PaperFrame printed project sheets, keyboard navigation, and
 * full preservation of `/projects/:projectId` detail routes.
 */
export function FeaturedProjects() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [podiumProject, setPodiumProject] = useState<ExhibitionProject | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const syncIndex = () => {
      rafId = 0;
      const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-project-slide]'));
      if (slides.length === 0) return;

      const trackLeft = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft);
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

    const observer = new ResizeObserver(onScroll);
    observer.observe(track);
    syncIndex();
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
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
        left: target.offsetLeft - slides[0].offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion],
  );

  const { closing } = FEATURED_PROJECTS_INTRO;

  return (
    <section
      id="projects"
      data-surface="ivory"
      aria-labelledby="featured-projects-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S03 -> S04 Straight Printed Edge */}
      <PaperEdge
        variant="straight"
        fill="var(--palette-ivory)"
        backFill="var(--palette-white)"
        position="top"
      />
      <PaperTexture tone="light" />

      <div className="relative z-[1]" style={{ paddingBlock: 'var(--section-space)' }}>
        <Container>
          <SectionHeader
            eyebrow={FEATURED_PROJECTS.length + " featured projects"}
            title="Project Showcase"
            description="From working prototypes to architectural models, explore the ideas behind each build."
            headingId="featured-projects-heading"
          />

          <div className="py-6 md:py-8">
            <ProjectNavigation
              currentIndex={currentIndex}
              total={FEATURED_PROJECTS.length}
              onPrev={() => scrollToSlide(currentIndex - 1)}
              onNext={() => scrollToSlide(currentIndex + 1)}
            />
          </div>
        </Container>

        {/* Native Horizontal Scroll-Snap Gallery — Printed Project Sheets */}
        <div
          ref={trackRef}
          role="region"
          aria-label={FEATURED_PROJECTS.length + " featured projects"}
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
          className="relative flex gap-3 md:gap-10 lg:gap-12 overflow-x-auto snap-x snap-mandatory scroll-pl-[var(--grid-margin)] px-[var(--grid-margin)] pb-8 focus-visible:outline-2 focus-visible:outline-navy"
          style={{ scrollbarWidth: 'thin' }}
        >
          {FEATURED_PROJECTS.map((project) => (
            <div
              key={project.id}
              data-project-slide
              className="snap-start shrink-0 w-[82vw] sm:w-[80vw] lg:w-[74vw] max-w-[1140px]"
            >
              <PaperFrame tone="white" layered>
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 mb-4 border-b border-ivory-rule">
                  <div className="flex flex-col gap-1">
                    <span className="type-label text-navy"><span className="text-red">{project.index}</span> / {project.category}</span>
                    <span className="text-sm text-slate-ink">{project.stall ?? EVENT.venue}</span>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setPodiumProject(project)}
                      className="inline-flex items-center gap-1.5 min-h-11 px-3 py-1.5 border border-navy/25 bg-ivory text-navy hover:bg-orange hover:border-navy rounded-none type-action cursor-pointer transition-colors"
                    >
                      <Box size={13} aria-hidden="true" />
                      <span>3D Podium</span>
                    </button>
                  </div>
                </div>
                <EditorialProjectCard project={project} />
              </PaperFrame>
            </div>
          ))}
        </div>

        <Container>
          <div className="mt-5 pt-6 border-t border-navy/25 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h3 className="m-0 font-display font-semibold text-navy tracking-[-0.03em] leading-[1.05] text-[clamp(1.875rem,1.2rem+2.5vw,3.5rem)]">
                {closing.statement}
              </h3>
            </div>
            <PrimaryButton to={closing.ctaTo} size="md" className="max-sm:px-3">
              Browse {ALL_PROJECTS.length} online projects
            </PrimaryButton>
          </div>
        </Container>
      </div>

      {podiumProject && (
        <ProjectPodiumModal project={podiumProject} onClose={() => setPodiumProject(null)} />
      )}
    </section>
  );
}
