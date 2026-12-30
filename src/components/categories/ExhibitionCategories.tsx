import { Container } from '@/components/layout';
import { InteractiveExhibition } from '@/components/exhibition/interactive';

export function ExhibitionCategories() {
  return (
    <section id="exhibition" aria-labelledby="explore-exhibition-heading" className="bg-white">
      <Container className="py-[var(--section-space)]">
        <InteractiveExhibition />
      </Container>
    </section>
  );
}
