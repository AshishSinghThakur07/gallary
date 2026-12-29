import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  SPONSORS_INTRO,
  type SponsorCategoryMeta,
  type SponsorRecord,
} from '@/config/sponsors';

export interface SponsorRevealSlotProps {
  category: SponsorCategoryMeta;
  records: SponsorRecord[];
  variant: 'hero' | 'featured' | 'standard' | 'compact';
  delaySweep?: boolean;
}

/**
 * Renders either verified confirmed sponsor logo cards (with short mask reveal)
 * or an understated frosted "Revealing Soon" placeholder — never fictional brands.
 */
export function SponsorRevealSlot({
  category,
  records,
  variant,
  delaySweep = false,
}: SponsorRevealSlotProps) {
  const confirmed = records.filter((r) => r.status === 'confirmed' && r.name !== 'Undisclosed');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  if (confirmed.length > 0) {
    return (
      <div className="flex flex-col gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
            {category.label}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">
            Confirmed
          </span>
        </div>

        <div
          className={
            confirmed.length > 1
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
              : 'grid grid-cols-1 gap-3'
          }
        >
          {confirmed.map((sponsor) => {
            const hasLogo = sponsor.logo && !failedLogos[sponsor.id];
            const inner = (
              <div
                className={`sponsor-confirmed-reveal relative flex flex-col justify-between bg-white border border-navy/16 hover:border-orange transition-colors duration-200 min-w-0 ${
                  variant === 'hero'
                    ? 'p-7 sm:p-8 min-h-[168px]'
                    : variant === 'featured'
                      ? 'p-6 min-h-[140px]'
                      : 'p-5 min-h-[116px]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  {hasLogo ? (
                    <img
                      src={sponsor.logo!.src}
                      alt={sponsor.logo!.alt}
                      width={sponsor.logo!.width}
                      height={sponsor.logo!.height}
                      loading="lazy"
                      onError={() =>
                        setFailedLogos((prev) => ({ ...prev, [sponsor.id]: true }))
                      }
                      className={
                        variant === 'hero'
                          ? 'max-h-14 w-auto max-w-[220px] object-contain'
                          : 'max-h-11 w-auto max-w-[180px] object-contain'
                      }
                    />
                  ) : (
                    <span
                      className={`font-display font-bold tracking-[-0.03em] text-navy ${
                        variant === 'hero' ? 'text-2xl sm:text-3xl' : 'text-xl'
                      }`}
                    >
                      {sponsor.name}
                    </span>
                  )}

                  {sponsor.website && (
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="text-orange shrink-0"
                    />
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-1">
                  {hasLogo && (
                    <strong className="font-display font-semibold text-base text-navy">
                      {sponsor.name}
                    </strong>
                  )}
                  {sponsor.description && (
                    <p className="m-0 text-[0.8125rem] leading-snug text-slate-ink">
                      {sponsor.description}
                    </p>
                  )}
                </div>
              </div>
            );

            return sponsor.website ? (
              <a
                key={sponsor.id}
                href={sponsor.website}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                {inner}
              </a>
            ) : (
              <div key={sponsor.id}>{inner}</div>
            );
          })}
        </div>
      </div>
    );
  }

  const sizeClass =
    variant === 'hero'
      ? 'p-7 sm:p-9 min-h-[172px]'
      : variant === 'featured'
        ? 'p-6 min-h-[138px]'
        : 'p-5 min-h-[118px]';

  return (
    <div
      className={`sponsor-placeholder ${delaySweep ? 'sponsor-placeholder--delayed' : ''} flex flex-col justify-between min-w-0 ${sizeClass}`}
      aria-label={`${category.label}: ${SPONSORS_INTRO.revealTitle}`}
    >
      <span aria-hidden="true" className="sponsor-glow" />
      <span aria-hidden="true" className="sponsor-sweep" />
      <span aria-hidden="true" className="sponsor-particle top-4 right-8" />
      <span aria-hidden="true" className="sponsor-particle sponsor-particle--b bottom-5 left-10" />

      <div className="relative z-[2] flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-navy/75">
          {category.label}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-ink">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-orange" />
          Upcoming
        </span>
      </div>

      {/* Abstract geometric silhouette + restrained revealing typography */}
      <div className="relative z-[2] my-4 flex items-center gap-4">
        <svg
          width={variant === 'hero' ? '44' : '34'}
          height={variant === 'hero' ? '44' : '34'}
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
          className="shrink-0 opacity-65"
        >
          <rect
            x="4"
            y="4"
            width="36"
            height="36"
            stroke="#101B35"
            strokeOpacity="0.22"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          <polygon
            points="22,11 32,22 22,33 12,22"
            stroke="#FF8500"
            strokeOpacity="0.7"
            strokeWidth="1.25"
          />
          <circle cx="22" cy="22" r="2.5" fill="#101B35" fillOpacity="0.35" />
        </svg>

        <div className="min-w-0">
          <p
            className={`m-0 font-display font-semibold tracking-[-0.025em] text-navy leading-tight ${
              variant === 'hero' ? 'text-[1.4rem] sm:text-[1.65rem]' : 'text-[1.15rem]'
            }`}
          >
            {SPONSORS_INTRO.revealTitle}
          </p>
          <p className="m-0 mt-1 text-[0.8125rem] text-slate-ink leading-snug">
            {SPONSORS_INTRO.revealMicrocopy}
          </p>
        </div>
      </div>
    </div>
  );
}
