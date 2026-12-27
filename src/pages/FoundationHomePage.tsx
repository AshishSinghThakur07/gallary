import {
  ExhibitionCategories,
  FeaturedProjects,
  GalleryPreviewSection,
  HeroSection,
  LeadershipMessage,
  ManifestoSection,
  ProgrammeTimeline,
} from '@/components';

/**
 * RRGI EXHIBITION 2026 — Seven-Section Digital Exhibition Catalogue SPA.
 *
 * Exact semantic section landmarks (`<section>`):
 *   01. `#home`       — The Grand Entrance (HeroSection + KineticMarquee)
 *   02. `#about`      — Ideas Beyond Boundaries (Manifesto + Pillars + Impact Stats)
 *   03. `#exhibition` — Explore the Exhibition (Interactive 6-Zone Walkthrough)
 *   04. `#projects`   — Innovation on Display (Curated Horizontal Exhibit Gallery)
 *   05. `#innovators` — Minds Behind the Ideas (Student Collectives + Leadership Letter)
 *   06. `#programme`  — A Day of Discovery (Printed Two-Column Programme Sheet)
 *   07. `#gallery`    — Moments, Memories & Invitation (Collage + Admission Ticket)
 */
export function FoundationHomePage() {
  return (
    <>
      <HeroSection />
      <ManifestoSection />
      <ExhibitionCategories />
      <FeaturedProjects />
      <LeadershipMessage />
      <ProgrammeTimeline />
      <GalleryPreviewSection />
    </>
  );
}
