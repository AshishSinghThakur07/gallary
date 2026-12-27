import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import {
  Container,
  EditorialLabel,
  ImageCaption,
  OrangeAsterisk,
} from '@/components';
import {
  LEADERSHIP_INTRO,
  PRIMARY_LEADERSHIP_MESSAGE,
  type LeadershipMessageRecord,
} from '@/config/leadership';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

export interface LeadershipMessageProps {
  record?: LeadershipMessageRecord;
}

/**
 * Institutional Identity & Leadership Message spread for RRGI Exhibition 2026.
 *
 * - Renders a refined 5/7 asymmetric portrait split when an approved `portrait.src`
 *   is provided, with optional restrained desktop parallax (16px travel).
 * - Automatically falls back to a dignified text-led editorial composition when
 *   no approved portrait has been supplied (never fabricating faces or signatures).
 */
export function LeadershipMessage({
  record = PRIMARY_LEADERSHIP_MESSAGE,
}: LeadershipMessageProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const [portraitError, setPortraitError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const disclosureId = useId();

  const hasPortrait = Boolean(record.portrait?.src && !portraitError);
  const hasExtended = Boolean(record.extendedParagraphs && record.extendedParagraphs.length > 0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const divider = section.querySelector<HTMLElement>('[data-ld-divider]');
      const heading = section.querySelectorAll<HTMLElement>('[data-ld-heading]');
      const mask = section.querySelector<HTMLElement>('[data-ld-mask]');
      const reveals = section.querySelectorAll<HTMLElement>('[data-ld-reveal]');

      const tl = gsap.timeline({
        defaults: { ease: GSAP_EASE.entrance },
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      });

      if (divider) {
        tl.fromTo(
          divider,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.65, ease: GSAP_EASE.panel, clearProps: 'transform' },
          0,
        );
      }

      tl.fromTo(
        heading,
        { yPercent: 106, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.68, stagger: 0.08, clearProps: 'transform,opacity' },
        0.08,
      );

      if (mask) {
        tl.fromTo(
          mask,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.85,
            ease: GSAP_EASE.panel,
            clearProps: 'clipPath',
          },
          0.16,
        );
      }

      tl.fromTo(
        reveals,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.58, stagger: 0.08, clearProps: 'transform,opacity' },
        0.24,
      );
    }, section);

    // Subtle portrait parallax on desktop only (12-24px restrained travel)
    const mm = gsap.matchMedia();
    if (hasPortrait && portraitRef.current && portraitFrameRef.current) {
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          portraitRef.current,
          { y: -16, scale: 1.05 },
          {
            y: 16,
            scale: 1.05,
            ease: 'none',
            scrollTrigger: {
              trigger: portraitFrameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [prefersReducedMotion, hasPortrait]);

  const { chapterIndex, chapterLabel, heading, officialWebsiteUrl, disclaimer } =
    LEADERSHIP_INTRO;

  return (
    <section
      ref={sectionRef}
      id="leadership-message"
      data-surface="ivory"
      aria-labelledby="leadership-heading"
      className="w-full bg-ivory text-navy surface-paper border-b border-ivory-rule overflow-x-clip"
      style={{ paddingBlock: 'var(--section-space)' }}
    >
      <Container>
        {/* CHAPTER INTRO */}
        <div className="flex flex-col gap-5 pb-10 md:pb-14">
          <EditorialLabel variant="asterisk">
            {chapterIndex} / {chapterLabel}
          </EditorialLabel>

          <h2
            id="leadership-heading"
            className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.2vw,5.5rem)]"
          >
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span data-ld-heading className="inline-block">
                {heading.line1}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
              <span
                data-ld-heading
                className="inline-block type-editorial-italic font-normal text-red tracking-[-0.02em]"
              >
                {heading.line2Emphasis}
              </span>
            </span>
          </h2>
        </div>

        <span
          data-ld-divider
          aria-hidden="true"
          className="block h-px w-full bg-navy/25 mb-12 md:mb-16"
        />

        {/* MAIN COMPOSITION:
            - Portrait supplied -> Asymmetric 5 / 7 split with optional sticky portrait
            - No approved portrait -> Refined text-led institutional layout */}
        <div className="editorial-grid items-start gap-y-10 lg:gap-y-0">
          {hasPortrait && record.portrait && (
            <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:sticky lg:top-28 min-w-0">
              <figure className="m-0 flex flex-col gap-3">
                <div
                  ref={portraitFrameRef}
                  data-ld-mask
                  className="relative w-full aspect-[4/5] overflow-hidden rounded-none border border-navy/15 bg-ivory-subtle"
                >
                  <img
                    ref={portraitRef}
                    src={record.portrait.src}
                    alt={record.portrait.alt}
                    width={record.portrait.width}
                    height={record.portrait.height}
                    loading="lazy"
                    decoding="async"
                    onError={() => setPortraitError(true)}
                    className="h-full w-full object-cover object-top will-change-transform"
                  />
                </div>
                {record.portrait.caption && (
                  <ImageCaption>{record.portrait.caption}</ImageCaption>
                )}
              </figure>
            </div>
          )}

          {/* Subtle left institutional column when operating in text-led mode */}
          {!hasPortrait && (
            <aside
              data-ld-reveal
              className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-5 lg:pr-8"
            >
              <span
                aria-hidden="true"
                className="font-editorial text-[5.5rem] lg:text-[7rem] leading-[0.7] text-red/35 select-none"
              >
                “
              </span>
              <div className="flex flex-col gap-2 pt-4 border-t border-ivory-rule max-w-xs">
                <span className="type-label text-navy">
                  {LEADERSHIP_INTRO.institutionLabel}
                </span>
                <span className="text-[0.875rem] text-slate-ink leading-relaxed">
                  {LEADERSHIP_INTRO.eventLabel}
                </span>
                <span className="type-label text-slate-ink pt-1">
                  Official Portrait Pending
                </span>
              </div>
            </aside>
          )}

          {/* MESSAGE COLUMN */}
          <div
            className={
              hasPortrait
                ? 'col-span-4 md:col-span-8 lg:col-span-7 lg:pl-12 xl:pl-16 flex flex-col gap-8 min-w-0'
                : 'col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-8 min-w-0'
            }
          >
            {/* Signature Fraunces Italic Excerpt */}
            <blockquote
              data-ld-reveal
              className="m-0 type-editorial-italic font-normal text-navy leading-[1.18] tracking-[-0.015em] text-[clamp(1.75rem,1.2rem+2.3vw,3.75rem)] max-w-[24ch]"
            >
              {hasPortrait && (
                <span
                  aria-hidden="true"
                  className="text-red/50 mr-1.5 select-none"
                >
                  “
                </span>
              )}
              {record.excerptPrefix}
              <span className="text-red">{record.excerptEmphasis}</span>
              {record.excerptSuffix}
            </blockquote>

            {/* Complete Message Body (Manrope 16-18px) */}
            <div data-ld-reveal className="flex flex-col gap-5 max-w-2xl">
              {record.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="type-body text-slate-ink leading-[1.72]"
                >
                  {paragraph}
                </p>
              ))}

              {hasExtended && expanded && (
                <div id={disclosureId} className="flex flex-col gap-5">
                  {record.extendedParagraphs?.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="type-body text-slate-ink leading-[1.72]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {hasExtended && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={disclosureId}
                  onClick={() => setExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-2 w-fit py-1.5 font-sans font-semibold text-[0.9375rem] text-navy border-b-2 border-orange hover:text-red hover:border-red transition-colors cursor-pointer bg-transparent"
                >
                  <span>{expanded ? 'Show Less' : 'Read Full Message'}</span>
                  {expanded ? (
                    <ChevronUp size={16} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            {/* ATTRIBUTION BLOCK */}
            <div
              data-ld-reveal
              className="pt-8 mt-2 border-t border-navy/25 flex flex-col sm:flex-row sm:items-end justify-between gap-6 max-w-2xl"
            >
              <div className="flex flex-col gap-1.5">
                {record.signatureSrc && (
                  <img
                    src={record.signatureSrc}
                    alt={`${record.name ?? 'Leadership'} signature`}
                    className="h-10 w-auto object-contain mb-2"
                    loading="lazy"
                  />
                )}
                <span className="font-display font-semibold text-navy text-[1.375rem] md:text-[1.625rem] leading-tight tracking-[-0.02em]">
                  {record.name ?? 'Institutional Leadership'}
                </span>
                <span className="font-sans font-medium text-slate-ink text-[0.875rem] md:text-[0.9375rem]">
                  {record.designation ?? 'Designation Pending Confirmation'}
                </span>
                <span className="type-label text-navy pt-0.5">
                  {record.institution}
                </span>
              </div>

              {officialWebsiteUrl && (
                <a
                  href={officialWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 py-1.5 no-underline border-b border-navy text-navy hover:text-red hover:border-red font-sans font-semibold text-[0.875rem] transition-colors shrink-0"
                >
                  <span>Official Institution Site</span>
                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              )}
            </div>

            {!record.isApproved && (
              <div className="pt-2 flex items-start gap-2.5 max-w-2xl">
                <OrangeAsterisk size={11} strokeWidth={2.6} className="mt-1 shrink-0" />
                <p className="type-label text-slate-ink leading-relaxed">{disclaimer}</p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
