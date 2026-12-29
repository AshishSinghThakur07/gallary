import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components';
import {
  getVerifiedInauguralPhotos,
  getVerifiedInauguralStats,
  INAUGURAL_IMPACT_COPY,
} from '@/config/inauguralImpact';

/**
 * Compact homepage preview introducing the dedicated `/inaugural-impact` archive.
 * Displays archival photos and statistics only once verified.
 */
export function InauguralImpactPreview() {
  const verifiedStats = getVerifiedInauguralStats().slice(0, 3);
  const archivalPhoto = getVerifiedInauguralPhotos()[0] ?? null;

  return (
    <section
      id="inaugural-impact-preview"
      data-surface="navy"
      aria-labelledby="legacy-preview-heading"
      className="relative w-full bg-navy text-ivory overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)] border-t border-ivory/10"
    >
      <Container>
        <div className="py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-orange">
              {INAUGURAL_IMPACT_COPY.preview.eyebrow}
            </span>

            <h2
              id="legacy-preview-heading"
              className="m-0 type-section-arch text-ivory"
            >
              {INAUGURAL_IMPACT_COPY.preview.heading.line1}{' '}
              <em className="type-editorial-italic font-normal text-orange">
                {INAUGURAL_IMPACT_COPY.preview.heading.line2Emphasis}
              </em>
            </h2>

            <p className="m-0 text-[0.975rem] sm:text-[1.0625rem] leading-[1.65] text-ivory/80 max-w-[58ch]">
              {INAUGURAL_IMPACT_COPY.preview.description}
            </p>

            {verifiedStats.length > 0 && (
              <dl className="m-0 mt-2 pt-4 border-t border-ivory/15 grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-[520px]">
                {verifiedStats.map((stat) => (
                  <div key={stat.id}>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ivory/68">
                      {stat.label}
                    </dt>
                    <dd className="m-0 mt-1 font-display font-bold text-2xl sm:text-3xl text-orange type-tabular">
                      {stat.value}
                      {stat.suffix ?? ''}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="pt-2">
              <Link
                to={INAUGURAL_IMPACT_COPY.preview.ctaTo}
                className="group inline-flex items-center gap-2 min-h-[46px] px-5 bg-orange text-navy hover:bg-[#E67700] font-semibold text-[0.9375rem] no-underline transition-colors w-fit"
              >
                <span>{INAUGURAL_IMPACT_COPY.preview.ctaLabel}</span>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          {/* Right Column — Verified Archival Photo or Refined Timeline Folio */}
          <div className="lg:col-span-5">
            {archivalPhoto ? (
              <figure className="m-0 relative border border-ivory/20 overflow-hidden bg-navy-elevated aspect-[4/3]">
                <img
                  src={archivalPhoto.src}
                  alt={archivalPhoto.alt}
                  width={archivalPhoto.width}
                  height={archivalPhoto.height}
                  loading="lazy"
                  className="size-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-3 bg-navy/85 text-[0.75rem] text-ivory/85 border-t border-ivory/15">
                  {archivalPhoto.caption}
                </figcaption>
              </figure>
            ) : (
              <div className="border border-ivory/18 bg-navy-elevated/70 p-6 sm:p-7 flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-ivory/14">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orange">
                    Inaugural Archive
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ivory/65">
                    RRGI · HACKLANCE
                  </span>
                </div>

                {/* Minimal architectural timeline line graphic */}
                <div className="relative pl-5 border-l border-orange/50 flex flex-col gap-3.5">
                  {[
                    { idx: '01', text: 'Vision & Institutional Foundation' },
                    { idx: '02', text: 'Inaugural Showcase & Milestones' },
                    { idx: '03', text: 'Authentic Archive & Contributions' },
                    { idx: '04', text: 'Bridge to Future Editions' },
                  ].map((step) => (
                    <div key={step.idx} className="relative flex items-baseline gap-3">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-orange"
                      />
                      <span className="font-mono text-[10px] text-orange shrink-0">
                        {step.idx}
                      </span>
                      <span className="text-[0.875rem] text-ivory/85 leading-snug">
                        {step.text}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="m-0 pt-3 border-t border-ivory/14 text-[0.75rem] text-ivory/65 leading-relaxed">
                  Authentic archival photography and verified metrics publish inside the dedicated chronicle page.
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
