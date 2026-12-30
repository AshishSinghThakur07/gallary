import { useDesktopLayout } from '@/hooks/useDesktopLayout';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ImageCaption, ImageFrame, OrangeAsterisk } from '@/components';
import type { ExhibitionProject } from '@/config/projects';
import { useProjectTileTilt } from '@/hooks/useProjectTileTilt';
import { cn } from '@/lib/cn';

export interface EditorialProjectCardProps {
  project: ExhibitionProject;
  className?: string;
}

/**
 * Sharp-edged gallery feature panel supporting four distinct editorial
 * compositions (`cinematic-photo`, `asymmetric-split`, `magazine-feature`,
 * and `typography-led`) without nested interactive links.
 */
export function EditorialProjectCard({ project, className }: EditorialProjectCardProps) {
  const desktop = useDesktopLayout();
  const [imgError, setImgError] = useState(false);
  const [secondaryError, setSecondaryError] = useState(false);
  const surfaceRef = useRef<HTMLElement>(null);
  const tilt = useProjectTileTilt(surfaceRef);

  const ctaLink = (
    <Link
      to={project.to}
      className="project-tile-cta group/link inline-flex items-center gap-2.5 w-fit min-h-11 py-1.5 no-underline border-b-2 border-orange text-navy hover:text-red hover:border-red font-sans font-semibold text-[0.9375rem]"
    >
      <span>Explore project</span>
      <ArrowUpRight
        size={17}
        strokeWidth={2}
        aria-hidden="true"
        className="project-tile-arrow"
      />
    </Link>
  );

  const renderPrimaryImage = (aspectClass: string) => (
    <figure className="m-0 flex flex-col gap-2.5 h-full">
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-none border border-navy/15 bg-ivory-subtle',
          aspectClass,
        )}
      >
        {!imgError ? (
          <img
            src={project.media.src}
            alt={project.media.alt}
            width={project.media.width}
            height={project.media.height}
            loading="lazy"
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
      <ImageCaption>{project.media.caption}</ImageCaption>
    </figure>
  );

  if (!desktop) {
    return (
      <article data-project-card className={cn('flex flex-col gap-4 min-w-0', className)}>
        <h3 className="text-[clamp(1.45rem,6.2vw,2rem)] leading-tight font-display font-bold">{project.title}</h3>
        {renderPrimaryImage('aspect-[16/10]')}
        <p className="text-[.9375rem] leading-relaxed text-slate-ink">{project.description}</p>
        {ctaLink}
      </article>
    );
  }

  return (
    <div className="project-tile-shell">
      <article
        ref={surfaceRef}
        data-project-card
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        onPointerCancel={tilt.onPointerCancel}
        onBlur={tilt.onBlur}
        className={cn(
          'project-tile-surface group flex flex-col gap-4 md:gap-6 min-w-0 bg-transparent',
          className,
        )}
      >
      {/* VARIANT A: CINEMATIC PHOTO */}
      {project.variant === 'cinematic-photo' && (
        <div className="flex flex-col gap-6 flex-1 justify-between">
          {renderPrimaryImage('aspect-[16/9]')}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-2 min-w-0">
              <h3 className="m-0 font-display font-bold text-navy tracking-[-0.03em] leading-[1.02] text-[clamp(1.625rem,1.25rem+1.7vw,3.5rem)]">
                {project.title}
              </h3>
              {project.previewNote && (
                <p className="type-editorial-italic text-red text-[1.125rem] md:text-[1.25rem]">
                  {project.previewNote}
                </p>
              )}
            </div>
            <div className="md:col-span-5 flex flex-col gap-4 md:items-end md:text-right min-w-0">
              <p className="text-[0.9375rem] leading-[1.65] text-slate-ink max-w-md md:ml-auto">
                {project.description}
              </p>
              {ctaLink}
            </div>
          </div>
        </div>
      )}

      {/* VARIANT B: ASYMMETRIC SPLIT SCREEN */}
      {project.variant === 'asymmetric-split' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center flex-1">
          <div className="lg:col-span-7 min-w-0">
            {renderPrimaryImage('aspect-[16/10]')}
          </div>
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 min-w-0">
            <div className="flex flex-col gap-4">
              <OrangeAsterisk size={22} strokeWidth={2.5} />
              <h3 className="m-0 font-display font-bold text-navy tracking-[-0.032em] leading-[1.0] text-[clamp(1.75rem,1.25rem+2vw,3.75rem)]">
                {project.title}
              </h3>
              {project.previewNote && (
                <p className="type-editorial-italic text-red text-[1.125rem] md:text-[1.375rem]">
                  {project.previewNote}
                </p>
              )}
              <p className="type-body text-slate-ink leading-[1.68]">
                {project.description}
              </p>
            </div>
            <div className="pt-2">{ctaLink}</div>
          </div>
        </div>
      )}

      {/* VARIANT C: TYPOGRAPHY-LED */}
      {project.variant === 'typography-led' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end flex-1">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8 min-w-0">
            <div className="flex flex-col gap-4">
              <h3 className="m-0 font-display font-bold text-navy tracking-[-0.035em] leading-[0.98] text-[clamp(1.875rem,1.3rem+2.2vw,4rem)]">
                {project.title}
              </h3>
              <p className="type-body text-slate-ink leading-[1.68] max-w-[44ch]">
                {project.description}
              </p>
            </div>
            {ctaLink}
          </div>
          <div className="lg:col-span-5 min-w-0">
            {renderPrimaryImage('aspect-[4/5]')}
          </div>
        </div>
      )}

      {/* VARIANT D: MAGAZINE FEATURE (Primary + Secondary Detail) */}
      {project.variant === 'magazine-feature' && (
        <div className="flex flex-col gap-6 flex-1 justify-between">
          <div className="flex flex-col gap-2">
            <h3 className="m-0 font-display font-bold text-navy tracking-[-0.035em] leading-[1.0] text-[clamp(1.875rem,1.25rem+2.1vw,4rem)]">
              {project.title}
            </h3>
            {project.previewNote && (
              <p className="type-editorial-italic text-red text-[1.125rem] md:text-[1.25rem]">
                {project.previewNote}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-6 min-w-0">
              {renderPrimaryImage('aspect-[4/5]')}
            </div>
            <div className="lg:col-span-6 flex flex-col justify-between gap-6 h-full min-w-0">
              {project.secondaryMedia && (
                <div className="relative w-full aspect-[16/10] overflow-hidden rounded-none border border-navy/15 bg-ivory-subtle">
                  {!secondaryError ? (
                    <img
                      src={project.secondaryMedia.src}
                      alt={project.secondaryMedia.alt}
                      width={project.secondaryMedia.width}
                      height={project.secondaryMedia.height}
                      loading="lazy"
                      decoding="async"
                      onError={() => setSecondaryError(true)}
                      className="project-tile-media h-full w-full object-cover object-center"
                    />
                  ) : (
                    <ImageFrame
                      aspect="16/9"
                      placeholderLabel="Exhibition study detail"
                      className="border-0 h-full"
                    />
                  )}
                </div>
              )}
              <div className="flex flex-col gap-4">
                <p className="type-body text-slate-ink leading-[1.68]">
                  {project.description}
                </p>
                {ctaLink}
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
    </div>
  );
}
