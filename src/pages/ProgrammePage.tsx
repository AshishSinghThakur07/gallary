import { CHAPTER } from '@/config/event';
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
            chapter={CHAPTER.programme}
            eyebrow="Two-Day Programme"
            title={
              <>
                From Ideas to{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Reality.
                </span>
              </>
            }
            subtitle="Two days. One journey of innovation. Day 01 online ideation, presentation, and submission — Day 02 on-campus exhibition, live demonstrations, and closing reflections."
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
