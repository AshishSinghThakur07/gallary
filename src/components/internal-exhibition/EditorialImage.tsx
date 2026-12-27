import { useState } from 'react';
import { cn } from '@/lib/cn';

export interface EditorialImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectClass?: string;
  objectPosition?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Color-calibrated documentary photograph frame matching the exhibition's
 * warm matte museum lighting (gentle exposure/contrast normalization).
 */
export function EditorialImage({
  src,
  alt,
  width,
  height,
  aspectClass = 'aspect-[16/10]',
  objectPosition = '50% 50%',
  priority = false,
  className,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-ivory-subtle border border-navy/12',
        aspectClass,
        className,
      )}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover contrast-[1.03] saturate-[0.94] transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
          style={{ objectPosition }}
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center p-4 text-center type-label text-slate-ink">
          {alt}
        </div>
      )}
    </div>
  );
}
