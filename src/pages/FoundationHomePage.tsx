import {
  ExhibitionCategories,
  FeaturedProjects,
  GalleryPreviewSection,
  HeroSection,
  LeadershipMessage,
  ManifestoSection,
  ProgrammeTimeline,
} from '@/components';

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
