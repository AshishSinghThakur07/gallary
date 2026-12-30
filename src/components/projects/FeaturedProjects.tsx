import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box } from 'lucide-react';
import {
  Container,
  ImageFrame,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  PrimaryButton,
  SectionHeader,
} from '@/components';
import { EVENT } from '@/config/event';
import {
  ALL_PROJECTS,
  FEATURED_PROJECTS,
  FEATURED_PROJECTS_INTRO,
  type ExhibitionProject,
} from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useProjectTileReveals, useProjectTileTilt } from '@/hooks/useProjectTileTilt';
import { ProjectPodiumModal } from '@/components/internal-exhibition/scenes/ProjectPodiumModal';
import { ProjectNavigation } from './ProjectNavigation';

function HorizontalProjectCard({
  project,
  onOpenPodium,
}: {
  project: ExhibitionProject;
  onOpenPodium: (project: ExhibitionProject) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const tilt = useProjectTileTilt(surfaceRef);

  return (
    <div className="project-tile-shell h-full flex flex-col">
      <div
        ref={surfaceRef}
        className="project-tile-surface h-full flex flex-col"
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        onPointerCancel={tilt.onPointerCancel}
        onBlur={tilt.onBlur}
      >
        <PaperFrame tone="white" layered className="h-full flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-ivory-rule">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="type-label text-navy truncate">
                <span className="text-red">{project.index}</span> / {project.category}
              </span>
              <span className="text-xs text-slate-ink truncate">
                {project.stall ?? EVENT.venue}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenPodium(project)}
              className="project-tile-icon inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-2.5 py-1 border border-navy/25 bg-ivory text-navy hover:bg-orange hover:border-navy rounded-none type-action text-[0.7rem] cursor-pointer shrink-0"
            >
              <Box size={12} aria-hidden="true" />
              <span>3D Podium</span>
            </button>
          </div>

          <article data-project-card className="group flex flex-col gap-4 flex-1 min-w-0">
            <div className="relative w-full aspect-[16/10] overflow-hidden rounded-none border border-navy/15 bg-ivory-subtle">
              {!imgError ? (
                <img
                  src={project.media.src}
                  alt={project.media.alt}
                  width={project.media.width}
                  height={project.media.height}
                  loading="eager"
                  decoding="async"
                  onError={() => setImgError(true)}
                  className="project-tile-media h-full w-full object-cover object-center"
                />
              ) : (
                <ImageFrame
                  aspect="16/9"
                  placeholderLabel={project.media.caption}
                  className="border-0 h-full"
                />
              )}
            </div>

            <div className="flex flex-col gap-2 flex-1 min-w-0">
              <h3 className="m-0 font-display font-bold text-navy tracking-[-0.025em] leading-[1.12] text-[clamp(1.25rem,1.05rem+0.6vw,1.625rem)]">
                {project.title}
              </h3>
              {project.previewNote && (
                <p className="m-0 type-editorial-italic text-red text-[0.95rem]">
                  {project.previewNote}
                </p>
              )}
              <p className="m-0 text-[0.875rem] leading-[1.58] text-slate-ink line-clamp-4 sm:line-clamp-3">
                {project.description}
              </p>
            </div>

            <div className="pt-2 mt-auto border-t border-navy/10">
              <Link
                to={project.to}
                className="project-tile-cta group/link inline-flex items-center gap-2 w-fit min-h-[44px] lg:min-h-[38px] no-underline border-b-2 border-orange text-navy hover:text-red hover:border-red font-sans font-semibold text-[0.875rem]"
              >
                <span>Explore project</span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="project-tile-arrow"
                />
              </Link>
            </div>
          </article>
        </PaperFrame>
      </div>
    </div>
  );
}

/**
 * Section 04 (`#projects`) — Project Showcase.
 * Sleek horizontal scroll-snap gallery displaying multiple compact editorial
 * project cards side-by-side with peeking next card, arrow controls, keyboard
 * left/right navigation, and 3D podium preview modal.
 */
export function FeaturedProjects() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [podiumProject, setPodiumProject] = useState<ExhibitionProject | null>(null);
  useProjectTileReveals(trackRef, FEATURED_PROJECTS.length);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const syncIndex = () => {
      rafId = 0;
      const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-project-slide]'));
      if (slides.length === 0) return;

      const trackLeft =
        track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft);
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
            eyebrow={`${FEATURED_PROJECTS.length} featured projects`}
            title="Project Showcase"
            description="Scroll horizontally to explore working prototypes, architectural models, and studio builds."
            headingId="featured-projects-heading"
          />

          <div className="py-5 md:py-7">
            <ProjectNavigation
              currentIndex={currentIndex}
              total={FEATURED_PROJECTS.length}
              onPrev={() => scrollToSlide(currentIndex - 1)}
              onNext={() => scrollToSlide(currentIndex + 1)}
            />
          </div>
        </Container>

        {/* Horizontal Scroll-Snap Rail (multiple cards visible with peek) */}
        <div
          ref={trackRef}
          role="region"
          aria-label="Featured projects horizontal gallery"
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
          className="flex items-stretch gap-4 sm:gap-6 lg:gap-7 overflow-x-auto snap-x snap-mandatory scroll-pl-[var(--grid-margin)] px-[var(--grid-margin)] pt-3 -mt-3 pb-7 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-navy"
          style={{ scrollbarWidth: 'thin' }}
        >
          {FEATURED_PROJECTS.map((project) => (
            <div
              key={project.id}
              data-project-slide
              data-tile-reveal=""
              className="snap-start shrink-0 w-[84vw] sm:w-[420px] lg:w-[480px] flex flex-col"
            >
              <HorizontalProjectCard
                project={project}
                onOpenPodium={setPodiumProject}
              />
            </div>
          ))}
        </div>

        <Container>
          <div className="mt-4 pt-6 border-t border-navy/25 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h3 className="m-0 font-display font-semibold text-navy tracking-[-0.03em] leading-[1.05] text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] max-w-2xl">
              {closing.statement}
            </h3>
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
