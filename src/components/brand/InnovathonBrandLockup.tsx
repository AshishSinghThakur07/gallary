import { cn } from '@/lib/cn';

export interface InnovathonEmblemProps {
  size?: number;
  className?: string;
  tone?: 'dark' | 'light';
  title?: string;
}

/**
 * Geometric Swiss exhibition emblem for RRGI Exhibition 2026.
 * Scales crisply from header icon (20px) to hero masthead badge (48px)
 * using strictly centralized palette tokens.
 */
export function InnovathonEmblem({
  size = 44,
  className,
  tone = 'dark',
  title,
}: InnovathonEmblemProps) {
  const plateBg =
    tone === 'light' ? 'var(--palette-ivory)' : 'var(--palette-navy)';
  const ringStroke =
    tone === 'light' ? 'var(--palette-navy)' : 'var(--palette-ivory)';
  const accentArc = 'var(--palette-orange)';
  const registrationDot = 'var(--palette-red)';
  const hairline =
    tone === 'light'
      ? 'rgba(16, 27, 53, 0.22)'
      : 'rgba(247, 244, 236, 0.22)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {/* Sharp architectural emblem plate */}
      <rect width="48" height="48" fill={plateBg} />
      {/* Subtle inner Swiss registration crosshair */}
      <line x1="24" y1="6" x2="24" y2="42" stroke={hairline} strokeWidth="1" />
      <line x1="6" y1="24" x2="42" y2="24" stroke={hairline} strokeWidth="1" />
      {/* Outer orbital ring symbolizing inquiry */}
      <circle
        cx="24"
        cy="24"
        r="14"
        stroke={ringStroke}
        strokeWidth="1.75"
      />
      {/* Signature Orange quadrant sweep (discovery & momentum) */}
      <path
        d="M24 10 A14 14 0 0 1 38 24"
        stroke={accentArc}
        strokeWidth="3.25"
        strokeLinecap="butt"
      />
      {/* Central six-spoke spark asterisk */}
      <g stroke={accentArc} strokeWidth="2.1" strokeLinecap="butt">
        <line x1="24" y1="16.5" x2="24" y2="31.5" />
        <line x1="17.5" y1="20.25" x2="30.5" y2="27.75" />
        <line x1="17.5" y1="27.75" x2="30.5" y2="20.25" />
      </g>
      {/* Editorial Red registration dot */}
      <circle cx="11" cy="37" r="2.75" fill={registrationDot} />
    </svg>
  );
}

export interface InnovathonBrandLockupProps {
  /** Institution prefix (e.g., "RRGI") */
  institution?: string;
  /** Primary exhibition name (e.g., "Exhibition") */
  name?: string;
  /** Edition / year stamp (e.g., "2026") */
  year?: string;
  /** Optional descriptor shown beside institution kicker */
  descriptor?: string;
  /** Compact size for headers/footers vs prominent masthead for hero */
  size?: 'masthead' | 'compact';
  className?: string;
}

/**
 * Proper Swiss editorial brand lockup combining the geometric RRGI emblem,
 * Space Grotesk wordmark, institutional kicker, and Signature Orange year stamp.
 */
export function InnovathonBrandLockup({
  institution = 'RRGI',
  name = 'TECHEXPO',
  year = '',
  descriptor = 'Annual Showcase',
  size = 'masthead',
  className,
}: InnovathonBrandLockupProps) {
  const isMasthead = size === 'masthead';

  return (
    <div
      className={cn(
        'inline-flex items-center',
        isMasthead ? 'gap-3.5 sm:gap-4' : 'gap-2.5',
        className,
      )}
    >
      <InnovathonEmblem
        size={isMasthead ? 48 : 28}
        className={isMasthead ? 'w-11 h-11 sm:w-12 sm:h-12' : 'w-7 h-7'}
      />

      <div className="flex flex-col justify-center min-w-0">
        {/* Top institutional kicker row */}
        <div className="flex items-center gap-2 sm:gap-2.5 mb-0.5 sm:mb-1">
          <span
            className={cn(
              'font-brand text-brand-rrgi font-bold tracking-[0.14em]',
              isMasthead ? 'text-[0.6875rem] sm:text-[0.75rem]' : 'text-[0.625rem]',
            )}
          >
            {institution}
          </span>
          {descriptor && (
            <>
              <span
                aria-hidden="true"
                className="inline-block w-3 sm:w-4 h-px bg-navy/30 shrink-0"
              />
              <span
                className={cn(
                  'type-label text-slate-ink tracking-[0.14em]',
                  isMasthead ? 'text-[0.625rem] sm:text-[0.6875rem]' : 'text-[0.625rem]',
                )}
              >
                {descriptor}
              </span>
            </>
          )}
        </div>

        {/* Main wordmark + high-contrast Signature Orange year stamp */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          <span
            className={cn(
              'font-brand font-extrabold uppercase leading-none tracking-[-0.03em]',
              isMasthead
                ? 'text-[1.15rem] sm:text-[1.4rem] lg:text-[1.55rem]'
                : 'text-[0.875rem]',
            )}
          >
            {name.toUpperCase() === 'TECHEXPO' ? (
              <>
                <span className="text-brand-tech">TECH</span>
                <span className="text-brand-expo">EXPO</span>
              </>
            ) : (
              name
            )}
          </span>
          {year && (
            <span
              className={cn(
                'inline-flex items-center bg-orange text-navy font-display font-bold type-tabular leading-none tracking-[0.04em] rounded-none border border-navy/15',
                isMasthead
                  ? 'px-2 py-1 text-[0.75rem] sm:text-[0.875rem]'
                  : 'px-1.5 py-0.5 text-[0.6875rem]',
              )}
            >
              {year}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
