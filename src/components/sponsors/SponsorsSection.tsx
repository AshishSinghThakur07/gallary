import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { getVisibleSponsorsByCategory, SPONSOR_CATEGORIES, type SponsorRecord } from '@/config/sponsors';
import { PartnerEnquiryDialog } from './PartnerEnquiryDialog';

function Partner({ sponsor, category }: { sponsor: SponsorRecord; category: string }) {
  const [failed, setFailed] = useState(false);
  const { logo, website, name } = sponsor;
  const identity = logo && !failed ? (
    <img src={logo.src} alt={logo.alt || name} width={logo.width} height={logo.height}
      loading="lazy" className="h-12 w-auto object-contain" onError={() => setFailed(true)} />
  ) : name;

  return (
    <article className="flex flex-col items-center text-center justify-between gap-5 bg-white p-6 sm:p-9">
      <p className="text-sm text-slate-ink">{category}</p>
      <h3 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
        {website ? (
          <a href={website} className="inline-flex items-center gap-2 min-h-11 hover:text-red">
            {identity} <ArrowUpRight aria-hidden size={20} />
          </a>
        ) : identity}
      </h3>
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
      <Container className="py-[var(--section-space)]">
        <div className="section-masthead">
          <h2 id="sponsors-heading" className="type-section-arch">
            Sponsors &amp; <span className="heading-accent">partners</span>
          </h2>
          <button className="section-link cursor-pointer" aria-haspopup="dialog" onClick={() => setOpen(true)}>
            Become a partner <ArrowUpRight size={17} aria-hidden />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-px border border-ivory-rule bg-ivory-rule">{partners}</div>
      </Container>
      <PartnerEnquiryDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
