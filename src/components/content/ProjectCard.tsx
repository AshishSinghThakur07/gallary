import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { DirectionalArrow } from '@/components/brand';
import { CategoryLabel } from './CategoryLabel';
import { ImageFrame, type AspectRatioPreset } from './ImageFrame';

export interface ProjectCardProps {
  index: string;
  title: string;
  subtitle?: string;
  category: string;
  description?: string;
  students?: string;
  imageSrc?: string;
  imageAlt?: string;
  placeholderLabel?: string;
  aspect?: AspectRatioPreset;
  to?: string;
  href?: string;
  tone?: 'dark' | 'light';
  featured?: boolean;
  className?: string;
}

/**
 * Sharp-cornered exhibition project card uniting documentary photography frame,
 * tabular project index, Space Grotesk title, optional Fraunces italic subtitle,
 * and restrained hover arrow & border feedback.
 */
export function ProjectCard({
  index,
  title,
  subtitle,
  category,
  description,
  students,
  imageSrc,
  imageAlt,
  placeholderLabel,
  aspect = '4/3',
  to,
  href,
  tone = 'dark',
  featured = false,
  className,
}: ProjectCardProps) {
  const isLight = tone === 'light';

  const cardBody: ReactNode = (
    <article className="flex flex-col h-full">
      <div className="overflow-hidden">
        <ImageFrame
          src={imageSrc}
          alt={imageAlt ?? title}
          aspect={aspect}
          placeholderLabel={placeholderLabel ?? `Placeholder — ${title}`}
          placeholderTone={isLight ? 'navy' : 'ivory'}
          className={cn(
            'transition-colors duration-200',
            isLight
              ? 'group-hover:border-orange'
              : 'group-hover:border-navy',
          )}
        />
      </div>

      <div
        className={cn(
          'flex flex-col flex-1 justify-between gap-5 pt-5 pb-6 border-b',
          isLight
            ? 'border-ivory/20 group-hover:border-orange'
            : 'border-ivory-rule group-hover:border-navy',
          'transition-colors duration-200',
        )}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <span
              className={cn(
                'type-label type-tabular',
                isLight ? 'text-orange' : 'text-slate-ink',
              )}
            >
              NO. {index}
            </span>
            <CategoryLabel variant={featured ? 'orange' : 'outline'} tone={tone}>
              {category}
            </CategoryLabel>
          </div>

          <div className="flex flex-col gap-1.5">
            <h3
              className={cn(
                featured ? 'type-project' : 'type-subheading font-semibold',
                isLight ? 'text-ivory' : 'text-navy',
              )}
            >
              {title}
            </h3>
            {subtitle && (
              <p
                className={cn(
                  'type-editorial-italic text-[1.125rem] leading-snug',
                  isLight ? 'text-ivory/80' : 'text-red',
                )}
              >
                {subtitle}
              </p>
            )}
          </div>

          {description && (
            <p
              className={cn(
                'text-[0.9375rem] leading-relaxed',
                isLight ? 'text-ivory/78' : 'text-slate-ink',
              )}
            >
              {description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          <span
            className={cn(
              'type-label truncate',
              isLight ? 'text-ivory/65' : 'text-slate-ink',
            )}
          >
            {students ?? 'Exhibition Study'}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'inline-flex items-center gap-1.5 type-label shrink-0',
              isLight ? 'text-ivory group-hover:text-orange' : 'text-navy group-hover:text-red',
              'transition-colors duration-200',
            )}
          >
            <span>Inspect</span>
            <DirectionalArrow size={15} direction="up-right" className="motion-arrow-diagonal" />
          </span>
        </div>
      </div>
    </article>
  );

  const wrapperClass = cn(
    'group motion-arrow-trigger block h-full no-underline',
    imageSrc && '[&_img]:hover:scale-[1.03]',
    className,
  );

  if (to) {
    return (
      <Link to={to} className={wrapperClass}>
        {cardBody}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={wrapperClass}>
        {cardBody}
      </a>
    );
  }

  return <div className={wrapperClass}>{cardBody}</div>;
}
