import {
  AnimatedArrowLink,
  Container,
  EditorialGrid,
  ExhibitionCategories,
  GridItem,
  PageHeading,
  PrimaryButton,
  SecondaryButton,
  Section,
} from '@/components';

/**
 * Dedicated Exhibition categories directory page aligned visually with
 * the homepage curated sticky-stack showcase.
 */
export function ExhibitionPage() {
  return (
    <div>
      <Section surface="ivory" spacing="compact" paperTexture bordered>
        <Container>
          <PageHeading
            chapter="03"
            eyebrow="Curated Halls & Disciplines"
            title={
              <>
                Explore the{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Exhibition
                </span>
              </>
            }
            subtitle="Explore all six themed zones across science, technology, mathematics, creative arts, environment, and culture & heritage at RRGI Exhibition 2026."
            meta={
              <div className="flex flex-col gap-2">
                <span className="type-label text-navy">Main Campus Atrium</span>
                <p className="text-[0.875rem] leading-relaxed text-slate-ink">
                  Step inside live labs, robotics arenas, architectural displays,
                  and studio galleries all under one roof.
                </p>
              </div>
            }
            actions={
              <>
                <PrimaryButton to="/projects">Browse Projects</PrimaryButton>
                <SecondaryButton to="/visit" surface="ivory">Plan Your Visit</SecondaryButton>
              </>
            }
          />
        </Container>
      </Section>

      <ExhibitionCategories />

      <Section surface="ivory" spacing="compact" paperTexture>
        <Container>
          <EditorialGrid rowGap="var(--space-4)">
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <AnimatedArrowLink to="/about" sublabel="Previous — 02">
                About
              </AnimatedArrowLink>
            </GridItem>
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <AnimatedArrowLink to="/projects" sublabel="Next — 04">
                Projects
              </AnimatedArrowLink>
            </GridItem>
          </EditorialGrid>
        </Container>
      </Section>
    </div>
  );
}
