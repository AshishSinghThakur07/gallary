import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { Container, PaperEdge, PaperTexture } from '@/components';
import {
  getSponsorCategoriesByGroup,
  getVisibleSponsorsByCategory,
  SPONSORS_INTRO,
  type SponsorCategoryMeta,
} from '@/config/sponsors';
import { PartnerEnquiryDialog } from './PartnerEnquiryDialog';
import { SponsorRevealSlot } from './SponsorRevealSlot';
import './sponsors.css';

function InstitutionalCard({ category }: { category: SponsorCategoryMeta }) {
  const records = getVisibleSponsorsByCategory(category.id);
  const [logoFailed, setLogoFailed] = useState<Record<string, boolean>>({});

  return (
    <div className="flex flex-col gap-3 min-w-0 h-full">
      {records.map((inst) => {
        const showLogo = inst.logo && !logoFailed[inst.id];
        return (
          <article
            key={inst.id}
            className="sponsor-card-dark p-6 sm:p-8 flex flex-col justify-between min-h-[192px] h-full text-ivory"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orange">
                {category.label}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 border border-ivory/22 text-ivory/90">
                <CheckCircle2 size={11} className="text-orange" aria-hidden="true" />
                Confirmed
              </span>
            </div>

            <div className="my-5 flex items-center gap-4">
              {showLogo ? (
                <div className="bg-white px-4 py-2.5 inline-flex items-center justify-center">
                  <img
                    src={inst.logo!.src}
                    alt={inst.logo!.alt}
                    width={inst.logo!.width}
                    height={inst.logo!.height}
                    loading="lazy"
                    onError={() =>
                      setLogoFailed((prev) => ({ ...prev, [inst.id]: true }))
                    }
                    className="max-h-12 w-auto object-contain"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center justify-center w-11 h-11 border border-orange/65 bg-navy-elevated text-orange shrink-0"
                  >
                    <ShieldCheck size={20} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <h4 className="m-0 font-display font-bold text-[1.75rem] sm:text-[2.1rem] tracking-[-0.03em] leading-none text-ivory">
                      {inst.name}
                    </h4>
                    <span className="block mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ivory/65">
                      Official logo asset pending upload
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1 pt-4 border-t border-ivory/15">
              {showLogo && (
                <h4 className="m-0 font-display font-bold text-xl text-ivory">{inst.name}</h4>
              )}
              <p className="m-0 text-[0.875rem] leading-relaxed text-ivory/80">
                {inst.description}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/**
 * Homepage Section — Sponsors & Partners ("The Partners Behind the Vision").
 * Cleanly separates confirmed Institutional Foundation (RRGI, HACKLANCE)
 * from commercial tiers and groups unrevealed partner classifications compactly.
 */
export function SponsorsSection() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const institutional = getSponsorCategoriesByGroup('institutional');
  const headline = getSponsorCategoriesByGroup('headline');
  const major = getSponsorCategoriesByGroup('major');
  const partner = getSponsorCategoriesByGroup('partner');

  const revealedPartners = partner.filter((cat) =>
    getVisibleSponsorsByCategory(cat.id).some(
      (r) => r.status === 'confirmed' && r.name !== 'Undisclosed',
    ),
  );
  const upcomingPartners = partner.filter(
    (cat) => !revealedPartners.some((r) => r.id === cat.id),
  );

  return (
    <section
      id="sponsors"
      data-surface="ivory"
      aria-labelledby="sponsors-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      <PaperEdge
        variant="folded"
        fill="var(--palette-ivory)"
        backFill="var(--palette-ivory-subtle)"
        layerFill="#D9D3C4"
        position="top"
      />
      <PaperTexture tone="light" />

      <Container className="relative z-[1]">
        <div style={{ paddingBlock: 'var(--section-space)' }}>
          {/* Editorial Masthead */}
          <div className="flex flex-col gap-3 pb-8 border-b-2 border-navy">
            <div className="flex items-center justify-between gap-4">
              <span className="type-label text-red">{SPONSORS_INTRO.eyebrow}</span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-ink">
                Institutional &amp; Industry
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <h2
                id="sponsors-heading"
                className="m-0 type-section-arch text-navy max-w-[20ch]"
              >
                {SPONSORS_INTRO.heading.line1}{' '}
                <em className="type-editorial-italic font-normal text-red">
                  {SPONSORS_INTRO.heading.line2Emphasis}
                </em>
              </h2>

              <p className="m-0 text-[0.95rem] sm:text-[1.05rem] leading-[1.6] text-slate-ink max-w-[46ch] lg:text-right">
                {SPONSORS_INTRO.subtitle}
              </p>
            </div>
          </div>

          {/* A01 — Institutional Foundation (distinct from commercial sponsors) */}
          <div className="mt-8">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="m-0 font-display font-semibold text-[1.125rem] tracking-[-0.015em] text-navy">
                Institutional Foundation
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">
                Confirmed Hosts
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {institutional.map((cat) => (
                <InstitutionalCard key={cat.id} category={cat} />
              ))}
            </div>
          </div>

          {/* A02 — Headline & Major Commercial Tiers */}
          <div className="mt-10 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-2 border-b border-navy/16">
              <h3 className="m-0 font-display font-semibold text-[1.125rem] tracking-[-0.015em] text-navy">
                Sponsorship Tiers
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">
                Announcements forthcoming
              </span>
            </div>

            {/* Title + Powered By (Highest prominence) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {headline.map((cat) => (
                <SponsorRevealSlot
                  key={cat.id}
                  category={cat}
                  records={getVisibleSponsorsByCategory(cat.id)}
                  variant="hero"
                />
              ))}
            </div>

            {/* Platinum · Gold · Silver */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {major.map((cat) => (
                <SponsorRevealSlot
                  key={cat.id}
                  category={cat}
                  records={getVisibleSponsorsByCategory(cat.id)}
                  variant={cat.id === 'silver' ? 'standard' : 'featured'}
                />
              ))}
            </div>

            {/* Revealed lower-tier partners expand automatically into full cards */}
            {revealedPartners.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {revealedPartners.map((cat) => (
                  <SponsorRevealSlot
                    key={cat.id}
                    category={cat}
                    records={getVisibleSponsorsByCategory(cat.id)}
                    variant="compact"
                  />
                ))}
              </div>
            )}

            {/* Compact grouped board for unrevealed lower-tier classifications */}
            {upcomingPartners.length > 0 && (
              <div className="sponsor-placeholder p-5 sm:p-7">
                <div className="relative z-[1] flex flex-col gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-navy/12">
                    <div>
                      <p className="m-0 font-display font-semibold text-[1.05rem] text-navy">
                        Ecosystem &amp; Partner Categories
                      </p>
                      <p className="m-0 text-[0.8125rem] text-slate-ink mt-0.5">
                        {SPONSORS_INTRO.revealMicrocopy}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 bg-navy text-ivory w-fit shrink-0">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-orange" />
                      {SPONSORS_INTRO.revealTitle}
                    </span>
                  </div>

                  <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {upcomingPartners.map((cat) => (
                      <li
                        key={cat.id}
                        className="flex flex-col gap-1 p-3.5 bg-white/75 border border-navy/10"
                      >
                        <span className="font-display font-semibold text-[0.9rem] text-navy leading-snug">
                          {cat.label}
                        </span>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-ink">
                          {SPONSORS_INTRO.revealTitle}
                        </span>
                      </li>
                    ))}
                    <li className="flex">
                      <button
                        type="button"
                        onClick={() => setEnquiryOpen(true)}
                        className="group w-full flex flex-col items-start justify-center gap-1 min-h-[48px] p-3.5 bg-navy text-ivory border border-navy hover:border-orange active:scale-[0.985] active:duration-[90ms] text-left cursor-pointer transition-[border-color,transform] duration-[var(--duration-button)]"
                      >
                        <span className="font-display font-semibold text-[0.9rem] text-ivory group-hover:text-orange transition-colors leading-snug flex items-center gap-1.5">
                          <span>Partner With Us</span>
                          <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                        </span>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ivory/72">
                          Enquire about any tier
                        </span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* A04 — Become a Partner CTA Strip */}
          <div className="mt-8 bg-navy text-ivory p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-l-orange">
            <div className="flex flex-col gap-1.5 max-w-[56ch]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orange">
                Partnership Desk
              </span>
              <h3 className="m-0 font-display font-bold text-[1.5rem] sm:text-[1.875rem] tracking-[-0.025em] text-ivory leading-tight">
                {SPONSORS_INTRO.cta.label}
              </h3>
              <p className="m-0 text-[0.9375rem] leading-relaxed text-ivory/80">
                {SPONSORS_INTRO.cta.supporting}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEnquiryOpen(true)}
              className="group inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-orange text-navy hover:bg-[#E67700] active:scale-[0.985] active:duration-[90ms] font-semibold text-[0.9375rem] border border-orange shrink-0 cursor-pointer transition-[background-color,transform] duration-[var(--duration-button)]"
            >
              <span>{SPONSORS_INTRO.cta.label}</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
          </div>

          <div className="mt-5 flex items-start gap-2 text-slate-ink">
            <Info size={14} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
            <p className="m-0 font-mono text-[10px] uppercase tracking-[0.06em] leading-relaxed">
              {SPONSORS_INTRO.classificationNote}
            </p>
          </div>
        </div>
      </Container>

      <PartnerEnquiryDialog open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </section>
  );
}
