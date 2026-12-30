import { cn } from '@/lib/cn';

export interface BrandWordmarkProps {
  /** Place on a clean white plate when sitting over a dark surface so #000000 TECH stays legible. */
  onDark?: boolean;
  /** Optional space between TECH and EXPO (defaults to single word TECHEXPO). */
  spaced?: boolean;
  /** Use title-case "TechExpo" instead of uppercase "TECHEXPO". */
  titleCase?: boolean;
  /** Omit the RRGI prefix when rendering "TechExpo" alone (e.g. "About TechExpo"). */
  showPrefix?: boolean;
  className?: string;
}

/**
 * Universal RRGI TECHEXPO brand wordmark using Syne sans-serif and exact
 * brand colors: RRGI (#DC2626), TECH (#000000), EXPO (#2563EB).
 */
export function BrandWordmark({
  onDark = false,
  spaced = false,
  titleCase = false,
  showPrefix = true,
  className,
}: BrandWordmarkProps) {
  const rrgi = 'RRGI';
  const tech = titleCase ? 'Tech' : 'TECH';
  const expo = titleCase ? 'Expo' : 'EXPO';

  return (
    <span
      className={cn(
        'font-brand inline-flex items-baseline whitespace-nowrap',
        showPrefix && 'gap-[0.28em]',
        onDark && 'bg-white px-2.5 py-1 rounded-[4px] leading-none',
        className,
      )}
    >
      {showPrefix && <span className="text-brand-rrgi">{rrgi}</span>}
      <span className={cn('inline-flex items-baseline', spaced && 'gap-[0.28em]')}>
        <span className="text-brand-tech">{tech}</span>
        <span className="text-brand-expo">{expo}</span>
      </span>
    </span>
  );
}
