import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { DossierEnvelopeIcon } from '@/components/material-cta/MaterialCtaIcons';
import { getVisibleSponsorsByCategory, SPONSOR_CATEGORIES, type SponsorRecord } from '@/config/sponsors';
import { PartnerEnquiryDialog } from './PartnerEnquiryDialog';

function Partner({ sponsor, category }: { sponsor: SponsorRecord; category: string }) {
  const [failed, setFailed] = useState(false);
  const { logo, website, name } = sponsor;
  const media =
    logo && !failed ? (
      <img
        src={logo.src}
        alt={logo.alt || name}
        width={logo.width}
        height={logo.height}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full w-auto h-auto object-contain mix-blend-multiply"
        onError={() => setFailed(true)}
      />
    ) : (
      <span className="font-display font-bold text-sm text-navy">
        {sponsor.monogramLabel ?? name.slice(0, 2).toUpperCase()}
      </span>
    );

  const inner = (
    <>
      <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0 rounded-[12px] border border-white/80 bg-[#FAF8F4] shadow-[var(--neo-white-inset)] p-2 flex items-center justify-center overflow-hidden">
        {media}
      </div>
      <div className="min-w-0 flex flex-col justify-center">
        <h3 className="m-0 font-display font-bold text-[1.125rem] sm:text-[1.25rem] leading-tight tracking-[-0.02em] text-navy flex items-center gap-1.5">
          <span className="truncate">{name}</span>
          {website && <ArrowUpRight aria-hidden size={16} className="shrink-0 text-orange" />}
        </h3>
        <p className="m-0 mt-1 text-sm text-slate-ink leading-snug">{category}</p>
      </div>
    </>
  );

  return (
    <article className="rounded-[var(--radius-lg)] border border-white/80 bg-[#FBF9F4] shadow-[var(--neo-ivory-raised)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--neo-white-raised)]">
      {website ? (
        <a
          href={website}
          target={/^https?:\/\//i.test(website) ? '_blank' : undefined}
          rel={/^https?:\/\//i.test(website) ? 'noopener noreferrer' : undefined}
          className="flex items-center gap-4 p-4 sm:px-6 sm:py-5 min-h-[96px] no-underline text-inherit rounded-[var(--radius-lg)] focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
        >
          {inner}
        </a>
      ) : (
        <div className="flex items-center gap-4 p-4 sm:px-6 sm:py-5 min-h-[96px]">{inner}</div>
      )}
    </article>
  );
}

export function SponsorsSection() {
  const [open, setOpen] = useState(false);
  const partners = [...SPONSOR_CATEGORIES]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .flatMap(category => getVisibleSponsorsByCategory(category.id)
      .filter(s => s.status === 'confirmed' && s.name !== 'Undisclosed')
      .map(sponsor => <Partner key={sponsor.id} sponsor={sponsor} category={category.label} />));

  return (
    <section id="sponsors" aria-labelledby="sponsors-heading">
      <Container bleed className="py-[var(--section-space)] max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
        <div className="section-masthead">
          <h2 id="sponsors-heading" className="type-section-arch">
            Our <span className="heading-accent">Partners</span>
          </h2>
          <button
            type="button"
            className="mcta-chip"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <DossierEnvelopeIcon />
            <span>Become a partner</span>
            <ArrowUpRight size={15} className="mcta-arrow" aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {partners}
        </div>
      </Container>
      <PartnerEnquiryDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
