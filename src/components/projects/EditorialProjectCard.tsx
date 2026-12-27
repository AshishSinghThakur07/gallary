import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ImageCaption, ImageFrame, OrangeAsterisk } from '@/components';
import type { ExhibitionProject } from '@/config/projects';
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
  const [imgError, setImgError] = useState(false);
  const [secondaryError, setSecondaryError] = useState(false);

  const metaRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-navy/20">
      <div className="inline-flex items-center gap-3">
        <span className="type-label type-tabular text-red">{project.index}</span>
        <span aria-hidden="true" className="text-navy/30">/</span>
        <span className="type-label text-navy">{project.category}</span>
      </div>
      <div className="inline-flex items-center gap-3 type-label text-slate-ink">
        {project.stall && <span className="type-tabular">{project.stall}</span>}
        {project.team && <span className="hidden sm:inline">{project.team}</span>}
      </div>
    </div>
  );

  const ctaLink = (
    <Link
      to={project.to}
      className="group/link inline-flex items-center gap-2.5 w-fit py-1.5 no-underline border-b-2 border-orange text-navy hover:text-red hover:border-red font-sans font-semibold text-[0.9375rem] transition-colors duration-200"
    >
      <span>Explore Project</span>
      <ArrowUpRight
        size={17}
        strokeWidth={2}
        aria-hidden="true"
        className="transition-transform duration-200 ease-[var(--ease-editorial)] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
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
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
          />
        ) : (
          <ImageFrame
            aspect="16/9"
            placeholderLabel={project.media.caption}
            className="border-0 h-full"
          />
        )}
      </div>
      <ImageCaption credit={project.media.credit}>{project.media.caption}</ImageCaption>
    </figure>
  );

  return (
    <article
      data-project-slide
      className={cn(
        'group flex flex-col gap-6 h-full min-w-0 bg-transparent',
        className,
      )}
    >
      {metaRow}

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
              <span
                aria-hidden="true"
                className="font-display font-bold type-tabular text-orange/80 leading-none tracking-[-0.04em] text-[clamp(3.5rem,2.2rem+4vw,6.5rem)]"
              >
                {project.index}
              </span>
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
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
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
  );
}
