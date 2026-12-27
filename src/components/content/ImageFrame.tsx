import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { OrangeAsterisk } from '@/components/brand';

export type AspectRatioPreset = '16/9' | '4/3' | '3/2' | '1/1' | '4/5' | '3/4' | '21/9';

export interface ImageFrameProps {
  src?: string;
  alt?: string;
  aspect?: AspectRatioPreset;
  objectPosition?: string;
  loading?: 'lazy' | 'eager';
  maskState?: 'visible' | 'hidden';
  /** Clearly labelled illustrative placeholder rendered when official photography is unavailable. */
  placeholderLabel?: string;
  placeholderTone?: 'ivory' | 'navy';
  children?: ReactNode;
  className?: string;
}

const ASPECT_CLASS: Record<AspectRatioPreset, string> = {
  '16/9': 'aspect-[16/9]',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
  '4/5': 'aspect-[4/5]',
  '3/4': 'aspect-[3/4]',
  '21/9': 'aspect-[21/9]',
};

/**
 * Sharp-edged editorial photography frame that reserves exact aspect-ratio space
 * before loading (zero CLS) and supports clearly labelled illustrative placeholders.
 */
export function ImageFrame({
  src,
  alt = '',
  aspect = '4/3',
  objectPosition = 'center',
  loading = 'lazy',
  maskState,
  placeholderLabel = 'Illustrative Placeholder — Official Exhibition Media Pending',
  placeholderTone = 'ivory',
  children,
  className,
}: ImageFrameProps) {
  const isNavy = placeholderTone === 'navy';

  return (
    <div
      data-state={maskState}
      className={cn(
        'relative w-full overflow-hidden rounded-none border',
        ASPECT_CLASS[aspect],
        maskState && 'motion-image-mask',
        isNavy
          ? 'bg-navy-elevated border-ivory/20 text-ivory'
          : 'bg-ivory-subtle border-ivory-rule text-navy',
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          className="h-full w-full object-cover editorial-photo"
          style={{ objectPosition }}
        />
      ) : (
        <div
          role="img"
          aria-label={alt || placeholderLabel}
          className="relative flex h-full w-full flex-col justify-between p-4 md:p-5 select-none"
        >
          {/* Subtle architectural registration marks */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <line
              x1="0"
              y1="0"
              x2="100"
              y2="100"
              stroke={isNavy ? 'rgba(247,244,236,0.12)' : 'rgba(16,27,53,0.1)'}
              strokeWidth="0.4"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="100"
              y1="0"
              x2="0"
              y2="100"
              stroke={isNavy ? 'rgba(247,244,236,0.12)' : 'rgba(16,27,53,0.1)'}
              strokeWidth="0.4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="relative flex items-center justify-between gap-2">
            <span className={cn('type-label type-tabular', isNavy ? 'text-ivory/80' : 'text-slate-ink')}>
              {aspect} Frame
            </span>
            <OrangeAsterisk size={12} />
          </div>
          <div className="relative flex flex-col gap-1 max-w-[34ch]">
            <span className={cn('type-label', isNavy ? 'text-orange' : 'text-red')}>
              Placeholder Media
            </span>
            <span className={cn('text-[0.8125rem] leading-snug', isNavy ? 'text-ivory/80' : 'text-navy/80')}>
              {placeholderLabel}
            </span>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
