import { cn } from '@/lib/cn';
import { OrangeAsterisk } from '../brand/GeometricMarks';

export interface SectionChapterProps {
  index: string;
  label: string;
  tone?: 'light' | 'dark' | 'orange';
  className?: string;
}

/**
 * Standardized editorial chapter eyebrow (`01 / The Grand Entrance`) used
 * across all seven RRGI Exhibition 2026 catalogue sections.
 */
export function SectionChapter({
  index,
  label,
  tone = 'light',
  className,
}: SectionChapterProps) {
  const textClass =
    tone === 'dark'
      ? 'text-ivory'
      : tone === 'orange'
        ? 'text-navy'
        : 'text-navy';

  const indexClass =
    tone === 'dark'
      ? 'text-orange'
      : tone === 'orange'
        ? 'text-navy'
        : 'text-red';

  const slashClass =
    tone === 'dark'
      ? 'text-ivory/35'
      : tone === 'orange'
        ? 'text-navy/40'
        : 'text-navy/30';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2.5 type-label type-tabular',
        textClass,
        className,
      )}
    >
      <OrangeAsterisk
        size={11}
        strokeWidth={2.8}
        color={tone === 'orange' ? '#101B35' : 'var(--palette-orange)'}
      />
      <span className={cn('font-semibold', indexClass)}>{index}</span>
      <span aria-hidden="true" className={slashClass}>
        /
      </span>
      <span>{label}</span>
    </div>
  );
}
