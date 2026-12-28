import { EVENT } from '@/config/event';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CircularOutline, Container, OrangeAsterisk } from '@/components';

/**
 * Bold Signature Orange Closing Visitor Invitation (Prompt 17).
 * Deep Navy typography on #FF8500 (7.00:1 AAA contrast).
 */
export function ClosingInvitation() {
  return (
    <section
      id="closing-invitation"
      data-surface="orange"
      aria-labelledby="closing-invitation-heading"
      className="relative w-full bg-orange text-navy overflow-x-clip border-t border-navy/20"
      style={{ paddingBlock: 'var(--section-space)' }}
    >
      <Container>
        <div className="editorial-grid items-end gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-9 flex flex-col gap-6 min-w-0">
            <span className="inline-flex items-center gap-2 font-sans font-semibold uppercase text-[0.6875rem] sm:text-[0.75rem] tracking-[0.12em] text-navy/85">
              <OrangeAsterisk size={11} color="#101B35" strokeWidth={2.6} />
              <span>VISITOR INFORMATION</span>
            </span>

            <h2
              id="closing-invitation-heading"
              className="m-0 type-section-arch normal-case not-italic text-navy"
            >
              Plan Your Visit
            </h2>

            <p className="m-0 font-sans text-[0.9375rem] sm:text-[1.0625rem] text-navy/88 leading-[1.6] max-w-[58ch]">
              Find essential exhibition information, venue details and visitor guidance across seven engineering disciplines at the {EVENT.venue}.
            </p>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-3 flex flex-col lg:items-end justify-between gap-8">
            <div
              aria-hidden="true"
              className="hidden lg:inline-flex items-center justify-center relative"
            >
              <CircularOutline size={96} color="rgba(16, 27, 53, 0.25)" strokeWidth={1.5} />
              <OrangeAsterisk size={34} color="#101B35" strokeWidth={2.5} className="absolute" />
            </div>

            <Link
              to="/visit"
              className="group inline-flex items-center justify-between gap-4 min-h-[56px] px-7 py-3.5 rounded-none bg-navy text-ivory border border-navy hover:bg-ivory hover:text-navy transition-colors duration-200 font-sans font-semibold text-[1rem] no-underline w-full sm:w-auto"
            >
              <span>Plan Your Visit</span>
              <ArrowUpRight
                size={18}
                strokeWidth={2}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
