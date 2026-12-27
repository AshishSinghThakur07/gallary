import {
  ClosingInvitation,
  EventHighlights,
  ExhibitionCategories,
  ExhibitionStatistics,
  FeaturedProjects,
  GalleryPreviewSection,
  HeroSection,
  KineticMarquee,
  ManifestoSection,
  ProgrammeTimeline,
} from '@/components';
import { HERO_CONTENT } from '@/config/hero';

/**
 * RRGI Exhibition 2026 Promotional Homepage Sequence.
 * Alternates Warm Ivory, Pure White, Deep Navy, and Signature Orange bands
 * with cohesive Swiss editorial typography and unified GSAP motion.
 */
export function FoundationHomePage() {
  return (
    <div>
      {/* Hero Masthead & Above-the-Fold Showcase */}
      <HeroSection />

      {/* Energetic Kinetic Promotion Strip */}
      <KineticMarquee items={HERO_CONTENT.marqueeItems} />

      {/* Manifesto (Deep Navy) + Experience Story (Warm Ivory) */}
      <ManifestoSection />

      {/* Showcase Scale in Numbers */}
      <ExhibitionStatistics />

      {/* Six Showcase Zones (Sticky Editorial Stack) */}
      <ExhibitionCategories />

      {/* Featured Exhibits (Horizontal Scroll Gallery) */}
      <FeaturedProjects />

      {/* Why Attend / Event Highlights (Pure White Promotional Band) */}
      <EventHighlights />

      {/* Event Flow & Schedule Timeline */}
      <ProgrammeTimeline />

      {/* Dark Navy Gallery Preview & Lightbox */}
      <GalleryPreviewSection />

      {/* Grand Signature Orange Closing Invitation */}
      <ClosingInvitation />
    </div>
  );
}
