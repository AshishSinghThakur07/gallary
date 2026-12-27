import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import {
  AnimatedArrowLink,
  Container,
  EditorialGrid,
  EditorialLabel,
  EmptyState,
  GridItem,
  ImageCaption,
  ImageFrame,
  OrangeAsterisk,
  PrimaryButton,
  Section,
} from '@/components';
import { ALL_PROJECTS } from '@/config/projects';

/**
 * Individual Project Details Exhibit Page (Prompt 14).
 * Framed like a curated museum exhibit with breadcrumb, oversized title,
 * chapter storytelling, honest team/stall status, and next/previous navigation.
 */
export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [imgError, setImgError] = useState(false);

  const index = ALL_PROJECTS.findIndex((p) => p.id === projectId);
  const project = index >= 0 ? ALL_PROJECTS[index] : undefined;

  if (!project) {
    return (
      <Section surface="ivory" spacing="spacious" paperTexture>
        <Container>
          <EmptyState
            label="Exhibit Not Found"
            title="This project record is unavailable."
            description="Return to the exhibition catalogue to browse available student projects."
            action={<PrimaryButton to="/projects">Return to Projects</PrimaryButton>}
          />
        </Container>
      </Section>
    );
  }

  const prev = ALL_PROJECTS[(index - 1 + ALL_PROJECTS.length) % ALL_PROJECTS.length];
  const next = ALL_PROJECTS[(index + 1) % ALL_PROJECTS.length];

  return (
    <div>
      {/* PROJECT HERO */}
      <Section surface="ivory" spacing="compact" paperTexture bordered>
        <Container>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="pb-8 flex flex-wrap items-center gap-2 type-label text-slate-ink">
            <Link to="/" className="hover:text-navy no-underline">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/projects" className="hover:text-navy no-underline">Projects</Link>
            <span aria-hidden="true">/</span>
            <span className="text-navy">{project.title}</span>
          </nav>

          <div className="editorial-grid items-end gap-y-8 pb-10 border-b border-navy/20">
            <div className="col-span-4 md:col-span-8 lg:col-span-9 flex flex-col gap-5 min-w-0">
              <EditorialLabel variant="asterisk">
                {project.index} / {project.category}
              </EditorialLabel>
              <h1 className="m-0 font-display font-bold text-navy leading-[0.96] tracking-[-0.036em] text-[clamp(2.5rem,1.2rem+4.8vw,6.25rem)]">
                {project.title}
              </h1>
              {project.previewNote && (
                <p className="m-0 type-editorial-italic text-red text-[clamp(1.25rem,1rem+1vw,2rem)]">
                  {project.previewNote}
                </p>
              )}
            </div>
            <div className="col-span-4 md:col-span-8 lg:col-span-3 lg:text-right">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 type-label text-navy hover:text-red border-b border-navy/30 hover:border-red py-1 no-underline"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>All Projects</span>
              </Link>
            </div>
          </div>

          <div className="pt-8 editorial-grid gap-y-8 items-start">
            <div className="col-span-4 md:col-span-8 lg:col-span-8">
              <p className="type-lead text-slate-ink max-w-2xl leading-[1.6]">
                {project.description}
              </p>
            </div>
            <dl className="col-span-4 md:col-span-8 lg:col-span-4 m-0 border-t border-ivory-rule divide-y divide-ivory-rule">
              <div className="py-3 flex justify-between gap-4">
                <dt className="type-label text-slate-ink">Category</dt>
                <dd className="m-0 text-[0.9375rem] font-medium text-navy">{project.category}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="type-label text-slate-ink">Team</dt>
                <dd className="m-0 text-[0.9375rem] text-navy">
                  {project.team ?? 'RRGI Student Collective'}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="type-label text-slate-ink">Location</dt>
                <dd className="m-0 text-[0.9375rem] text-navy">
                  {project.stall ?? 'Main Campus Atrium'}
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </Section>

      {/* FULL-WIDTH EXHIBIT PLATE */}
      <Section surface="white" spacing="compact" bordered>
        <Container>
          <figure className="m-0 flex flex-col gap-3">
            <div className="relative w-full aspect-[16/9] overflow-hidden border border-navy/15 bg-ivory-subtle">
              {!imgError ? (
                <img
                  src={project.media.src}
                  alt={project.media.alt}
                  width={project.media.width}
                  height={project.media.height}
                  loading="eager"
                  decoding="async"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <ImageFrame
                  aspect="16/9"
                  placeholderLabel={project.media.caption}
                  className="border-0 h-full"
                />
              )}
            </div>
            <ImageCaption figure={`EX. ${project.index}`} credit={project.media.credit}>
              {project.media.caption}
            </ImageCaption>
          </figure>
        </Container>
      </Section>

      {/* CHAPTER STORYTELLING */}
      {project.chapters && project.chapters.length > 0 && (
        <Section surface="ivory" spacing="default" paperTexture bordered>
          <Container>
            <div className="flex flex-col divide-y divide-navy/15 border-t border-b border-navy/20">
              {project.chapters.map((chapter) => (
                <div
                  key={chapter.index}
                  className="py-8 md:py-12 editorial-grid items-baseline gap-y-4"
                >
                  <div className="col-span-4 md:col-span-3 lg:col-span-4 flex items-baseline gap-3">
                    <span className="type-label type-tabular text-red">{chapter.index}</span>
                    <h2 className="m-0 font-display font-semibold text-navy text-[1.5rem] md:text-[2rem] tracking-[-0.02em]">
                      {chapter.title}
                    </h2>
                  </div>
                  <div className="col-span-4 md:col-span-5 lg:col-span-8">
                    <p className="type-body text-slate-ink leading-[1.75] max-w-2xl">
                      {chapter.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-start justify-between gap-6 flex-wrap">
              <div className="flex items-start gap-2.5 max-w-xl">
                <OrangeAsterisk size={11} strokeWidth={2.6} className="mt-1 shrink-0" />
                <p className="type-label text-slate-ink leading-relaxed">
                  Presented live at RRGI Exhibition 2026 — visit the{' '}
                  {project.category} Zone to meet the creators in person.
                </p>
              </div>
              <Link
                to={`/projects?category=${project.categoryId}`}
                className="inline-flex items-center gap-2 font-sans font-semibold text-[0.9375rem] text-navy border-b-2 border-orange hover:text-red hover:border-red py-1 no-underline"
              >
                <span>More in {project.category}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </Section>
      )}

      {/* PREV / NEXT EXHIBIT NAVIGATION */}
      <Section surface="white" spacing="compact">
        <Container>
          <EditorialGrid rowGap="var(--space-4)">
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <AnimatedArrowLink to={prev.to} sublabel={`Previous — ${prev.index}`}>
                {prev.title}
              </AnimatedArrowLink>
            </GridItem>
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <AnimatedArrowLink to={next.to} sublabel={`Next — ${next.index}`}>
                {next.title}
              </AnimatedArrowLink>
            </GridItem>
          </EditorialGrid>
        </Container>
      </Section>
    </div>
  );
}
