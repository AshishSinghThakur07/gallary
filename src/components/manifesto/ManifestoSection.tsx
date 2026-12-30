import { Container } from '@/components/layout';
import { ArchitecturalExperience } from '@/components/architectural-view';
import { ShowcaseScaleGrid } from '../statistics/ShowcaseScaleGrid';

export function ManifestoSection() {
  return (
    <section id="about" aria-labelledby="about-section-heading">
      <div data-surface="navy" className="bg-navy text-ivory">
        <Container className="grid items-center gap-7 md:grid-cols-[2fr_3fr] lg:gap-16 py-[var(--section-space)]">
          <div className="text-center">
            <h2 id="about-section-heading" className="type-section-arch">
              About <span className="heading-accent">TechExpo</span>
            </h2>
            <p className="mt-5 leading-relaxed text-ivory/85 max-w-[42ch] mx-auto">
              Meet the students behind the prototypes. See how a robot moves, how a bridge
              carries a load and how solar panels power a circuit.
            </p>
          </div>
          <div className="relative aspect-[16/10]">
            <ArchitecturalExperience />
          </div>
        </Container>
      </div>
      <Container className="py-[var(--section-space)]">
        <h3 className="type-section-arch mb-6">
          Exhibition in <span className="heading-accent">numbers</span>
        </h3>
        <ShowcaseScaleGrid />
      </Container>
    </section>
  );
}
