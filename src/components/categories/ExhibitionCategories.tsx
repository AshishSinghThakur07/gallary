import { Container, PaperEdge, PaperTexture } from '@/components';
import { InteractiveExhibition } from '@/components/exhibition/interactive';

/**
 * Section 03 (`#exhibition`) — Seven Disciplines. One Future.
 * Mounts the interactive seven-stall 3D engineering exhibition module inside
 * the existing paper-edged catalogue shell (preserving all other homepage
 * sections, navigation links, and `/projects` category filters untouched).
 */
export function ExhibitionCategories() {
  return (
    <section
      id="exhibition"
      data-surface="white"
      aria-labelledby="explore-exhibition-heading"
      className="relative w-full bg-white text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S02 -> S03 Layered Deckled Paper Edge */}
      <PaperEdge
        variant="layered"
        fill="var(--palette-white)"
        backFill="var(--palette-ivory)"
        layerFill="#E6E0D3"
        position="top"
      />
      <PaperTexture tone="light" />

      <Container className="relative z-[1]" as="div">
        <div style={{ paddingBlock: 'var(--section-space)' }}>
          <InteractiveExhibition />
        </div>
      </Container>
    </section>
  );
}
