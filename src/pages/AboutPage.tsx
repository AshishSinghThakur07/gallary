import { CHAPTER } from '@/config/event';
import {
  AnimatedArrowLink,
  Container,
  EditorialGrid,
  GridItem,
  ManifestoSection,
  PageHeading,
  PrimaryButton,
  SecondaryButton,
  Section,
} from '@/components';

/**
 * Dedicated About route aligned visually with the homepage Manifesto and
 * asymmetric editorial storytelling chapters.
 */
export function AboutPage() {
  return (
    <div>
      <Section surface="ivory" spacing="compact" paperTexture bordered>
        <Container>
          <PageHeading
            chapter={CHAPTER.about}
            eyebrow="Vision & Ethos"
            title={
              <>
                About the{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Exhibition
                </span>
              </>
            }
            subtitle="Discover the energy, vision, and student-driven curiosity behind RRGI Exhibition 2026 — where classroom ideas turn into live campus experiences."
            meta={
              <div className="flex flex-col gap-2">
                <span className="type-label text-navy">Annual Showcase</span>
                <p className="text-[0.875rem] leading-relaxed text-slate-ink">
                  Seven disciplines celebrating science, technology, architecture,
                  studio arts, sustainability, and living heritage.
                </p>
              </div>
            }
            actions={
              <>
                <PrimaryButton to="/exhibition">Explore Exhibition</PrimaryButton>
                <SecondaryButton to="/visit" surface="ivory">Plan Your Visit</SecondaryButton>
              </>
            }
          />
        </Container>
      </Section>

      <ManifestoSection />

      <Section surface="white" spacing="compact">
        <Container>
          <EditorialGrid rowGap="var(--space-4)">
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <AnimatedArrowLink to="/" sublabel="Previous — 01">
                Home
              </AnimatedArrowLink>
            </GridItem>
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <AnimatedArrowLink to="/exhibition" sublabel="Next — 03">
                Exhibition
              </AnimatedArrowLink>
            </GridItem>
          </EditorialGrid>
        </Container>
      </Section>
    </div>
  );
}
