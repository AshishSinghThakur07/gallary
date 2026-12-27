import {
  Container,
  PageHeading,
  PrimaryButton,
  ProgrammeTimeline,
  SecondaryButton,
  Section,
} from '@/components';

/**
 * Dedicated Programme route presenting the Swiss editorial event timeline.
 */
export function ProgrammePage() {
  return (
    <div>
      <Section surface="ivory" spacing="compact" paperTexture bordered>
        <Container>
          <PageHeading
            chapter="05"
            eyebrow="Event Schedule"
            title={
              <>
                Exhibition{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Programme
                </span>
              </>
            }
            subtitle="Plan your day at RRGI Exhibition 2026 around opening highlights, live demo hours, gallery walkthroughs, and the closing finale."
            actions={
              <>
                <PrimaryButton to="/visit">Plan Your Visit</PrimaryButton>
                <SecondaryButton to="/projects" surface="ivory">Browse Projects</SecondaryButton>
              </>
            }
          />
        </Container>
      </Section>

      <ProgrammeTimeline compact />
    </div>
  );
}
