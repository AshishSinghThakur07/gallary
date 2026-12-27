import type { CategoryGraphicType } from '@/config/categories';
import { cn } from '@/lib/cn';

export interface CategoryGraphicProps {
  type: CategoryGraphicType;
  tone?: 'dark' | 'light';
  accent?: 'orange' | 'red';
  size?: number;
  className?: string;
}

/**
 * Lightweight original Swiss modernist geometric motifs tailored to each
 * exhibition discipline with consistent hairline stroke treatment.
 */
export function CategoryGraphic({
  type,
  tone = 'dark',
  accent = 'orange',
  size = 96,
  className,
}: CategoryGraphicProps) {
  const stroke = tone === 'light' ? 'rgba(247, 244, 236, 0.36)' : 'rgba(16, 27, 53, 0.28)';
  const accentColor =
    accent === 'red' ? 'var(--color-accent-editorial)' : 'var(--color-accent-brand)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {type === 'orbital' && (
        <>
          <circle cx="48" cy="48" r="34" stroke={stroke} strokeWidth="1.25" />
          <ellipse cx="48" cy="48" rx="40" ry="15" transform="rotate(-24 48 48)" stroke={stroke} strokeWidth="1.25" />
          <circle cx="76" cy="28" r="4" fill={accentColor} />
          <circle cx="48" cy="48" r="3" fill={tone === 'light' ? '#F7F4EC' : '#101B35'} />
        </>
      )}

      {type === 'circuit' && (
        <>
          <path d="M12 24 H42 V48 H76" stroke={stroke} strokeWidth="1.25" />
          <path d="M20 72 H52 V48" stroke={stroke} strokeWidth="1.25" />
          <rect x="34" y="40" width="16" height="16" stroke={accentColor} strokeWidth="1.5" />
          <circle cx="12" cy="24" r="3" fill={accentColor} />
          <circle cx="76" cy="48" r="3" fill={tone === 'light' ? '#F7F4EC' : '#101B35'} />
          <circle cx="20" cy="72" r="3" fill={tone === 'light' ? '#F7F4EC' : '#101B35'} />
        </>
      )}

      {type === 'geometry' && (
        <>
          <rect x="12" y="12" width="72" height="72" stroke={stroke} strokeWidth="1.25" />
          <line x1="12" y1="48" x2="84" y2="48" stroke={stroke} strokeWidth="1" />
          <line x1="48" y1="12" x2="48" y2="84" stroke={stroke} strokeWidth="1" />
          <circle cx="48" cy="48" r="24" stroke={tone === 'light' ? '#F7F4EC' : '#101B35'} strokeWidth="1.25" />
          <polygon points="48,14 80,74 16,74" stroke={accentColor} strokeWidth="1.5" />
        </>
      )}

      {type === 'expression' && (
        <>
          <path d="M16 74 Q40 14 78 30" stroke={stroke} strokeWidth="1.25" />
          <circle cx="34" cy="34" r="14" stroke={accentColor} strokeWidth="1.5" />
          <rect x="52" y="50" width="28" height="28" stroke={stroke} strokeWidth="1.25" />
          <circle cx="78" cy="30" r="4" fill={accentColor} />
        </>
      )}

      {type === 'organic' && (
        <>
          <path d="M22 76 C22 40 46 20 74 20 C74 56 54 76 22 76 Z" stroke={stroke} strokeWidth="1.25" />
          <line x1="22" y1="76" x2="64" y2="30" stroke={accentColor} strokeWidth="1.5" />
          <path d="M36 60 Q48 60 56 50" stroke={stroke} strokeWidth="1" />
        </>
      )}

      {type === 'symmetry' && (
        <>
          <polygon points="48,10 86,48 48,86 10,48" stroke={stroke} strokeWidth="1.25" />
          <polygon points="48,24 72,48 48,72 24,48" stroke={accentColor} strokeWidth="1.5" />
          <circle cx="48" cy="48" r="4" fill={tone === 'light' ? '#F7F4EC' : '#101B35'} />
        </>
      )}
    </svg>
  );
}
