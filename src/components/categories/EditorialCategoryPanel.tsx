import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ImageCaption, ImageFrame } from '@/components';
import type { ExhibitionCategory } from '@/config/categories';
import { cn } from '@/lib/cn';
import { CategoryGraphic } from './CategoryGraphic';

export interface EditorialCategoryPanelProps {
  category: ExhibitionCategory;
  panelIndex: number;
  totalPanels: number;
  /** Enables desktop sticky stacking offset styling. */
  stackable?: boolean;
}

/**
 * Curated sharp-rectangular exhibition category panel supporting four distinct
 * Swiss editorial compositions (`split-right`, `split-left`, `typography-led`,
 * `editorial-collage`, and `cinematic-photo`) with zero nested interactive links.
 */
export function EditorialCategoryPanel({
  category,
  panelIndex,
  totalPanels,
  stackable = false,
}: EditorialCategoryPanelProps) {
  const [imgError, setImgError] = useState(false);
  const isNavy = category.surface === 'navy';
  const tone = isNavy ? 'light' : 'dark';

  const mediaFrame = (aspectClass: string) => (
    <figure className="m-0 flex flex-col gap-3 h-full">
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-none border',
          aspectClass,
          isNavy ? 'border-ivory/20 bg-navy-elevated' : 'border-navy/15 bg-ivory-subtle',
        )}
      >
        {!imgError ? (
          <img
            src={category.media.src}
            alt={category.media.alt}
            width={category.media.width}
            height={category.media.height}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
          />
        ) : (
          <ImageFrame
            aspect="16/9"
            placeholderLabel={category.media.caption}
            placeholderTone={isNavy ? 'navy' : 'ivory'}
            className="border-0 h-full"
          />
        )}
      </div>
      <ImageCaption
        figure={category.media.figureNumber}
        credit={category.media.credit}
        tone={tone}
      >
        {category.media.caption}
      </ImageCaption>
    </figure>
  );

  const metaHeader = (
    <div className="flex items-center justify-between gap-4 pb-5 border-b border-current/15">
      <span
        className={cn(
          'type-label type-tabular',
          isNavy ? 'text-orange' : category.accent === 'red' ? 'text-red' : 'text-navy',
        )}
      >
        {category.index} / {String(totalPanels).padStart(2, '0')}
      </span>
      <div className="inline-flex items-center gap-4">
        {typeof category.projectCount === 'number' && (
          <span className={cn('type-label type-tabular', isNavy ? 'text-ivory/70' : 'text-slate-ink')}>
            {category.projectCount} Projects
          </span>
        )}
        <span className={cn('type-label', isNavy ? 'text-ivory/65' : 'text-slate-ink')}>
          Exhibition Room
        </span>
      </div>
    </div>
  );

  const ctaButton = (
    <Link
      to={category.to}
      className={cn(
        'group/cta inline-flex items-center gap-3 w-fit py-2.5 no-underline border-b-2',
        'font-sans font-semibold text-[0.9375rem] tracking-[0.01em]',
        'transition-colors duration-200 ease-[var(--ease-standard)]',
        isNavy
          ? 'text-ivory border-orange hover:text-orange'
          : category.accent === 'red'
            ? 'text-navy border-red hover:text-red'
            : 'text-navy border-orange hover:text-red hover:border-red',
      )}
    >
      <span>{category.ctaLabel}</span>
      <ArrowUpRight
        size={18}
        strokeWidth={2}
        aria-hidden="true"
        className="transition-transform duration-200 ease-[var(--ease-editorial)] group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
      />
    </Link>
  );

  const textBlock = (
    <div className="flex flex-col justify-between gap-8 h-full min-w-0">
      <div className="flex flex-col gap-5">
        <h3
          className={cn(
            'm-0 font-display font-bold tracking-[-0.035em] leading-[0.96]',
            'text-[clamp(2.25rem,1.4rem+3.4vw,5.75rem)]',
            isNavy
              ? 'text-ivory'
              : category.accent === 'red'
                ? 'type-editorial-italic font-normal text-red tracking-[-0.02em]'
                : 'text-navy',
          )}
        >
          {category.title}
        </h3>

        <p
          className={cn(
            'type-body leading-[1.68] max-w-[38ch]',
            isNavy ? 'text-ivory/80' : 'text-slate-ink',
          )}
        >
          {category.description}
        </p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-6 pt-4">
        {ctaButton}
        <CategoryGraphic
          type={category.graphicType}
          tone={tone}
          accent={category.accent}
          size={72}
          className="hidden sm:block transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:rotate-6"
        />
      </div>
    </div>
  );

  return (
    <article
      data-category-panel
      data-category-index={panelIndex}
      data-surface={category.surface}
      className={cn(
        'group relative w-full rounded-none border',
        isNavy
          ? 'bg-navy text-ivory border-ivory/20'
          : 'bg-ivory text-navy border-navy/20',
        stackable && 'lg:sticky',
      )}
      style={
        stackable
          ? {
              top: `calc(var(--header-height-desktop-scrolled) + 54px + ${panelIndex * 8}px)`,
              zIndex: 10 + panelIndex,
            }
          : undefined
      }
    >
      <div
        data-surface={category.surface}
        className="surface-paper p-6 sm:p-8 md:p-10 lg:p-12 flex flex-col gap-8 lg:gap-10"
      >
        {metaHeader}

        {/* VARIANT: SPLIT RIGHT (Text 5 / Media 7) */}
        {category.variant === 'split-right' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 order-2 lg:order-1 min-w-0">{textBlock}</div>
            <div className="lg:col-span-7 order-1 lg:order-2 min-w-0">
              {mediaFrame('aspect-[16/10]')}
            </div>
          </div>
        )}

        {/* VARIANT: SPLIT LEFT (Media 7 / Text 5) */}
        {category.variant === 'split-left' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 min-w-0">{mediaFrame('aspect-[16/10]')}</div>
            <div className="lg:col-span-5 min-w-0">{textBlock}</div>
          </div>
        )}

        {/* VARIANT: TYPOGRAPHY-LED (Large geometric motif + inset portrait plate) */}
        {category.variant === 'typography-led' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7 flex flex-col justify-between gap-8 min-w-0">
              <div className="flex flex-col gap-5">
                <h3 className="m-0 font-display font-bold text-navy tracking-[-0.04em] leading-[0.92] text-[clamp(2.5rem,1.4rem+4vw,6.25rem)]">
                  {category.title}
                </h3>
                <p className="type-body text-slate-ink max-w-[44ch] leading-[1.68]">
                  {category.description}
                </p>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-6">
                {ctaButton}
                <CategoryGraphic
                  type="geometry"
                  tone="dark"
                  accent="orange"
                  size={112}
                  className="hidden sm:block"
                />
              </div>
            </div>
            <div className="lg:col-span-4 lg:col-start-9 min-w-0">
              {mediaFrame('aspect-[4/5]')}
            </div>
          </div>
        )}

        {/* VARIANT: EDITORIAL COLLAGE (Dominant portrait + expressive serif title) */}
        {category.variant === 'editorial-collage' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 min-w-0">{mediaFrame('aspect-[4/5]')}</div>
            <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-between gap-8 min-w-0">
              <div className="flex flex-col gap-5">
                <span className="type-label text-red">Studio &amp; Visual Practice</span>
                <h3 className="m-0 type-editorial-italic font-normal text-red tracking-[-0.02em] leading-[0.98] text-[clamp(2.5rem,1.4rem+4vw,6rem)]">
                  {category.title}
                </h3>
                <p className="type-body text-slate-ink max-w-[42ch] leading-[1.7]">
                  {category.description}
                </p>
              </div>
              <div className="pt-4 border-t border-ivory-rule flex items-center justify-between gap-6">
                {ctaButton}
                <CategoryGraphic type="expression" tone="dark" accent="red" size={84} className="hidden sm:block" />
              </div>
            </div>
          </div>
        )}

        {/* VARIANT: CINEMATIC PHOTO (Dominant full-width wide frame + lower editorial strip) */}
        {category.variant === 'cinematic-photo' && (
          <div className="flex flex-col gap-8">
            {mediaFrame('aspect-[16/9] lg:aspect-[21/9]')}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
              <div className="lg:col-span-6 flex flex-col gap-3 min-w-0">
                <h3 className="m-0 font-display font-bold text-navy tracking-[-0.035em] leading-[0.95] text-[clamp(2.25rem,1.3rem+3.4vw,5.25rem)]">
                  {category.title}
                </h3>
              </div>
              <div className="lg:col-span-6 flex flex-col gap-5 lg:items-end lg:text-right min-w-0">
                <p className="type-body text-slate-ink max-w-md lg:ml-auto leading-[1.68]">
                  {category.description}
                </p>
                {ctaButton}
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
