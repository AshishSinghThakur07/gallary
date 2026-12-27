import { cn } from '@/lib/cn';

export interface SkeletonProps {
  variant?: 'text' | 'heading' | 'rect' | 'media';
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Sharp rectangular loading placeholder synchronized with editorial surfaces.
 */
export function Skeleton({
  variant = 'rect',
  tone = 'dark',
  className,
}: SkeletonProps) {
  const shapeClass =
    variant === 'text'
      ? 'h-4 w-full'
      : variant === 'heading'
        ? 'h-8 w-3/4'
        : variant === 'media'
          ? 'aspect-[4/3] w-full'
          : 'h-12 w-full';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-none',
        tone === 'light' ? 'motion-skeleton-dark' : 'motion-skeleton',
        shapeClass,
        className,
      )}
    />
  );
}
