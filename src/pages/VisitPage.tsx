import { CHAPTER, EVENT } from '@/config/event';
import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  Container,
  EditorialLabel,
  OrangeAsterisk,
  PageHeading,
  PrimaryButton,
  SecondaryButton,
  Section,
} from '@/components';
import { VISIT_INFO } from '@/config/visit';
import { cn } from '@/lib/cn';

/**
 * Visitor Experience & Event Information page for RRGI Exhibition 2026.
 */
export function VisitPage() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(VISIT_INFO.faqs[0]?.id ?? null);

  return (
    <div>
      {/* HEADER */}
      <Section surface="ivory" spacing="directory" paperTexture bordered>
        <Container>
          <PageHeading
            variant="directory"
            chapter={CHAPTER.visit}
            eyebrow="Visitor Information"
            title={
              <>
                {VISIT_INFO.heading.line1}{' '}
                <span className="type-editorial-italic text-red font-normal">
                  {VISIT_INFO.heading.line2Emphasis}
                </span>
              </>
            }
            subtitle={VISIT_INFO.subtitle}
            meta={
              <div className="flex flex-col gap-2">
                <span className="type-label text-navy">Event Date</span>
                <span className="font-display font-bold text-[1.75rem] leading-tight text-navy">
                  {VISIT_INFO.primaryDateDisplay}
                </span>
                <span className="text-[0.8125rem] text-slate-ink">
                  {VISIT_INFO.primaryDateNote}
                </span>
              </div>
            }
            actions={
              <>
                <PrimaryButton to="/programme">View programme</PrimaryButton>
                <SecondaryButton to="/exhibition" surface="ivory">
                  Explore halls
                </SecondaryButton>
              </>
            }
          />
        </Container>
      </Section>

      {/* EVENT LOGISTICS SPLIT */}
      <Section surface="white" spacing="directory" bordered>
        <Container>
          <div className="editorial-grid items-start gap-y-12">
            {/* LEFT — Large Date & Details */}
            <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-8">
              <EditorialLabel variant="asterisk">Event Details &amp; Venue</EditorialLabel>
              <dl className="m-0 border-t border-navy/25 divide-y divide-ivory-rule border-b">
                {VISIT_INFO.details.map((item) => (
                  <div
                    key={item.label}
                    className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                  >
                    <dt className="sm:col-span-4 type-label text-slate-ink">{item.label}</dt>
                    <dd className="sm:col-span-8 m-0 flex flex-col gap-1">
                      <span className="font-display font-semibold text-navy text-[1.25rem] leading-tight">
                        {item.value}
                      </span>
                      <span className="text-[0.875rem] text-slate-ink">{item.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* RIGHT — Event Highlights & Date Reveal Panel */}
            <aside className="col-span-4 md:col-span-8 lg:col-span-5 lg:pl-8">
              <div
                data-surface="navy"
                className="p-7 md:p-9 bg-navy text-ivory border border-navy flex flex-col gap-5"
              >
                <div className="flex items-center justify-between">
                  <span className="type-label text-orange">Save the Date</span>
                  <OrangeAsterisk size={13} strokeWidth={2.5} />
                </div>
                <h2 className="m-0 font-display font-semibold text-ivory text-[1.75rem] leading-tight tracking-[-0.02em]">
                  {EVENT.date}
                </h2>
                <p className="text-[0.9375rem] text-ivory/80 leading-relaxed">
                  {VISIT_INFO.registrationNotice}
                </p>
                <div className="pt-3 border-t border-ivory/20 flex flex-col gap-1">
                  <span className="type-label text-ivory/65">Location</span>
                  <span className="text-[0.875rem] text-ivory/85">
                    {EVENT.venue} · North Gallery Wing
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </Section>

      {/* ACCESSIBLE FAQ ACCORDION */}
      <Section surface="ivory" spacing="directory" paperTexture>
        <Container>
          <div className="editorial-grid items-start gap-y-10">
            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-4">
              <EditorialLabel variant="dot">Frequently Asked</EditorialLabel>
              <h2 className="m-0 font-display font-semibold text-navy tracking-[-0.03em] leading-[1.02] text-[clamp(2rem,1.25rem+2.5vw,3.5rem)]">
                Visitor{' '}
                <span className="type-editorial-italic font-normal text-red">FAQ</span>
              </h2>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-8 border-t border-navy/25 divide-y divide-navy/15 border-b">
              {VISIT_INFO.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const panelId = `faq-panel-${faq.id}`;
                return (
                  <div key={faq.id} className="py-5 md:py-6">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full flex items-center justify-between gap-6 text-left cursor-pointer bg-transparent border-0 p-0 text-navy"
                    >
                      <span className="font-display font-semibold text-[1.125rem] md:text-[1.375rem] leading-snug tracking-[-0.015em]">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-flex items-center justify-center h-9 w-9 shrink-0 border transition-colors',
                          isOpen ? 'bg-orange border-navy text-navy' : 'border-navy/25 text-navy',
                        )}
                      >
                        {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                      </span>
                    </button>
                    {isOpen && (
                      <p
                        id={panelId}
                        className="mt-4 text-[0.9375rem] md:text-[1rem] text-slate-ink leading-[1.7] max-w-2xl"
                      >
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
