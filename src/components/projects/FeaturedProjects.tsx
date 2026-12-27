import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';
import {
  Container,
  ExhibitionStamp,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  PrimaryButton,
  SectionChapter,
} from '@/components';
import {
  FEATURED_PROJECTS,
  FEATURED_PROJECTS_INTRO,
  type ExhibitionProject,
} from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EditorialProjectCard } from './EditorialProjectCard';
import { ProjectNavigation } from './ProjectNavigation';

const ProjectPodiumModal = lazy(() =>
  import('@/components/internal-exhibition/scenes/ProjectPodiumModal'),
);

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

  const { heading, description, closing } = FEATURED_PROJECTS_INTRO;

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
          <div className="editorial-grid items-end gap-y-5 pb-10 border-b border-navy/20">
            <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-4 min-w-0">
              <SectionChapter index="04" label="Innovation on Display" />
              <h2
                id="featured-projects-heading"
                className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.5vw,5.75rem)]"
              >
                {heading.line1} {heading.line2Prefix}
                <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                  {heading.line2Emphasis}
                </span>
              </h2>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-3 lg:items-end lg:text-right">
              <p className="type-body text-slate-ink max-w-sm lg:ml-auto m-0">
                {description}
              </p>
            </div>
          </div>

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
          className="flex gap-6 md:gap-10 lg:gap-12 overflow-x-auto snap-x snap-mandatory scroll-pl-[var(--grid-margin)] px-[var(--grid-margin)] pb-8 focus-visible:outline-2 focus-visible:outline-navy"
          style={{ scrollbarWidth: 'thin' }}
        >
          {FEATURED_PROJECTS.map((project) => (
            <div
              key={project.id}
              data-project-slide
              className="snap-start shrink-0 w-[88vw] sm:w-[82vw] lg:w-[74vw] max-w-[1140px]"
            >
              <PaperFrame tone="white" layered>
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 mb-4 border-b border-ivory-rule">
                  <ExhibitionStamp
                    label={`EXH · ${project.index}`}
                    sublabel={project.category}
                    tone="dark"
                  />
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline type-label text-slate-ink">
                      {project.stall ?? 'Main Campus Atrium'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPodiumProject(project)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-navy/25 bg-ivory text-navy hover:bg-orange hover:border-navy rounded-none type-label text-[0.6875rem] cursor-pointer transition-colors"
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
          <div className="mt-10 md:mt-14 pt-10 border-t border-navy/25 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="type-label text-slate-ink">Complete Directory</span>
              <h3 className="m-0 font-display font-semibold text-navy tracking-[-0.03em] leading-[1.05] text-[clamp(1.875rem,1.2rem+2.5vw,3.5rem)]">
                {closing.statement}
              </h3>
            </div>
            <PrimaryButton to={closing.ctaTo} size="lg">
              {closing.ctaLabel}
            </PrimaryButton>
          </div>
        </Container>
      </div>

      {podiumProject && (
        <Suspense fallback={null}>
          <ProjectPodiumModal
            project={podiumProject}
            onClose={() => setPodiumProject(null)}
          />
        </Suspense>
      )}
    </section>
  );
}
