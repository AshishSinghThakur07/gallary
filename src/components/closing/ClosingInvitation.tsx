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
            <span className="inline-flex items-center gap-2.5 type-label text-navy">
              <OrangeAsterisk size={12} color="#101B35" strokeWidth={2.8} />
              <span>RRGI Exhibition 2026</span>
            </span>

            <h2
              id="closing-invitation-heading"
              className="m-0 font-display font-bold text-navy leading-[0.94] tracking-[-0.04em] text-[clamp(2.5rem,1.2rem+5.2vw,6.75rem)]"
            >
              <span className="block">Be There.</span>
              <span className="block type-editorial-italic font-normal tracking-[-0.02em] leading-[1.02]">
                Be Inspired.
              </span>
            </h2>

            <p className="font-sans text-[1rem] md:text-[1.125rem] text-navy/90 leading-relaxed max-w-xl">
              Live experiments, working prototypes, bold studio art, and the
              young creators behind it all — together across six zones at the
              Main Campus Atrium.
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
