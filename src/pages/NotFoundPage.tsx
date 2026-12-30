import {
  Container,
  EditorialLabel,
  OrangeAsterisk,
  PrimaryButton,
  SecondaryButton,
  Section,
} from '@/components';

import { SHOW_PROJECTS } from '@/config/navigation';

export function NotFoundPage() {
  return (
    <Section surface="ivory" spacing="spacious" paperTexture>
      <Container>
        <div className="max-w-2xl mx-auto flex flex-col gap-6 items-center text-center">
          <div className="inline-flex items-center gap-3">
            <OrangeAsterisk size={14} strokeWidth={2.6} />
            <EditorialLabel>Error 404 — Route Not Found</EditorialLabel>
          </div>
          <h1 className="m-0 font-display font-bold text-navy leading-[0.98] tracking-[-0.035em] text-[clamp(2.25rem,1.2rem+3.8vw,4.75rem)]">
            This gallery room does not{' '}
            <span className="type-editorial-italic font-normal text-red">exist yet.</span>
          </h1>
          <p className="type-body text-slate-ink leading-relaxed max-w-xl">
            Return to the RRGI TECHEXPO homepage or browse the featured
            project catalogue to continue exploring.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <PrimaryButton to="/">Return Home</PrimaryButton>
            {SHOW_PROJECTS ? (
              <SecondaryButton to="/projects" surface="ivory">
                Browse Projects
              </SecondaryButton>
            ) : (
              <SecondaryButton to="/gallery" surface="ivory">
                Browse Gallery
              </SecondaryButton>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
